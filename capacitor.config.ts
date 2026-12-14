import type { CapacitorConfig } from '@capacitor/cli';

// The Android app: the static export (npm run build:apk -> out/) run from files on the device. See deploy/APK.md.
// No screen orientation is set here, and none should be added to android/app/src/main/AndroidManifest.xml, so the app rotates with the device.
const config: CapacitorConfig = {
  appId: 'com.wipro.vfqdxpapp',
  appName: 'Vodafone DXP',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  }
};

export default config;
