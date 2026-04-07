import { NotificationRecord } from '../types';
import { v4 as uuid } from 'uuid';

// In-memory store for sent notifications (mock — replace with real email provider)
const sentNotifications: NotificationRecord[] = [];

export function sendEmail(to: string, recipientId: string, subject: string, body: string, eventType: string): NotificationRecord {
  const notification: NotificationRecord = {
    id: uuid(),
    event_type: eventType,
    recipient_id: recipientId,
    recipient_email: to,
    channel: 'email',
    subject,
    body,
    status: 'sent',
    created_at: new Date().toISOString(),
  };

  // Simulate sending
  console.log(`[Email] To: ${to} | Subject: ${subject}`);
  sentNotifications.push(notification);

  return notification;
}

export function getSentNotifications(): NotificationRecord[] {
  return [...sentNotifications];
}

export function clearNotifications(): void {
  sentNotifications.length = 0;
}
