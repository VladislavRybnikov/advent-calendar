import type { Tracear, TracearConfig } from "@tracear/sdk";
export type ARTracker = Tracear & { start(stream:MediaStream):Promise<void> };
export type ARLibrary = {
  Tracear: { create(config:TracearConfig):Promise<ARTracker> };
  compileImage: typeof import("@tracear/sdk/compiler").compileImage;
};
declare global { interface Window { DearYouAR?: ARLibrary } }
let loading:Promise<ARLibrary>|undefined;
export function loadAR():Promise<ARLibrary>{
  if(window.DearYouAR)return Promise.resolve(window.DearYouAR);
  if(loading)return loading;
  loading=new Promise((resolve,reject)=>{
    const script=document.createElement("script");
    const timeout=setTimeout(fail,12000);
    function cleanup(){clearTimeout(timeout);window.removeEventListener("dear-you:ar-ready",ready);}
    function fail(){cleanup();script.remove();loading=undefined;reject(new Error("Не вдалося завантажити AR. Перевір з’єднання та спробуй ще раз."));}
    function ready(){if(window.DearYouAR){cleanup();resolve(window.DearYouAR);}}
    window.addEventListener("dear-you:ar-ready",ready);
    script.type="module";script.src="/ar/load.js?v=tracear-0.2.1";script.onerror=fail;document.head.appendChild(script);
  });
  return loading;
}
