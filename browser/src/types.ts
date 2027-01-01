export type Resolution = {
  width: number;
  height: number;
};

export type Rotation = 0 | 90 | 180 | 270;

export type AudioPreference =
  | { mode: 'auto' }
  | { mode: 'off' }
  | { mode: 'device'; id: string; label: string };
