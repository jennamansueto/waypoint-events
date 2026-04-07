import { handleCommentAdded } from '../../src/handlers/commentAdded';
import { clearNotifications, getSentNotifications } from '../../src/services/emailService';
import * as memberDirectory from '../../src/services/memberDirectory';
import { clearAllDigests, getDigestEntries } from '../../src/services/notificationStore';
import { WebhookEvent } from '../../src/types';

jest.mock('../../src/services/memberDirectory');

const mockGetMember = memberDirectory.getMember as jest.MockedFunction<typeof memberDirectory.getMember>;

beforeEach(() => {
  clearNotifications();
  clearAllDigests();
  jest.clearAllMocks();
});

describe('handleCommentAdded', () => {
  const baseEvent: WebhookEvent = {
    event: 'comment.added',
    timestamp: new Date().toISOString(),
    payload: {
      comment: {
        id: 'comment-1',
        task_id: 'task-1',
        author_id: 'member-1',
        body: 'Looks good, ship it!',
      },
      task: {
        id: 'task-1',
        project_id: 'proj-1',
        title: 'Fix login bug',
        status: 'in_progress',
        priority: 'high',
        assignee_id: 'member-2',
      },
    },
  };

  it('notifies the task assignee when someone else comments', async () => {
    mockGetMember.mockImplementation(async (id) => {
      if (id === 'member-1') return { id: 'member-1', name: 'Sarah Chen', email: 'sarah@waypoint.dev' };
      if (id === 'member-2') return { id: 'member-2', name: 'James Rodriguez', email: 'james@waypoint.dev' };
      return null;
    });

    await handleCommentAdded(baseEvent);

    const emails = getSentNotifications();
    expect(emails).toHaveLength(1);
    expect(emails[0].recipient_email).toBe('james@waypoint.dev');
    expect(emails[0].subject).toContain('Fix login bug');
    expect(emails[0].body).toContain('Sarah Chen');
    expect(emails[0].body).toContain('Looks good, ship it!');
  });

  it('does not notify when the author is the assignee', async () => {
    const event: WebhookEvent = {
      ...baseEvent,
      payload: {
        ...baseEvent.payload,
        task: { ...baseEvent.payload.task as Record<string, unknown>, assignee_id: 'member-1' },
      },
    };

    await handleCommentAdded(event);

    expect(getSentNotifications()).toHaveLength(0);
  });

  it('adds entry to project digest', async () => {
    mockGetMember.mockResolvedValue({ id: 'member-1', name: 'Sarah Chen', email: 'sarah@waypoint.dev' });

    await handleCommentAdded(baseEvent);

    const entries = getDigestEntries('proj-1');
    expect(entries).toHaveLength(1);
    expect(entries[0].summary).toContain('Sarah Chen');
    expect(entries[0].summary).toContain('Fix login bug');
  });
});
