/**
 * Interface de armazenamento de arquivos privados.
 * A implementação padrão grava em disco local (DATA_DIR/images). Para usar
 * Google Cloud Storage, S3, Firebase Storage etc., implemente esta interface
 * e troque a instância criada em src/index.ts.
 */
export interface StorageDriver {
  readonly name: string;
  put(key: string, data: Buffer): Promise<void>;
  read(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  usage(): Promise<{ files: number; bytes: number }>;
}
