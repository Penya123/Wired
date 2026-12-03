import { initMotionToggle } from './motion';
import { initCables } from './cables';
import { initNoise } from './crt';
import { initLeak } from './leak';

document.documentElement.classList.replace('no-js', 'js');
initMotionToggle();
initLeak();
initNoise();
initCables();
