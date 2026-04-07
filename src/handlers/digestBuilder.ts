import { getAllDigestRecipients, flushDigest } from '../services/notificationStore';
import { sendEmail } from '../services/emailService';

export function buildAndSendDigests(): number {
  const recipients = getAllDigestRecipients();
  let sentCount = 0;

  for (const recipientId of recipients) {
    const entries = flushDigest(recipientId);

    if (entries.length === 0) continue;

    const summaryLines = entries.map((e) => `• ${e.summary}`).join('\n');
    const body = `Here's what happened today:\n\n${summaryLines}\n\n${entries.length} update(s) total.`;

    sendEmail(
      recipientId, // In production, look up email from member directory
      recipientId,
      `Waypoint Daily Digest — ${entries.length} updates`,
      body,
      'digest'
    );

    sentCount++;
  }

  console.log(`[DigestBuilder] Sent ${sentCount} digest(s)`);
  return sentCount;
}
