import type { Rotation } from '@/types.ts'

export type Point = { x: number; y: number }

/** How far the picture is turned on the screen. */
export function getShownRotation(video: HTMLVideoElement): Rotation {
  const { a, b } = getTransform(video)
  const degrees = Math.round((Math.atan2(b, a) * 180) / Math.PI)
  return ((degrees + 360) % 360) as Rotation
}

/**
 * The position in the picture as it is shown, from 0 to 1. The picture is turned when the other
 * computer uses its screen sideways, and then its pointer moves in the turned picture as well.
 */
export function toFraction(video: HTMLVideoElement, point: Point): Point {
  if (!video.videoWidth || !video.videoHeight) return { x: 0, y: 0 }

  const picture = toPicture(video, point)
  const x = picture.x / video.videoWidth
  const y = picture.y / video.videoHeight

  switch (getShownRotation(video)) {
    case 90:
      return { x: 1 - y, y: x }
    case 180:
      return { x: 1 - x, y: 1 - y }
    case 270:
      return { x: y, y: 1 - x }
    default:
      return { x, y }
  }
}

/** From the window to pixels of the picture, through the scale, rotation and black bars. */
export function toPicture(video: HTMLVideoElement, point: Point): Point {
  const { clientWidth, clientHeight, videoWidth, videoHeight } = video
  const box = video.getBoundingClientRect()

  // The transform is applied around the center, so the center stays where it is
  const local = getTransform(video)
    .inverse()
    .transformPoint({ x: point.x - box.x - box.width / 2, y: point.y - box.y - box.height / 2 })

  const { objectFit } = getComputedStyle(video)
  let scaleX = clientWidth / videoWidth
  let scaleY = clientHeight / videoHeight
  if (objectFit !== 'fill') {
    const contain = Math.min(scaleX, scaleY)
    scaleX = scaleY = objectFit === 'scale-down' ? Math.min(contain, 1) : contain
  }

  return {
    x: clamp(local.x / scaleX + videoWidth / 2, videoWidth),
    y: clamp(local.y / scaleY + videoHeight / 2, videoHeight)
  }
}

function clamp(value: number, max: number): number {
  return Math.min(Math.max(value, 0), max)
}

function getTransform(video: HTMLVideoElement): DOMMatrix {
  const { transform } = getComputedStyle(video)
  return new DOMMatrix(transform === 'none' ? '' : transform)
}
