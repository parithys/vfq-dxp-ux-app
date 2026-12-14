// Reading a barcode with the device's camera, for a field that takes a scanned value (the customer search). It uses the browser's own barcode reader (BarcodeDetector) on the live camera
// picture: no library and nothing sent anywhere. Where the browser has no reader or no camera the caller is told (`barcodeScanSupported`), so it can offer the demo scan instead.
// Imports nothing from the rest of the app.

export interface DetectedBarcode {
  rawValue: string;
}
export interface BarcodeDetectorLike {
  detect(source: CanvasImageSource): Promise<DetectedBarcode[]>;
}
export interface ScanEnvironment {
  BarcodeDetector?: new (options?: { formats?: string[] }) => BarcodeDetectorLike;
  navigator?: { mediaDevices?: { getUserMedia?: (constraints: unknown) => Promise<MediaStream> } };
}

/** The linear and 2D codes on SIMs, devices, ID cards and printed documents. The reader ignores any the browser does not support. */
export const BARCODE_FORMATS = ['code_128', 'code_39', 'code_93', 'codabar', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'itf', 'qr_code', 'data_matrix', 'pdf417', 'aztec'];

const environment = (): ScanEnvironment => (typeof window === 'undefined' ? {} : (window as unknown as ScanEnvironment));

/** Whether this browser can read a barcode from the camera: it has a barcode reader and can open a camera. */
export function barcodeScanSupported(env: ScanEnvironment = environment()): boolean {
  return typeof env.BarcodeDetector === 'function' && typeof env.navigator?.mediaDevices?.getUserMedia === 'function';
}

/** What a refused or failed camera means to the agent, in a sentence. */
export function cameraProblemMessage(error: unknown): string {
  const name = (error as { name?: string } | undefined)?.name;
  if (name === 'NotAllowedError' || name === 'SecurityError') return 'Camera access was refused. Allow the camera for this app, then scan again.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No camera was found on this device.';
  if (name === 'NotReadableError') return 'The camera is in use by another app.';
  return 'The camera could not be started.';
}

/**
 * Opens the camera in `video` and reads barcodes from it until one is read (`onValue`, once) or the returned function is called (stops the camera). A failure to open the camera is
 * reported through `onError`. The value is trimmed; an empty read is ignored.
 */
export async function startBarcodeScan(
  video: HTMLVideoElement,
  handlers: { onValue: (value: string) => void; onError: (message: string) => void },
  options: { intervalMs?: number; env?: ScanEnvironment } = {},
): Promise<() => void> {
  const env = options.env ?? environment();
  let stopped = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  let stream: MediaStream | undefined;
  const stop = () => {
    stopped = true;
    if (timer !== undefined) clearInterval(timer);
    stream?.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
  };
  if (!barcodeScanSupported(env)) {
    handlers.onError('This device cannot read barcodes with its camera.');
    return stop;
  }
  try {
    stream = await env.navigator!.mediaDevices!.getUserMedia!({ video: { facingMode: { ideal: 'environment' } }, audio: false });
    if (stopped) {
      stream.getTracks().forEach((t) => t.stop());
      return stop;
    }
    video.srcObject = stream;
    await video.play?.();
    const detector = new env.BarcodeDetector!({ formats: BARCODE_FORMATS });
    let reading = false;
    timer = setInterval(() => {
      if (reading || stopped) return;
      reading = true;
      detector
        .detect(video)
        .then((found) => {
          const value = found.map((f) => f.rawValue?.trim()).find(Boolean);
          if (value && !stopped) {
            stop();
            handlers.onValue(value);
          }
        })
        .catch(() => undefined)
        .finally(() => {
          reading = false;
        });
    }, options.intervalMs ?? 250);
  } catch (error) {
    handlers.onError(cameraProblemMessage(error));
  }
  return stop;
}
