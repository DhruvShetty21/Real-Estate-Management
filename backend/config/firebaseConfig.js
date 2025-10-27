// config/firebaseConfig.js
import { initializeApp } from 'firebase/app';
import { getStorage } from 'firebase/storage';
import admin from 'firebase-admin';

// Firebase Client Config
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

console.log('Firebase Config:', {
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET
});

// Initialize Firebase Client
const firebaseApp = initializeApp(firebaseConfig);
const storage = getStorage(firebaseApp);

// Initialize Firebase Admin
let adminApp;
let adminStorage;

try {
  // For Firebase Admin, we need proper service account credentials
  // Method 1: Using environment variables (recommended)
  const serviceAccount = {
    type: "service_account",
    project_id: process.env.FIREBASE_PROJECT_ID,
    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
    private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    client_id: process.env.FIREBASE_CLIENT_ID,
    auth_uri: "https://accounts.google.com/o/oauth2/auth",
    token_uri: "https://oauth2.googleapis.com/token",
    auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
    client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL
  };

  if (process.env.FIREBASE_PRIVATE_KEY) {
    console.log('Initializing Firebase Admin with service account...');
    adminApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET
    }, 'admin');
  } else {
    // Method 2: Using default credentials (for Google Cloud environments)
    console.log('Initializing Firebase Admin with default credentials...');
    adminApp = admin.initializeApp({
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET
    }, 'admin');
  }

  adminStorage = adminApp.storage();
  console.log('Firebase Admin initialized successfully');
  console.log('Storage Bucket:', process.env.FIREBASE_STORAGE_BUCKET);

} catch (error) {
  console.error('Error initializing Firebase Admin:', error);
}

export { storage, adminStorage, firebaseApp };