import { handleTaskAssigned } from '../../src/handlers/taskAssigned';
import { clearNotifications, getSentNotifications } from '../../src/services/emailService';
import { clearMessages, getSentMessages } from '../../src/services/slackService';
import * as memberDirectory from '../../src/services/memberDirectory';
import { clearAllDigests } from '../../src/services/notificationStore';
import { WebhookEvent } from '../../src/types';

jest.mock('../../src/services/memberDirectory');

const mockGetMember = memberDirectory.getMember as jest.MockedFunction<typeof memberDirectory.getMember>;
const mockGetTeamMembers = memberDirectory.getTeamMembers as jest.MockedFunction<typeof memberDirectory.getTeamMembers>;

beforeEach(() => {
  clearNotifications();
  clearMessages();
  clearAllDigests();
  jest.clearAllMocks();
});

describe('handleTaskAssigned', () => {
  const baseEvent: WebhookEvent = {
    event: 'task.assigned',
    timestamp: new Date().toISOString(),
    payload: {
      task: {
        id: 'task-1',
        project_id: 'proj-1',
        title: 'Fix login bug',
        status: 'todo',
        priority: 'high',
        assignee_id: 'member-1',
      },
      previous_assignee_id: null,
    },
  };

  it('sends email and slack to the new assignee', async () => {
    mockGetMember.mockResolvedValue({ id: 'member-1', name: 'Sarah Chen', email: 'sarah@waypoint.dev' });
    mockGetTeamMembers.mockResolvedValue([]);

    await handleTaskAssigned(baseEvent);

    const emails = getSentNotifications();
    expect(emails).toHaveLength(1);
    expect(emails[0].recipient_email).toBe('sarah@waypoint.dev');
    expect(emails[0].subject).toContain('Fix login bug');

    const slacks = getSentMessages();
    expect(slacks).toHaveLength(1);
  });

  it('notifies previous assignee when task is reassigned', async () => {
    const event: WebhookEvent = {
      ...baseEvent,
      payload: {
        ...baseEvent.payload,
        previous_assignee_id: 'member-2',
      },
    };

    mockGetMember.mockImplementation(async (id) => {
      if (id === 'member-1') return { id: 'member-1', name: 'Sarah Chen', email: 'sarah@waypoint.dev' };
      if (id === 'member-2') return { id: 'member-2', name: 'James Rodriguez', email: 'james@waypoint.dev' };
      return null;
    });
    mockGetTeamMembers.mockResolvedValue([]);

    await handleTaskAssigned(event);

    const emails = getSentNotifications();
    expect(emails).toHaveLength(2);
    expect(emails.some((e) => e.recipient_email === 'james@waypoint.dev')).toBe(true);
  });

  it('sends duplicate notifications when assigned to a team (known bug)', async () => {
    // This test documents the known bug: when a task is assigned to a "team",
    // each team member gets an individual notification instead of one grouped notification.
    // A team of 3 should get 1 grouped notification, but currently gets 3 + 1 (assignee) = 4.
    mockGetMember.mockResolvedValue({ id: 'team-1', name: 'Frontend Team', email: 'frontend@waypoint.dev' });
    mockGetTeamMembers.mockResolvedValue([
      { id: 'member-1', name: 'Sarah Chen', email: 'sarah@waypoint.dev' },
      { id: 'member-2', name: 'James Rodriguez', email: 'james@waypoint.dev' },
      { id: 'member-3', name: 'Priya Patel', email: 'priya@waypoint.dev' },
    ]);

    const event: WebhookEvent = {
      ...baseEvent,
      payload: {
        ...baseEvent.payload,
        task: { ...baseEvent.payload.task as Record<string, unknown>, assignee_id: 'team-1' },
      },
    };

    await handleTaskAssigned(event);

    const emails = getSentNotifications();
    // BUG: Should be 1 grouped email, but sends 4 (1 to "team" + 3 individual)
    expect(emails).toHaveLength(4);

    const slacks = getSentMessages();
    // BUG: Should be 1 slack message, but sends 4
    expect(slacks).toHaveLength(4);
  });

  it('does nothing when assignee_id is null', async () => {
    const event: WebhookEvent = {
      ...baseEvent,
      payload: {
        ...baseEvent.payload,
        task: { ...baseEvent.payload.task as Record<string, unknown>, assignee_id: null },
      },
    };

    await handleTaskAssigned(event);

    expect(getSentNotifications()).toHaveLength(0);
    expect(getSentMessages()).toHaveLength(0);
  });
});
