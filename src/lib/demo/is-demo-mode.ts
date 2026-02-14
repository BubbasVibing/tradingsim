export function isDemoMode(): boolean {
  return !process.env.POSTGRES_URL;
}

export function isBlobConfigured(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}
