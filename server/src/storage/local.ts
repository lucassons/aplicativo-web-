import fs from 'node:fs/promises';
import path from 'node:path';
import type { StorageDriver } from './types';

const KEY_PATTERN = /^[a-z0-9][a-z0-9/_.-]{0,200}$/i;

/** Armazena arquivos em uma pasta privada do servidor (nunca servida estaticamente). */
export class LocalStorageDriver implements StorageDriver {
  readonly name = 'local-disk';

  constructor(private readonly root: string) {}

  private resolve(key: string): string {
    if (!KEY_PATTERN.test(key) || key.includes('..')) throw new Error(`Chave de armazenamento inválida: ${key}`);
    const full = path.resolve(this.root, key);
    if (!full.startsWith(path.resolve(this.root) + path.sep)) throw new Error('Caminho fora do armazenamento.');
    return full;
  }

  async put(key: string, data: Buffer): Promise<void> {
    const file = this.resolve(key);
    await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
    const tmp = `${file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, data, { mode: 0o600 });
    await fs.rename(tmp, file);
  }

  read(key: string): Promise<Buffer> {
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
        else if (entry.isFile() && !entry.name.endsWith('.tmp')) {
          files += 1;
          bytes += (await fs.stat(full)).size;
        }
      }
    };
    await walk(this.root);
    return { files, bytes };
  }
}

/** Gera uma chave organizada por ano/mês: 2026/12/<uuid>.png */
export function buildStorageKey(id: string, extension: string, date = new Date()): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${yyyy}/${mm}/${id}.${extension}`;
}
