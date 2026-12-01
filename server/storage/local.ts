import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Armazenamento privado de imagens.
 *
 * Os arquivos ficam em DATA_DIR/media, FORA de qualquer pasta pública. Só são
 * entregues pela rota autenticada GET /api/media/:id/file.
 *
 * Para usar Google Cloud Storage, S3 ou Supabase Storage no futuro, implemente
 * a mesma interface `StorageDriver` e troque a instância em server/index.ts.
 */
export interface StorageDriver {
  readonly name: string;
  put(key: string, data: Uint8Array): Promise<void>;
  get(key: string): Promise<Uint8Array>;
  delete(key: string): Promise<void>;
  usage(): Promise<{ files: number; bytes: number }>;
}

const KEY_REGEX = /^[a-z0-9][a-z0-9/_\-.]{0,200}$/;

export class LocalStorageDriver implements StorageDriver {
  readonly name = 'local';
  constructor(private readonly root: string) {}

  private resolve(key: string): string {
    if (!KEY_REGEX.test(key) || key.includes('..')) throw new Error(`Chave de armazenamento inválida: ${key}`);
    const full = path.resolve(this.root, key);
    if (!full.startsWith(path.resolve(this.root) + path.sep)) throw new Error('Caminho fora do armazenamento.');
    return full;
  }

  async put(key: string, data: Uint8Array): Promise<void> {
    const file = this.resolve(key);
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, data, { mode: 0o600 });
    await fs.rename(tmp, file);
  }

  async get(key: string): Promise<Uint8Array> {
    return fs.readFile(this.resolve(key));
  }

  async delete(key: string): Promise<void> {
    await fs.rm(this.resolve(key), { force: true });
  }

  async usage(): Promise<{ files: number; bytes: number }> {
    let files = 0;
    let bytes = 0;
    const walk = async (dir: string): Promise<void> => {
      let entries;
      try {
        entries = await fs.readdir(dir, { withFileTypes: true });
      } catch {
        return;
      }
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) await walk(full);
        else if (entry.isFile()) {
          files += 1;
          bytes += (await fs.stat(full)).size;
        }
      }
    };
    await walk(this.root);
    return { files, bytes };
  }
}

/** Gera a chave de armazenamento: media/AAAA/MM/<id>.<ext> */
export function mediaKey(id: string, ext: string, date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `media/${y}/${m}/${id}.${ext}`;
}
