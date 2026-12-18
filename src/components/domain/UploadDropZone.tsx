import { useState } from 'react';
import type { ReactNode } from 'react';
import { Icon, UPLOAD_ICON } from '@vfq-it-stack/dxp-ui';

/**
 * The upload drop zone: the dashed document slot with an intro on the left (picture, title, hint), a rule, and the capture buttons on the right
 * (`children`: the capture control, Upload Document leading as the primary action). Files dragged onto it are handed to `onDropFiles`.
 */
export function UploadDropZone({
  title,
  hint,
  note,
  onDropFiles,
  children,
}: {
  title: string;
  hint: string;
  /** A line of its own under the hint (the accepted formats and size). */
  note?: string;
  onDropFiles: (files: File[]) => void;
  children: ReactNode;
}) {
  const [over, setOver] = useState(false);
  return (
    <div
      className={over ? 'document-slot upload-dropzone upload-dropzone-over' : 'document-slot upload-dropzone'}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onDropFiles(Array.from(e.dataTransfer.files)); }}
    >
      <span className="dropzone-intro">
        <Icon path={UPLOAD_ICON} className="size-8 shrink-0 text-link" />
        <span className="min-w-0">
          <span className="block title title-sm">{title}</span>
          <span className="block caption-muted">{hint}</span>
          {note && <span className="block caption-muted">{note}</span>}
        </span>
      </span>
      <span className="dropzone-rule" aria-hidden="true" />
      <span className="cluster dropzone-actions">{children}</span>
    </div>
  );
}
