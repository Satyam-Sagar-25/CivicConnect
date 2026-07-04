import { firebaseApp } from '../config/firebase.js';

if (firebaseApp) {
  console.log('Firebase App initialized successfully:', firebaseApp.name);
} else {
  console.log('Firebase App initialized as null (fallback mode).');
}
