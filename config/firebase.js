// config/firebase.js
// Firebase Admin SDK & Client SDK initialization for Node.js Backend

const { initializeApp: initializeAdminApp, cert } = require('firebase-admin/app');
const { getFirestore: getAdminFirestore } = require('firebase-admin/firestore');
const { getStorage: getAdminStorage } = require('firebase-admin/storage');
const { initializeApp } = require('firebase/app');
const { getFirestore } = require('firebase/firestore');
const { getStorage } = require('firebase/storage');

const { getDatabase } = require('firebase/database');

// Standard Firebase Client Config (for backend REST or web SDK calls)
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.FIREBASE_DATABASE_URL,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID
};

// Initialize Client SDK
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const realtimeDb = getDatabase(app);
const storage = getStorage(app);


// Initialize Firebase Admin SDK (optional: if serviceAccountKey is provided for elevated server actions)
let adminDb = null;
let adminBucket = null;

if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    const adminApp = initializeAdminApp({
      credential: cert(serviceAccount),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET
    });
    adminDb = getAdminFirestore(adminApp);
    adminBucket = getAdminStorage(adminApp).bucket();
    console.log('Firebase Admin SDK initialized successfully.');
  } catch (error) {
    console.warn('Firebase Admin SDK initialization skipped or failed:', error.message);
  }
}

module.exports = {
  app,
  db,
  realtimeDb,
  storage,
  adminDb,
  adminBucket
};

