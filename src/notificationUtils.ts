export type StoredNotification = {
  id: number;
  packageName: string;
  appName: string;
  title: string;
  body: string;
  postedAt: number;
};

export function filterNotifications(
  notifications: StoredNotification[],
  search: string,
): StoredNotification[] {
  const query = search.trim().toLocaleLowerCase();
  if (!query) {
    return notifications;
  }

  return notifications.filter(item =>
    `${item.appName} ${item.packageName} ${item.title} ${item.body}`
      .toLocaleLowerCase()
      .includes(query),
  );
}
