export function download(data: Blob, name: string): void {
  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // The download reads the data after the click returns
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** For example "screenshot-2026-12-31T23-59-58.png" */
export function getTimestampedName(prefix: string, extension: string): string {
  const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
  return `${prefix}-${timestamp}.${extension}`;
}
