import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.shortedge.app',
  appName: 'ShortEdge',
  webDir: 'public',
  appendUserAgent: 'ShortEdgeAndroid ShortEdgeCustomerApp',
  server: {
    url: 'http://130.210.54.26',
    cleartext: true
  }
};

export default config;
