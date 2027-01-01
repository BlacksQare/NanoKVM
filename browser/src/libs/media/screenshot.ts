import { download, getTimestampedName } from '@/libs/download.ts';
import type { Rotation } from '@/types.ts';

type Point = { x: number; y: number };
type Area = { x: number; y: number; width: number; height: number };

/** Save the picture in the resolution of the other computer, turned the way it is shown. */
export async function saveScreenshot(
  video: HTMLVideoElement,
  rotation: Rotation,
  area: Area = { x: 0, y: 0, width: video.videoWidth, height: video.videoHeight }
): Promise<void> {
  const isSideways = rotation === 90 || rotation === 270;
  const canvas = document.createElement('canvas');
  canvas.width = isSideways ? area.height : area.width;
  canvas.height = isSideways ? area.width : area.height;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('no canvas');
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(
    video,
    area.x,
    area.y,
    area.width,
    area.height,
    -area.width / 2,
    -area.height / 2,
    area.width,
    area.height
  );

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('failed to encode screenshot');
  download(blob, getTimestampedName('screenshot', 'png'));
}

/** The part of the picture between two points of the window, or null if it is empty. */
export function getSelectedArea(video: HTMLVideoElement, from: Point, to: Point): Area | null {
  const a = toPicture(video, from);
  const b = toPicture(video, to);

  const x = Math.round(Math.min(a.x, b.x));
  const y = Math.round(Math.min(a.y, b.y));
  const width = Math.round(Math.max(a.x, b.x)) - x;
  const height = Math.round(Math.max(a.y, b.y)) - y;
  return width > 1 && height > 1 ? { x, y, width, height } : null;
}

/** From the window to pixels of the picture, through the scale, rotation and black bars. */
function toPicture(video: HTMLVideoElement, point: Point): Point {
  const { clientWidth, clientHeight, videoWidth, videoHeight } = video;
  const box = video.getBoundingClientRect();
  const style = getComputedStyle(video);

  // The transform is applied around the center, so the center stays where it is
  const transform = new DOMMatrix(style.transform === 'none' ? '' : style.transform);
  const local = transform
    .inverse()
    .transformPoint({ x: point.x - box.x - box.width / 2, y: point.y - box.y - box.height / 2 });

  let scaleX = clientWidth / videoWidth;
  let scaleY = clientHeight / videoHeight;
  if (style.objectFit !== 'fill') {
    const contain = Math.min(scaleX, scaleY);
    scaleX = scaleY = style.objectFit === 'scale-down' ? Math.min(contain, 1) : contain;
  }

  return {
    x: clamp(local.x / scaleX + videoWidth / 2, videoWidth),
    y: clamp(local.y / scaleY + videoHeight / 2, videoHeight)
  };
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max);
}
