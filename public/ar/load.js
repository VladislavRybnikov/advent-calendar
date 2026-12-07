import { Tracear } from './tracear/index.js';
import { compileImage } from './tracear/compiler.js';
window.DearYouAR = { Tracear, compileImage };
window.dispatchEvent(new Event('dear-you:ar-ready'));
