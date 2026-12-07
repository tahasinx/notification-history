import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  Alert,
  AppState,
  NativeModules,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import IsometricArtwork from './src/IsometricArtwork';
import {
  filterNotifications,
  type StoredNotification,
} from './src/notificationUtils';

type NotificationStoreModule = {
  getNotifications: () => Promise<StoredNotification[]>;
  hasListenerAccess: () => Promise<boolean>;
  openListenerSettings: () => Promise<void>;
  clearNotifications: () => Promise<void>;
};

const notificationStore = NativeModules
  .NotificationStore as NotificationStoreModule | undefined;

const colors = {
  background: '#F4F5F6',
  surface: '#FFFFFF',
  ink: '#252B31',
  muted: '#747C85',
  green: '#4167F5',
  paleGreen: '#EEF2FF',
  line: '#E5E7EB',
};

function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  return sameDay
    ? date.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'})
    : date.toLocaleDateString([], {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
}

function App(): React.JSX.Element {
  const [notifications, setNotifications] = useState<StoredNotification[]>([]);
  const [hasAccess, setHasAccess] = useState(false);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    if (!notificationStore) {
      setError('Notification storage is not available in this build.');
      return;
    }

    try {
      const [items, access] = await Promise.all([
        notificationStore.getNotifications(),
        notificationStore.hasListenerAccess(),
      ]);
      setNotifications(items);
      setHasAccess(access);
      setError('');
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'Could not load notification history.',
      );
    }
  }, []);

  useEffect(() => {
    loadData();
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        loadData();
      }
    });
    const refreshTimer = setInterval(() => {
      if (AppState.currentState === 'active') {
        loadData();
      }
    }, 5000);

    return () => {
      subscription.remove();
      clearInterval(refreshTimer);
    };
  }, [loadData]);

  const filteredNotifications = useMemo(() => {
    return filterNotifications(notifications, search);
  }, [notifications, search]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const requestAccess = async () => {
    if (!notificationStore) {
      setError('Notification storage is not available in this build.');
      return;
    }
    try {
      await notificationStore.openListenerSettings();
    } catch (settingsError) {
      setError(
        settingsError instanceof Error
          ? settingsError.message
          : 'Could not open Android notification access settings.',
      );
    }
  };

  const confirmClear = () => {
    Alert.alert(
      'Clear notification history?',
      'This permanently deletes all notifications saved on this phone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear history',
          style: 'destructive',
          onPress: async () => {
            try {
              await notificationStore?.clearNotifications();
              await loadData();
            } catch (clearError) {
              setError(
                clearError instanceof Error
                  ? clearError.message
                  : 'Could not clear notification history.',
              );
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View style={styles.topline}>
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>N</Text>
          </View>
          <Text style={styles.eyebrow}>YOUR PRIVATE INBOX</Text>
          <View style={styles.localBadge}>
            <View style={styles.localDot} />
            <Text style={styles.localBadgeText}>ON DEVICE</Text>
          </View>
        </View>

        <Text style={styles.heading}>Notification{'\n'}history</Text>
        <Text style={styles.subtitle}>
          A calm place to find the things you might have missed.
        </Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryLabel}>SAVED ON THIS PHONE</Text>
            <Text style={styles.summaryCount}>{notifications.length}</Text>
            <Text style={styles.summaryCaption}>
              {notifications.length === 1
                ? 'notification saved'
                : 'notifications saved'}
            </Text>
          </View>
          <View pointerEvents="none" style={styles.heroArtwork}>
            <IsometricArtwork />
          </View>
        </View>

        {!hasAccess && (
          <View style={styles.accessCard}>
            <View style={styles.accessCopy}>
              <View style={styles.accessHeading}>
                <Text style={styles.accessTitle}>
                  Turn on notification access
                </Text>
                <View pointerEvents="none" style={styles.accessArtwork}>
                  <IsometricArtwork variant="access" width={76} height={68} />
                </View>
              </View>
              <Text style={styles.accessDescription}>
                Android needs your permission to save notifications from other
                apps. New notifications are saved after access is enabled.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={requestAccess}
                style={({pressed}) => [
                  styles.accessButton,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.accessButtonText}>Open Android settings</Text>
                <Text style={styles.accessButtonArrow}>→</Text>
              </Pressable>
            </View>
          </View>
        )}

        {error ? (
          <View accessibilityRole="alert" style={styles.errorBanner}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.listHeading}>
          <View>
            <Text style={styles.sectionTitle}>Recent</Text>
            <Text style={styles.sectionCaption}>
              {hasAccess ? 'Updates appear automatically' : 'Waiting for access'}
            </Text>
          </View>
          {notifications.length > 0 && (
            <Pressable
              accessibilityRole="button"
              onPress={confirmClear}
              hitSlop={8}>
              <Text style={styles.clearButton}>Clear all</Text>
            </Pressable>
          )}
        </View>

        {notifications.length > 0 && (
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              accessibilityLabel="Search notification history"
              onChangeText={setSearch}
              placeholder="Search apps and messages"
              placeholderTextColor={colors.muted}
              returnKeyType="search"
              style={styles.searchInput}
              value={search}
            />
            {search.length > 0 && (
              <Pressable
                accessibilityLabel="Clear search"
                onPress={() => setSearch('')}>
                <Text style={styles.clearSearch}>×</Text>
              </Pressable>
            )}
          </View>
        )}

        {filteredNotifications.length > 0 ? (
          <View style={styles.notificationList}>
            {filteredNotifications.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.notificationCard,
                  index === filteredNotifications.length - 1 &&
                    styles.lastNotificationCard,
                ]}>
                <View style={styles.appIcon}>
                  <Text style={styles.appIconText}>
                    {(item.appName || item.packageName).charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.notificationCopy}>
                  <View style={styles.notificationMeta}>
                    <Text numberOfLines={1} style={styles.appName}>
                      {item.appName || item.packageName}
                    </Text>
                    <Text style={styles.timestamp}>
                      {formatTime(item.postedAt)}
                    </Text>
                  </View>
                  {item.title ? (
                    <Text numberOfLines={2} style={styles.notificationTitle}>
                      {item.title}
                    </Text>
                  ) : null}
                  {item.body ? (
                    <Text numberOfLines={3} style={styles.notificationBody}>
                      {item.body}
                    </Text>
                  ) : null}
                  {!item.title && !item.body ? (
                    <Text style={styles.notificationBody}>
                      Notification received
                    </Text>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyArtwork}>
              <IsometricArtwork variant="empty" width={154} height={130} />
            </View>
            <Text style={styles.emptyTitle}>
              {notifications.length === 0
                ? 'Nothing here yet'
                : 'No matches found'}
            </Text>
            <Text style={styles.emptyDescription}>
              {notifications.length === 0
                ? 'Once notification access is on, new alerts will be collected here.'
                : 'Try another app name or search term.'}
            </Text>
          </View>
        )}

        <Text style={styles.privacyNote}>
          Your notification history stays on this device. It is not uploaded or
          synced.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 36,
  },
  topline: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  brandMarkText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  eyebrow: {
    color: colors.ink,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  localBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    borderRadius: 20,
    backgroundColor: colors.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  localDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
    marginRight: 6,
  },
  localBadgeText: {
    color: colors.green,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  heading: {
    color: colors.ink,
    fontSize: 38,
    lineHeight: 41,
    letterSpacing: -1.3,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 9,
    maxWidth: 290,
  },
  summaryCard: {
    marginTop: 23,
    minHeight: 142,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    elevation: 1,
    paddingHorizontal: 18,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  summaryCopy: {
    zIndex: 1,
  },
  summaryLabel: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  summaryCount: {
    color: colors.ink,
    fontSize: 39,
    lineHeight: 43,
    fontWeight: '800',
    marginTop: 7,
  },
  summaryCaption: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 1,
  },
  heroArtwork: {
    position: 'absolute',
    right: -9,
    bottom: -5,
  },
  accessCard: {
    marginTop: 16,
    padding: 16,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    elevation: 1,
  },
  accessCopy: {
    width: '100%',
  },
  accessHeading: {
    minHeight: 49,
    justifyContent: 'center',
    paddingRight: 66,
  },
  accessTitle: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  accessArtwork: {
    position: 'absolute',
    right: -5,
    top: -12,
  },
  accessDescription: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  accessButton: {
    marginTop: 13,
    minHeight: 42,
    borderRadius: 12,
    paddingHorizontal: 13,
    backgroundColor: '#F2F4FF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accessButtonText: {
    color: '#4167F5',
    fontSize: 12,
    fontWeight: '700',
  },
  accessButtonArrow: {
    color: '#4167F5',
    fontSize: 17,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
  errorBanner: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FDE7E7',
  },
  errorText: {
    color: '#9B2C2C',
    fontSize: 12,
  },
  listHeading: {
    marginTop: 28,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionCaption: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 3,
  },
  clearButton: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '700',
    padding: 5,
  },
  searchBox: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 13,
    marginBottom: 10,
  },
  searchIcon: {
    color: colors.muted,
    fontSize: 25,
    lineHeight: 28,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.ink,
    fontSize: 13,
    paddingVertical: 0,
  },
  clearSearch: {
    color: colors.muted,
    fontSize: 22,
    paddingHorizontal: 3,
  },
  notificationList: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.line,
    elevation: 1,
  },
  notificationCard: {
    flexDirection: 'row',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  lastNotificationCard: {
    borderBottomWidth: 0,
  },
  appIcon: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: colors.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  appIconText: {
    color: colors.green,
    fontSize: 15,
    fontWeight: '800',
  },
  notificationCopy: {
    flex: 1,
    minWidth: 0,
  },
  notificationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  appName: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  timestamp: {
    color: colors.muted,
    fontSize: 10,
  },
  notificationTitle: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  notificationBody: {
    color: '#58655E',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },
  emptyState: {
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 22,
    paddingVertical: 28,
  },
  emptyArtwork: {
    height: 116,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  emptyDescription: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 5,
    maxWidth: 260,
  },
  privacyNote: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 18,
  },
});

export default App;
