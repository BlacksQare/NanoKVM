import { useEffect, useRef } from 'react';

/** Shows whether sound actually arrives from the device, independently of the speakers. */
export const Level = ({ stream }: { stream: MediaStream }) => {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    context.createMediaStreamSource(stream).connect(analyser);

    const samples = new Float32Array(analyser.fftSize);
    let frame = 0;

    const draw = () => {
      analyser.getFloatTimeDomainData(samples);
      const peak = samples.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
      // -60 dB..0 dB mapped to 0..100%
      const percent = peak > 0 ? Math.max(0, 100 + (20 * Math.log10(peak) * 100) / 60) : 0;
      if (barRef.current) barRef.current.style.width = `${Math.min(100, percent)}%`;
      frame = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(frame);
      context.close();
    };
  }, [stream]);

  return (
    <div className="h-1 w-full overflow-hidden rounded bg-neutral-700">
      <div ref={barRef} className="h-full bg-green-500" style={{ width: 0 }} />
    </div>
  );
};
