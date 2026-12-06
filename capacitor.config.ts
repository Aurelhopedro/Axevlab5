import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.axevlab.microlearning',
  appName: 'MicroLearning',
  webDir: 'dist',
  // Bundled web assets — no server needed; works fully offline
  server: {
    androidScheme: 'https',
    // No hostname → Capacitor serves the dist/ folder from the device itself
  },
  android: {
    // Allows WebGL via hardware acceleration in WebView
    allowMixedContent: false,
    backgroundColor: '#03060c',
    // Minimum SDK 24 (Android 7.0) — required for WebGL2
    minWebViewVersion: 60,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#03060c',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
      splashFullScreen: true,
      splashImmersive: true,
    },
  },
};

export default config;
