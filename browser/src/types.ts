export type Resolution = {
  width: number;
  height: number;
};

// 'auto' is the best mode that the device offers
export type VideoMode = 'auto' | Resolution;

export type Rotation = 0 | 90 | 180 | 270;

export type AudioPreference =
  | { mode: 'auto' }
  | { mode: 'off' }
  | { mode: 'device'; id: string; label: string };

export type SavedVideoDevice = { id: string; label: string };

export type SavedSerialPort = { usbVendorId?: number; usbProductId?: number };
