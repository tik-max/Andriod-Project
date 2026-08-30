// MonitoringService.js
// Transparent, policy-compliant telemetry service for parental supervision.
// In production, this layer would bridge to native Android modules
// (UsageStatsManager, FusedLocationProviderClient) via Expo's
// expo-location / expo-device packages. For this prototype, we
// generate safe mock data so the app runs in any environment
// (web, Expo Go, Android emulator) without missing native binaries.

class MonitoringService {
  constructor() {
    this.isActive = false;
    this.deviceId = this._generateDeviceId();
  }

  _generateDeviceId() {
    return 'sim-' + Math.random().toString(36).substring(2, 10);
  }

  // Simulates Google Play compliant foreground location fetch.
  // In production: Location.requestForegroundPermissionsAsync() + getCurrentPositionAsync()
  async fetchCurrentLocation() {
    try {
      const baseLat = 37.7749;
      const baseLng = -122.4194;
      return {
        lat: baseLat + (Math.random() - 0.5) * 0.01,
        lng: baseLng + (Math.random() - 0.5) * 0.01,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Location Fetch Error:', error);
      return null;
    }
  }

  // Simulates Android UsageStatsManager data.
  // In production: NativeModules.UsageStatsModule.getDailyUsage()
  async fetchAppUsageStats() {
    if (!this.isActive) return [];
    return [
      { appName: 'YouTube Kids', durationMinutes: 120 },
      { appName: 'Minecraft', durationMinutes: 45 },
      { appName: 'Educational App', durationMinutes: 30 },
    ];
  }

  // Simulates pushing telemetry payload to the secure API Gateway.
  async syncTelemetry() {
    try {
      const location = await this.fetchCurrentLocation();
      const usage = await this.fetchAppUsageStats();
      const payload = {
        deviceId: this.deviceId,
        location: location,
        usage: usage,
        timestamp: new Date().toISOString(),
      };
      console.log('SYNC SUCCESS: Payload transmitted to REST API.', payload);
      return true;
    } catch (err) {
      console.error('SYNC FAILED: Unable to reach API Gateway.', err);
      return false;
    }
  }
}

export default new MonitoringService();
