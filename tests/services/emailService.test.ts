import { sendEmail, getSentNotifications, clearNotifications } from '../../src/services/emailService';

beforeEach(() => clearNotifications());

describe('emailService', () => {
  it('records sent notifications', () => {
    sendEmail('test@example.com', 'user-1', 'Test Subject', 'Test body', 'test.event');

    const notifications = getSentNotifications();
    expect(notifications).toHaveLength(1);
    expect(notifications[0].recipient_email).toBe('test@example.com');
    expect(notifications[0].subject).toBe('Test Subject');
    expect(notifications[0].status).toBe('sent');
    expect(notifications[0].channel).toBe('email');
  });

  it('tracks multiple sends independently', () => {
    sendEmail('a@test.com', 'user-1', 'First', 'Body 1', 'event.a');
    sendEmail('b@test.com', 'user-2', 'Second', 'Body 2', 'event.b');

    expect(getSentNotifications()).toHaveLength(2);
  });

  it('clears notifications', () => {
    sendEmail('test@example.com', 'user-1', 'Subject', 'Body', 'test');
    clearNotifications();

    expect(getSentNotifications()).toHaveLength(0);
  });
});
