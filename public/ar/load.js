import { Compiler, Controller } from './mindar-image.prod.js';
window.DearYouMindAR = { Compiler, Controller };
window.dispatchEvent(new Event('dear-you:ar-ready'));
