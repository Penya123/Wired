// The one orchestrated moment: the name leaks in through noise, then settles.
import { motionAllowed } from './motion';

const NOISE = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+=<>?/\\|~^:;▓▒░■□◆';

export function initLeak(): void {
  const words = [...document.querySelectorAll<HTMLElement>('[data-leak]')];
  if (!motionAllowed()) return;
  words.forEach((el, w) => {
    const final = el.textContent ?? '';
    const start = performance.now() + 250 + w * 260;
    const dur = 1100;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / dur));
      let out = '';
      for (let i = 0; i < final.length; i++) {
        const settleAt = (i + 1) / final.length;
        out += t >= settleAt || final[i] === ' ' ? final[i] : NOISE[(Math.random() * NOISE.length) | 0];
      }
      el.textContent = out;
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = final;
    };
    el.textContent = final.replace(/\S/g, () => NOISE[(Math.random() * NOISE.length) | 0]!);
    requestAnimationFrame(step);
  });
}
