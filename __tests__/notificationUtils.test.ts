import {expect, it} from '@jest/globals';
import {
  filterNotifications,
  type StoredNotification,
} from '../src/notificationUtils';

const notifications: StoredNotification[] = [
  {
    id: 1,
    packageName: 'com.example.shop',
    appName: 'Example Shop',
    title: 'Order shipped',
    body: 'Your order is on its way.',
    postedAt: 1765130000000,
  },
  {
    id: 2,
    packageName: 'com.example.chat',
    appName: 'Example Chat',
    title: 'New message',
    body: 'See you soon.',
    postedAt: 1765130001000,
  },
];

it('matches search text across app names and notification contents', () => {
  expect(filterNotifications(notifications, 'SHOP')).toEqual([
    notifications[0],
  ]);
  expect(filterNotifications(notifications, 'see you')).toEqual([
    notifications[1],
  ]);
});

it('returns the full history for a blank search', () => {
  expect(filterNotifications(notifications, '  ')).toEqual(notifications);
});
