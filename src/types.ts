export interface WebhookEvent {
  event: string;
  timestamp: string;
  payload: Record<string, unknown>;
}

export interface NotificationRecord {
  id: string;
  event_type: string;
  recipient_id: string;
  recipient_email: string;
  channel: 'email' | 'slack';
  subject: string;
  body: string;
  status: 'sent' | 'failed' | 'pending';
  created_at: string;
}

export interface DigestEntry {
  project_id: string;
  summary: string;
  timestamp: string;
}

export interface TaskPayload {
  id: string;
  project_id: string;
  title: string;
  status: string;
  priority: string;
  assignee_id: string | null;
}

export interface CommentPayload {
  id: string;
  task_id: string;
  author_id: string;
  body: string;
}

export interface MemberInfo {
  id: string;
  name: string;
  email: string;
}
