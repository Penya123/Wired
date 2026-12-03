// Low-resolution animated noise behind the scanlines. One static frame when motion is off.
import { motionAllowed, onMotionChange } from './motion';

export function initNoise(): void {
  const cv = document.querySelector<HTMLCanvasElement>('.crt-noise');
  const ctx = cv?.getContext('2d', { alpha: true });
  if (!cv || !ctx) return;
  let img: ImageData | null = null;
  const size = () => {
    cv.width = Math.ceil(innerWidth / 3);
    cv.height = Math.ceil(innerHeight / 3);
    img = ctx.createImageData(cv.width, cv.height);
  };
  const frame = () => {
    if (!img) return;
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      d[i] = v * 0.7; d[i + 1] = v * 0.75; d[i + 2] = v; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  };
  let timer = 0;
  const run = () => {
    clearInterval(timer);
    frame();
    if (motionAllowed()) timer = window.setInterval(() => { if (!document.hidden) frame(); }, 90);
  };
  size();
  run();
  addEventListener('resize', () => { size(); frame(); });
  onMotionChange(run);
}
