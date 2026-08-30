import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, View, Text, ScrollView, Alert,
  Platform, StatusBar, TouchableOpacity, PermissionsAndroid, AppState
} from 'react-native';
import { Provider as PaperProvider, DefaultTheme, Card, List } from 'react-native-paper';
import MonitoringService from './src/services/MonitoringService';

const SYNC_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

export default function App() {
  const [isEnrolled, setIsEnrolled]           = useState(false);
  const [isSyncing, setIsSyncing]             = useState(false);
  const [permissionsGranted, setPermissionsGranted] = useState(false);
  const [lastSynced, setLastSynced]           = useState(null);
  const [nextSyncIn, setNextSyncIn]           = useState(null);
  const [telemetry, setTelemetry]             = useState({ location: null, usage: [] });

  const syncTimerRef      = useRef(null);
  const countdownRef      = useRef(null);
  const secondsLeftRef    = useRef(SYNC_INTERVAL_MS / 1000);
  const appStateRef       = useRef(AppState.currentState);

  const theme = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, primary: '#00695C', accent: '#E0F2F1' },
  };

  // ─── Auto-sync every hour ──────────────────────────────────────────────────
  const doSync = async () => {
    setIsSyncing(true);
    try {
      const success = await MonitoringService.syncTelemetry();
      if (success) {
        const loc   = await MonitoringService.fetchCurrentLocation();
        const usage = (await MonitoringService.fetchAppUsageStats()) || [];
        setTelemetry({ location: loc, usage });
      }
    } catch (e) {
      console.warn('sync failed', e);
    } finally {
      setIsSyncing(false);
      setLastSynced(new Date());
      secondsLeftRef.current = SYNC_INTERVAL_MS / 1000;
    }
  };

  const startSyncScheduler = () => {
    // Clear existing timers
    if (syncTimerRef.current)   clearInterval(syncTimerRef.current);
    if (countdownRef.current)   clearInterval(countdownRef.current);

    // Auto-sync every hour
    syncTimerRef.current = setInterval(() => {
      doSync();
    }, SYNC_INTERVAL_MS);

    // Countdown display every second
    secondsLeftRef.current = SYNC_INTERVAL_MS / 1000;
    countdownRef.current = setInterval(() => {
      secondsLeftRef.current -= 1;
      const s = secondsLeftRef.current;
      const m = Math.floor(s / 60);
      const sec = s % 60;
      setNextSyncIn(`${m}m ${sec}s`);
      if (s <= 0) secondsLeftRef.current = SYNC_INTERVAL_MS / 1000;
    }, 1000);
  };

  // Handle app coming back to foreground – re-sync if overdue
  useEffect(() => {
    const sub = AppState.addEventListener('change', (nextState) => {
      if (appStateRef.current.match(/inactive|background/) && nextState === 'active') {
        if (isEnrolled && secondsLeftRef.current <= 0) doSync();
      }
      appStateRef.current = nextState;
    });
    return () => sub.remove();
  }, [isEnrolled]);

  // Start scheduler once enrolled
  useEffect(() => {
    if (isEnrolled) {
      doSync();          // immediate first sync
      startSyncScheduler();
    }
    return () => {
      if (syncTimerRef.current)  clearInterval(syncTimerRef.current);
      if (countdownRef.current)  clearInterval(countdownRef.current);
    };
  }, [isEnrolled]);

  // ─── Permissions ───────────────────────────────────────────────────────────
  const requestPermissions = async () => {
    try {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.CAMERA,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      ]);
      console.log('Permissions:', granted);
    } catch (err) {
      console.log('Permission error:', err);
    }
    setPermissionsGranted(true);
  };

  // ─── Enrollment ────────────────────────────────────────────────────────────
  const handleEnrollDevice = () => {
    MonitoringService.isActive = true;
    setIsEnrolled(true);
    Alert.alert('Device Enrolled', 'Parental monitoring is now active. Data syncs every hour automatically.');
  };

  // ─── UI ────────────────────────────────────────────────────────────────────
  const renderSetup = () => (
    <View style={styles.center}>
      <View style={styles.setupCard}>
        <Text style={styles.setupTitle}>Device Enrollment</Text>
        <Text style={styles.setupDesc}>
          Grant permissions to enable parental monitoring (Camera, Location, Audio).
        </Text>
        {!permissionsGranted ? (
          <TouchableOpacity style={styles.btnOutlined} onPress={requestPermissions}>
            <Text style={styles.btnOutlinedText}>REQUEST PERMISSIONS</Text>
          </TouchableOpacity>
        ) : (
          <>
            <View style={styles.successBadge}>
              <Text style={styles.successText}>✓ Permissions Granted</Text>
            </View>
            <TouchableOpacity style={styles.btnFilled} onPress={handleEnrollDevice}>
              <Text style={styles.btnFilledText}>ENROLL DEVICE</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  const renderDashboard = () => (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
      {/* Status notice */}
      <View style={styles.notice}>
        <Text style={styles.noticeText}>🔒 Parental monitoring is active</Text>
      </View>

      {/* Sync status card */}
      <View style={styles.syncCard}>
        <View>
          <Text style={styles.syncLabel}>Last Synced</Text>
          <Text style={styles.syncValue}>
            {lastSynced ? lastSynced.toLocaleTimeString() : 'Syncing now...'}
          </Text>
        </View>
        <View style={styles.syncRight}>
          <Text style={styles.syncLabel}>Next Sync</Text>
          <Text style={styles.syncValue}>{nextSyncIn || 'Calculating...'}</Text>
        </View>
      </View>

      {/* Manual sync */}
      <TouchableOpacity
        style={[styles.btnFilled, isSyncing && styles.btnDisabled]}
        onPress={doSync}
        disabled={isSyncing}
      >
        <Text style={styles.btnFilledText}>{isSyncing ? 'SYNCING...' : 'SYNC NOW'}</Text>
      </TouchableOpacity>

      {/* Usage stats */}
      <Card style={styles.card}>
        <Card.Title title="Usage Statistics" />
        <Card.Content>
          {(telemetry.usage || []).length === 0 ? (
            <Text style={styles.empty}>Syncing usage data...</Text>
          ) : (
            (telemetry.usage || []).map((u, i) => (
              <List.Item key={i} title={u.appName} description={u.durationMinutes + ' min'} />
            ))
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );

  return (
    <PaperProvider theme={theme}>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
        {!isEnrolled ? renderSetup() : renderDashboard()}
      </View>
    </PaperProvider>
  );
}

const STATUSBAR_HEIGHT = Platform.OS === 'android' ? (StatusBar.currentHeight || 24) : 0;

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: '#F5F5F5', paddingTop: STATUSBAR_HEIGHT },
  scroll:       { flex: 1 },
  scrollContent:{ paddingBottom: 32 },
  center:       { flex: 1, justifyContent: 'center', padding: 16 },

  setupCard:    { backgroundColor: '#FFF', borderRadius: 12, padding: 24, elevation: 2 },
  setupTitle:   { fontSize: 20, fontWeight: 'bold', color: '#212121', marginBottom: 8 },
  setupDesc:    { fontSize: 14, color: '#666', marginBottom: 20 },

  successBadge: { backgroundColor: '#E8F5E9', borderRadius: 6, padding: 10, marginBottom: 12, alignItems: 'center' },
  successText:  { color: '#2E7D32', fontWeight: '600', fontSize: 14 },

  notice: {
    backgroundColor: '#E0F2F1', paddingVertical: 12, paddingHorizontal: 16,
    marginHorizontal: 16, marginTop: 16, borderRadius: 8,
    borderLeftWidth: 4, borderLeftColor: '#00695C',
  },
  noticeText: { color: '#004D40', fontWeight: '600', fontSize: 14 },

  syncCard: {
    flexDirection: 'row', justifyContent: 'space-between',
    backgroundColor: '#FFF', marginHorizontal: 16, marginTop: 12,
    borderRadius: 10, padding: 16, elevation: 1,
  },
  syncRight:  { alignItems: 'flex-end' },
  syncLabel:  { fontSize: 11, color: '#999', marginBottom: 2 },
  syncValue:  { fontSize: 15, fontWeight: '700', color: '#00695C' },

  card:  { margin: 16, backgroundColor: '#FFF' },
  empty: { color: '#888', fontStyle: 'italic', paddingVertical: 8 },

  btnFilled: {
    backgroundColor: '#00695C', paddingVertical: 14, borderRadius: 8,
    alignItems: 'center', marginHorizontal: 16, marginTop: 12,
  },
  btnDisabled:    { backgroundColor: '#80CBC4' },
  btnFilledText:  { color: '#FFF', fontWeight: '700', fontSize: 14 },
  btnOutlined: {
    borderWidth: 2, borderColor: '#00695C', paddingVertical: 14,
    borderRadius: 8, alignItems: 'center',
  },
  btnOutlinedText: { color: '#00695C', fontWeight: '700', fontSize: 14 },
});
