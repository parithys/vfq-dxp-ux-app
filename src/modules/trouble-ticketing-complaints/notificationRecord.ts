import { loadConfigFile } from '../../engines/configEngine';
import { notificationFor } from './notificationConfigModel';
import type { NotificationConfig } from './notificationConfigModel';

/**
 * A notification as the integration log (osb-notifications) holds it: real delivery is not built, so sending one is writing this record. `orderId` is the record it belongs to - a ticket, or the
 * interaction while its ticket is still being created. The event says, from notification-config.json, which channels and audiences it is for.
 */
export async function notificationRecord(orderId: string, smsText: string, eventKey?: string): Promise<Record<string, unknown>> {
  const rule = eventKey ? await loadConfigFile<NotificationConfig>('notification-config.json').then((c) => notificationFor(c, eventKey), () => undefined) : undefined;
  return {
    ...(rule ? { event: rule.key, channels: rule.channels, audiences: rule.audiences } : {}),
    messageId: `MSG-TT-${Date.now().toString().slice(-6)}`,
    orderId,
    dbTimestamp: new Date().toISOString(),
    server: 'OSB-PRD-NODE1',
    state: 'COMPLETED',
    node: 'Node1',
    pipeline: 'PS_VFQA_Communication_Pipeline',
    stage: 'SendSMS',
    inboundService: 'PS_VFQA_Communication',
    operation: 'CreateCommunication',
    smsText,
  };
}
