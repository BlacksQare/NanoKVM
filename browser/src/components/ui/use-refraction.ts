import { RefObject, useEffect } from 'react';

import { isChromeBrowser } from '@/libs/browser';

const BEZEL = 16; // px from the edge in which light is bent
const STRENGTH = 44; // px of displacement at the very edge

/**
 * Bends what is behind a pill-shaped element at its edges, like a lens. Works in Chromium, where
 * `backdrop-filter` accepts SVG filters; elsewhere the plain blur from CSS stays in place.
 */
export function useRefraction(ref: RefObject<HTMLElement>): void {
  useEffect(() => {
    const element = ref.current;
    if (!element || !isChromeBrowser()) return;

    const id = `refraction-${Math.random().toString(36).slice(2)}`;
    const holder = document.createElement('div');
    holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    holder.setAttribute('aria-hidden', 'true');
    document.body.appendChild(holder);

    const observer = new ResizeObserver(() => {
      const { offsetWidth: width, offsetHeight: height } = element;
      if (!width || !height) return;

      holder.innerHTML = `
        <svg width="0" height="0">
          <filter id="${id}" x="0" y="0" width="${width}" height="${height}"
            filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse"
            color-interpolation-filters="sRGB">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="blurred" />
            <feImage href="${createMap(width, height)}" x="0" y="0"
              width="${width}" height="${height}" preserveAspectRatio="none" result="map" />
            <feDisplacementMap in="blurred" in2="map" scale="${STRENGTH * 2}"
              xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="saturate" values="1.5" />
          </filter>
        </svg>`;
      element.style.backdropFilter = `url(#${id})`;
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      holder.remove();
      element.style.backdropFilter = '';
    };
  }, [ref]);
}

/** Red and green hold the x and y displacement; 128 means none. */
function createMap(width: number, height: number): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(width, height);
  const radius = height / 2;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Vector from the nearest point on the pill's centre line
      const centerX = Math.min(Math.max(x + 0.5, radius), width - radius);
      const dx = x + 0.5 - centerX;
      const dy = y + 0.5 - radius;
      const length = Math.hypot(dx, dy) || 1;

      const fromEdge = Math.max(0, radius - length);
      const bend = Math.max(0, 1 - fromEdge / BEZEL) ** 2;

      const offset = (y * width + x) * 4;
      image.data[offset] = 128 - (dx / length) * bend * 127;
      image.data[offset + 1] = 128 - (dy / length) * bend * 127;
      image.data[offset + 2] = 128;
      image.data[offset + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
