import { WebhookEvent, TaskPayload } from '../types';
import { sendEmail } from '../services/emailService';
import { getMember } from '../services/memberDirectory';
import { addToDigest } from '../services/notificationStore';

export async function handleTaskCreated(event: WebhookEvent): Promise<void> {
  const task = event.payload.task as TaskPayload;

  console.log(`[TaskCreated] Processing: "${task.title}" in project ${task.project_id}`);

  // If assigned, notify the assignee
  if (task.assignee_id) {
    const assignee = await getMember(task.assignee_id);
    if (assignee) {
      sendEmail(
        assignee.email,
        assignee.id,
        `New task assigned to you: ${task.title}`,
        `You've been assigned a new ${task.priority} priority task: "${task.title}".\n\nStatus: ${task.status}`,
        'task.created'
      );
    }
  }

  // Add to project digest for all watchers
  addToDigest(task.project_id, {
    project_id: task.project_id,
    summary: `New task created: "${task.title}" (${task.priority})`,
    timestamp: event.timestamp,
  });
}
