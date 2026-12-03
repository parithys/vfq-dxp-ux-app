import { useEffect, useState } from 'react';
import { idScanAttachments } from '../new-connection/idScanAttachments';
import { listEntities } from '../../services/entityOps';
import type { IdType } from '../../data/idTypes';
import type { OrderAttachment } from './attachmentModel';

/** The identity document the customer has on file, as the front and back documents an order lists: what stands in for the order's own scan when the order recorded none (a seeded order, an older one). */
export function customerIdAttachments(doc: { documentType?: string; documentNumber?: string; scannedAt?: string; status?: string } | undefined): OrderAttachment[] {
  if (!doc?.documentType) return [];
  return idScanAttachments(doc.documentType as IdType, { frontScanned: true, backScanned: true, source: 'scan' }, { idNumber: doc.documentNumber, at: doc.scannedAt ? new Date(doc.scannedAt) : undefined }).map((a) => ({
    label: a.label,
    detail: `From the customer's identity record${doc.status ? ` (${doc.status})` : ''}`,
    fileName: a.fileName,
  }));
}

/**
 * The documents an order's Attachments tab lists: the ones the order recorded, and, when it recorded none, the customer's identity document on file - so an order never shows an empty Attachments tab when the customer's
 * ID is known. Orders created through a journey carry their own scans and CAF, which always win.
 */
export function useOrderAttachments(order: { customerId?: string; idNumber?: string; attachments?: OrderAttachment[] } | undefined): OrderAttachment[] {
  const [fallback, setFallback] = useState<OrderAttachment[]>([]);
  const customerId = order?.customerId;
  const idNumber = order?.idNumber;
  const recorded = (order?.attachments ?? []).length > 0;
  useEffect(() => {
    if (recorded || !customerId) return;
    let cancelled = false;
    void listEntities<{ customerId?: string; documentType?: string; documentNumber?: string; scannedAt?: string; status?: string }>('identity-documents').then((all) => {
      if (cancelled) return;
      const own = all.filter((d) => d.customerId === customerId);
      setFallback(customerIdAttachments(own.find((d) => d.documentNumber === idNumber) ?? own[0]));
    });
    return () => {
      cancelled = true;
    };
  }, [recorded, customerId, idNumber]);
  return recorded ? (order?.attachments ?? []) : fallback;
}
