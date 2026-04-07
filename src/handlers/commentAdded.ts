import { WebhookEvent, CommentPayload, TaskPayload } from '../types';
import { sendEmail } from '../services/emailService';
import { getMember } from '../services/memberDirectory';
import { addToDigest } from '../services/notificationStore';

export async function handleCommentAdded(event: WebhookEvent): Promise<void> {
  const comment = event.payload.comment as CommentPayload;
  const task = event.payload.task as TaskPayload;

  console.log(`[CommentAdded] New comment on task "${task.title}"`);

  const author = await getMember(comment.author_id);
  const authorName = author?.name || 'Someone';

  // Notify the task assignee (if different from comment author)
  if (task.assignee_id && task.assignee_id !== comment.author_id) {
    const assignee = await getMember(task.assignee_id);
    if (assignee) {
      sendEmail(
        assignee.email,
        assignee.id,
        `New comment on "${task.title}"`,
        `${authorName} commented:\n\n${comment.body}`,
        'comment.added'
      );
    }
  }

  addToDigest(task.project_id, {
    project_id: task.project_id,
    summary: `${authorName} commented on "${task.title}"`,
    timestamp: event.timestamp,
  });
}
