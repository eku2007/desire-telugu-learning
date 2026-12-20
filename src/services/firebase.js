// Optional Firebase configuration wrapper.
// DESIRE works completely offline in Guest/Local mode without any keys.
// To enable real Firebase later, copy .env.example to .env and fill your project keys.

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export function isFirebaseConfigured() {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.authDomain &&
      firebaseConfig.projectId &&
      firebaseConfig.appId
  );
}

export async function getCloudStatusMessage() {
  if (!isFirebaseConfigured()) {
    return {
      connected: false,
      mode: 'Local / Offline Mode',
      detail: 'Progress is saved automatically on this device. Add Firebase keys in .env to enable cloud sync.',
    };
  }
  return {
    connected: true,
    mode: 'Firebase Ready',
    detail: `Configured for project "${firebaseConfig.projectId}". Run "npm install firebase" to activate live sync.`,
  };
}
