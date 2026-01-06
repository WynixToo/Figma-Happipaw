/**
 * Application Version Configuration
 * Update this file when releasing new versions
 */

export const APP_VERSION = {
  major: 1,
  minor: 0,
  patch: 0,
  build: '20260106', // YYYYMMDD format
};

export const VERSION_STRING = `v${APP_VERSION.major}.${APP_VERSION.minor}.${APP_VERSION.patch}`;
export const FULL_VERSION_STRING = `${VERSION_STRING} (Build ${APP_VERSION.build})`;

export const RELEASE_NOTES = {
  '1.0.0': {
    date: '2026-01-06',
    features: [
      'Asset inventory management with depreciation tracking',
      'Comprehensive audit logging system',
      'QR code generation for asset labeling',
      'Dashboard with key metrics and statistics',
      'HappiPaw Pet Care branding and theming',
    ],
  },
};

export const APP_NAME = 'HappiPaw Operation Management System';
export const COPYRIGHT_YEAR = new Date().getFullYear();
export const COMPANY_NAME = 'HappiPaw Pet Care';