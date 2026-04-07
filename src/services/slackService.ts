import { NotificationRecord } from '../types';
import { v4 as uuid } from 'uuid';

// In-memory store for sent Slack messages (mock — replace with real Slack API)
const sentMessages: NotificationRecord[] = [];

export function sendSlackMessage(recipientId: string, channel: string, message: string, eventType: string): NotificationRecord {
  const notification: NotificationRecord = {
    id: uuid(),
    event_type: eventType,
    recipient_id: recipientId,
    recipient_email: channel,
    channel: 'slack',
    subject: '',
    body: message,
    status: 'sent',
    created_at: new Date().toISOString(),
  };

  console.log(`[Slack] Channel: ${channel} | Message: ${message.slice(0, 80)}...`);
  sentMessages.push(notification);

  return notification;
}

export function getSentMessages(): NotificationRecord[] {
  return [...sentMessages];
}

export function clearMessages(): void {
  sentMessages.length = 0;
}
