export type RecordingFile = {
  write: (data: Blob) => Promise<void>;
  close: () => Promise<void>;
};

/**
 * Where a recording goes. Writes straight to a file the user chooses, or, in browsers without file
 * system access (Brave turns it off), downloads the recording when it ends.
 *
 * Returns null if the user cancels.
 */
export async function createRecordingFile(name: string): Promise<RecordingFile | null> {
  if (!('showSaveFilePicker' in window)) return createDownload(name);

  try {
    const handle: FileSystemFileHandle = await (window as any).showSaveFilePicker({
      suggestedName: name,
      types: [{ description: 'WebM video', accept: { 'video/webm': ['.webm'] } }]
    });
    const writable = await handle.createWritable();
    return { write: (data) => writable.write(data), close: () => writable.close() };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return null;
    throw err;
  }
}

function createDownload(name: string): RecordingFile {
  const parts: Blob[] = [];

  return {
    write: async (data) => {
      parts.push(data);
    },
    close: async () => {
      const url = URL.createObjectURL(new Blob(parts, { type: 'video/webm' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      link.click();
      // The download reads the data after the click returns
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    }
  };
}
