import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.shortedge.app',
  appName: 'ShortEdge',
  webDir: 'public',
  appendUserAgent: 'ShortEdgeAndroid ShortEdgeCustomerApp',
  server: {
    url: 'https://shortedge.130.210.54.26.sslip.io',
    cleartext: false
  }
};

export default config;
