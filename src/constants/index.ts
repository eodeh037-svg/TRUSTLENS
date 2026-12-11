export const APP_NAME = 'TRUSTLENS';

export const FIREBASE_COLLECTIONS = {
  users: 'users',
  scans: 'scans',
  investigations: 'investigations',
} as const;

export const SCANNER_ROUTES = {
  text: '/scanner/text',
  image: '/scanner/image',
  url: '/scanner/url',
} as const;
