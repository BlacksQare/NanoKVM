/** Brave hides this from websites unless its Shields are turned off; Firefox does not have it. */
export function canCaptureSystemKeys(): boolean {
  // @ts-expect-error - https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/lock
  return typeof navigator.keyboard?.lock === 'function';
}

/** Also captures system keys such as Alt+Tab and the Windows key while in full screen. */
export function toggleFullscreen(): void {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
    // @ts-expect-error - https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/lock
    navigator.keyboard?.lock();
  } else {
    document.exitFullscreen();
    // @ts-expect-error - https://developer.mozilla.org/en-US/docs/Web/API/Keyboard/unlock
    navigator.keyboard?.unlock();
  }
}
