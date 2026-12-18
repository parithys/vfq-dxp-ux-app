import { Badge } from '@vfq-it-stack/dxp-ui';
import type { DocumentScan } from './documentScanStore';

/** A document's scan result as a badge: Scanning..., No threats found or Threat Detected. Nothing before the scan has started. */
export function ScanStatusBadge({ scan }: { scan: DocumentScan | undefined }) {
  if (!scan) return null;
  if (scan.status === 'Scanning') return <Badge variant="info">Scanning...</Badge>;
  return scan.status === 'Passed' ? <Badge variant="success">No Threats Found</Badge> : <Badge variant="danger">Threat Detected</Badge>;
}
