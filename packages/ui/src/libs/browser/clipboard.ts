/** Empty if the browser does not allow it, and then the text can be entered by hand. */
export function readClipboard(): Promise<string> {
  return navigator.clipboard.readText().catch(() => '')
}
