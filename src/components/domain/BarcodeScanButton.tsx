import { useEffect, useRef, useState } from 'react';
import { BARCODE_ICON, Button, Icon, Modal } from '@vfq-it-stack/dxp-ui';
import { barcodeScanSupported, startBarcodeScan } from '../../lib/barcodeScan';
import { SHOW_DEMO_CONTENT } from '../../data/synthetic/syntheticMarker';

/** What the demo scan reads where the device has no barcode reader: the QID of a customer in the demo data (CUST-1001). */
export const DEMO_BARCODE_SAMPLE = '28456701234';

/**
 * A barcode-scan icon for a field that takes a scanned value (the customer search). It sits inside the field's right edge; pressing it opens the camera, and the first barcode read is
 * handed to `onScan` (the caller puts it in the field). With no barcode reader or camera on the device (or the camera refused), a demo scan (the demo build only, like the app's other scanner simulators)
 * hands over a sample value instead; a production build without a reader shows nothing. A hardware barcode scanner that types into the field needs none of this.
 */
export function BarcodeScanButton({ onScan, label = 'Scan a barcode', afterHint = false }: { onScan: (value: string) => void; label?: string; afterHint?: boolean }) {
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const supported = barcodeScanSupported();

  useEffect(() => {
    if (!open || !supported) return;
    setProblem(null);
    let stop: (() => void) | undefined;
    let cancelled = false;
    // The dialog's video element exists once it has opened.
    const timer = window.setTimeout(() => {
      if (!video.current || cancelled) return;
      void startBarcodeScan(video.current, {
        onValue: (value) => {
          setOpen(false);
          onScan(value);
        },
        onError: setProblem,
      }).then((s) => {
        if (cancelled) s();
        else stop = s;
      });
    }, 50);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stop?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, supported]);

  if (!supported && !SHOW_DEMO_CONTENT) return null;
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="ghost" size="icon" type="button" aria-label={label} title={label} onClick={() => setOpen(true)} className={`search-scan ${afterHint ? 'search-scan-hint' : ''}`}>
        <Icon path={BARCODE_ICON} className="icon-sm" />
      </Button>
      <Modal
        open={open}
        onClose={close}
        title="Scan Barcode"
        icon={BARCODE_ICON}
        subtitle="Hold the barcode in front of the camera."
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={close}>Cancel</Button>
            {(!supported || problem) && SHOW_DEMO_CONTENT && (
              <Button
                onClick={() => {
                  close();
                  onScan(DEMO_BARCODE_SAMPLE);
                }}
              >
                Demo Only - Simulate a Scan
              </Button>
            )}
          </div>
        }
      >
        {supported ? <video ref={video} className="barcode-video" playsInline muted aria-label="Camera" /> : <p className="muted-body">This device has no barcode reader. The demo scan fills in a sample QID.</p>}
        {problem && <p role="alert" className="text-danger pt-2">{problem}</p>}
      </Modal>
    </>
  );
}
