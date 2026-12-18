/** Storage port for private binary resources. Implementations must never expose public URLs. */
export interface StorageProvider {
  put(key: string, data: Uint8Array): Promise<void>
  get(key: string): Promise<Uint8Array | null>
  delete(key: string): Promise<void>
  exists(key: string): Promise<boolean>
}
