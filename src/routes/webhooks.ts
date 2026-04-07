import { Router } from 'express';
import { WebhookEvent } from '../types';
import { handleTaskCreated } from '../handlers/taskCreated';
import { handleTaskAssigned } from '../handlers/taskAssigned';
import { handleCommentAdded } from '../handlers/commentAdded';

const router = Router();

const eventHandlers: Record<string, (event: WebhookEvent) => Promise<void>> = {
  'task.created': handleTaskCreated,
  'task.assigned': handleTaskAssigned,
  'task.updated': async (event) => {
    console.log(`[TaskUpdated] Task updated:`, event.payload);
  },
  'comment.added': handleCommentAdded,
};

router.post('/webhooks/ingest', async (req, res) => {
  const event = req.body as WebhookEvent;

  if (!event.event || !event.timestamp || !event.payload) {
    res.status(400).json({ error: 'Invalid event format. Required: event, timestamp, payload' });
    return;
  }

  const handler = eventHandlers[event.event];

  if (!handler) {
    console.warn(`[Webhooks] Unknown event type: ${event.event}`);
    res.status(200).json({ status: 'ignored', event: event.event });
    return;
  }

  try {
    await handler(event);
    res.status(200).json({ status: 'processed', event: event.event });
  } catch (err) {
    console.error(`[Webhooks] Error processing ${event.event}:`, err);
    res.status(500).json({ error: 'Event processing failed' });
  }
});

router.get('/webhooks/events', (_req, res) => {
  res.json({ supported_events: Object.keys(eventHandlers) });
});

export default router;
