import { WebhookEvent, TaskPayload } from '../types';
import { sendEmail } from '../services/emailService';
import { sendSlackMessage } from '../services/slackService';
import { getMember, getTeamMembers } from '../services/memberDirectory';
import { addToDigest } from '../services/notificationStore';

export async function handleTaskAssigned(event: WebhookEvent): Promise<void> {
  const task = event.payload.task as TaskPayload;
  const previousAssigneeId = event.payload.previous_assignee_id as string | null;

  console.log(`[TaskAssigned] Task "${task.title}" assigned to ${task.assignee_id}`);

  if (!task.assignee_id) return;

  // Notify the new assignee
  const assignee = await getMember(task.assignee_id);
  if (assignee) {
    sendEmail(
      assignee.email,
      assignee.id,
      `Task assigned to you: ${task.title}`,
      `You've been assigned the task "${task.title}" (${task.priority} priority).`,
      'task.assigned'
    );

    sendSlackMessage(
      assignee.id,
      `#project-${task.project_id}`,
      `📋 *${assignee.name}* was assigned "${task.title}"`,
      'task.assigned'
    );
  }

  // BUG: When a task is assigned to a team (assignee_id references a team),
  // this code fetches all team members and sends INDIVIDUAL notifications
  // to each member instead of sending a single grouped notification.
  // This causes N duplicate emails where N = team size.
  const teamMembers = await getTeamMembers(task.assignee_id);
  for (const member of teamMembers) {
    sendEmail(
      member.email,
      member.id,
      `Task assigned to your team: ${task.title}`,
      `The task "${task.title}" has been assigned to your team.`,
      'task.assigned'
    );

    sendSlackMessage(
      member.id,
      `#project-${task.project_id}`,
      `📋 "${task.title}" was assigned to your team`,
      'task.assigned'
    );
  }

  // Notify the previous assignee that they were unassigned
  if (previousAssigneeId) {
    const prevAssignee = await getMember(previousAssigneeId);
    if (prevAssignee) {
      sendEmail(
        prevAssignee.email,
        prevAssignee.id,
        `Task unassigned: ${task.title}`,
        `You've been unassigned from "${task.title}".`,
        'task.assigned'
      );
    }
  }

  addToDigest(task.project_id, {
    project_id: task.project_id,
    summary: `"${task.title}" was reassigned`,
    timestamp: event.timestamp,
  });
}
