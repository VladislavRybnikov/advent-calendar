export type TargetData = { matchingData: { maximaPoints: unknown[]; minimaPoints: unknown[] }[]; trackingData: { points: unknown[] }[] };
export type MindARController = {
  addImageTargetsFromBuffer(buffer: Uint8Array): { dimensions: [number, number][] };
  getProjectionMatrix(): number[];
  dummyRun(video: HTMLVideoElement): void;
  processVideo(video: HTMLVideoElement): Promise<void>;
  stopProcessVideo(): void;
  dispose(): void;
  worker: Worker;
};
export type MindARLibrary = {
  Compiler: new () => {
    compileImageTargets(images: HTMLCanvasElement[], progress: (percent: number) => void): Promise<TargetData[]>;
    exportData(): Uint8Array;
  };
  Controller: new (options: {
    inputWidth: number; inputHeight: number; maxTrack: number;
    warmupTolerance: number; missTolerance: number; filterMinCF: number; filterBeta: number;
    onUpdate: (event: { type: string; targetIndex?: number; worldMatrix?: number[] | null }) => void;
  }) => MindARController;
};
declare global { interface Window { DearYouMindAR?: MindARLibrary } }
let loading: Promise<MindARLibrary> | undefined;
export function loadMindAR(): Promise<MindARLibrary> {
  if (window.DearYouMindAR) return Promise.resolve(window.DearYouMindAR);
  if (loading) return loading;
  loading = new Promise<MindARLibrary>((resolve, reject) => {
    const script = document.createElement("script");
    const timeout = setTimeout(() => fail(), 25_000);
    function cleanup() { clearTimeout(timeout); window.removeEventListener("dear-you:ar-ready", ready); }
    function fail() { cleanup(); script.remove(); loading=undefined; reject(new Error("Не вдалося завантажити AR. Перевір з’єднання та спробуй ще раз.")); }
    function ready() { if (window.DearYouMindAR) { cleanup(); resolve(window.DearYouMindAR); } }
    window.addEventListener("dear-you:ar-ready", ready);
    script.type="module"; script.src="/ar/load.js"; script.onerror=fail;
    document.head.appendChild(script);
  });
  return loading;
}
