import { createContext, useContext, useState, useEffect, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import apiService from '../services/api';

const AuthContext = createContext(null);

// Initialize Firebase client
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

let auth = null;
let googleProvider = null;
const hasFirebaseConfig = !!firebaseConfig.apiKey;

if (hasFirebaseConfig) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    googleProvider = new GoogleAuthProvider();
    console.log('✅ Firebase Client SDK initialized');
  } catch (error) {
    console.error('❌ Firebase Client SDK initialization failed:', error);
  }
} else {
  console.warn('⚠️ Firebase Client config not found. AuthContext running in fallback mode.');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const isAuthActionRef = useRef(false);

  // Sync Firebase user with MongoDB user
  const syncWithBackend = async (fUser) => {
    if (!fUser) {
      setUser(null);
      setFirebaseUser(null);
      localStorage.removeItem('dev_token');
      return;
    }

    try {
      setFirebaseUser(fUser);
      // Retrieve the JWT token
      const token = await fUser.getIdToken();
      // Store dev_token for the API interceptor
      localStorage.setItem('dev_token', token);

      // Call backend login to verify/create database record
      const response = await apiService.auth.login();
      if (response.success) {
        setUser(response.data);
      }
    } catch (error) {
      console.error('Error syncing user with backend:', error);
      // Fallback: Use Firebase profile details as database user profile
      setUser({
        id: fUser.uid,
        name: fUser.displayName || fUser.email.split('@')[0],
        email: fUser.email,
        avatar: fUser.photoURL || '/images/avatar-default.jpg',
        role: 'citizen',
        communityScore: 0,
        issuesReported: 0,
        issuesResolved: 0,
        eventsJoined: 0,
        badges: [],
        location: '',
      });
    }
  };

  useEffect(() => {
    if (!auth) {
      // Mock mode: Try to load previously stored mock user
      const storedMockUser = localStorage.getItem('mock_user');
      const devToken = localStorage.getItem('dev_token');
      if (storedMockUser && devToken) {
        try {
          setUser(JSON.parse(storedMockUser));
        } catch (e) {
          localStorage.removeItem('mock_user');
        }
      }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (fUser) => {
      if (isAuthActionRef.current) {
        console.log('Skipping automatic auth state changed sync during active user action...');
        return;
      }
      setLoading(true);
      await syncWithBackend(fUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    if (!auth) {
      // Fallback Mock Login — resolve real backend user by email
      try {
        const guessedRole = email.includes('admin') ? 'admin' : email.includes('official') ? 'official' : email.includes('moderator') ? 'moderator' : 'citizen';

        // Build a local fallback in case backend is unreachable
        const localFallback = {
          _id: 'mock_local',
          id: 'mock_local',
          name: 'Rahul Sharma',
          email: email,
          avatar: '/images/avatar-rahul.jpg',
          role: guessedRole,
          department: email.includes('official') ? 'Electricity' : null,
          communityScore: 520,
          issuesReported: 12,
          issuesResolved: 8,
          eventsJoined: 3,
          badges: [
            { id: '1', name: 'Top Reporter', icon: 'trophy', color: '#f59e0b', earnedAt: '2024-05-01' }
          ],
          location: 'Sector 7, Green Avenue',
        };

        if (email.includes('official')) {
          localFallback.name = 'Official Electricity';
          localFallback.avatar = '/images/avatar-default.jpg';
        } else if (email.includes('admin')) {
          localFallback.name = 'Admin User';
          localFallback.avatar = '/images/avatar-default.jpg';
        } else if (email.includes('moderator')) {
          localFallback.name = 'Moderator User';
          localFallback.avatar = '/images/avatar-default.jpg';
        }

        // Try to resolve the real user from the backend by registering with a deterministic firebaseUid
        try {
          const mockFirebaseUid = `mock_${email}`;
          const response = await apiService.auth.register({
            firebaseUid: mockFirebaseUid,
            name: localFallback.name,
            email: email,
            role: guessedRole,
          });

          if (response.success && response.data) {
            const backendUser = response.data;
            // Use the real MongoDB _id as the dev token so backend auth middleware resolves it
            const realId = backendUser._id || backendUser.id;
            localStorage.setItem('dev_token', realId);
            localStorage.setItem('mock_user', JSON.stringify(backendUser));
            setUser(backendUser);
            setLoading(false);
            return { success: true, data: backendUser };
          }
        } catch (backendErr) {
          console.warn('Backend unreachable for mock login, using local fallback:', backendErr.message);
        }

        // Pure client-side fallback if backend is unavailable
        setUser(localFallback);
        localStorage.setItem('mock_user', JSON.stringify(localFallback));
        localStorage.setItem('dev_token', localFallback._id);
        setLoading(false);
        return { success: true, data: localFallback };
      } catch (e) {
        setLoading(false);
        throw new Error('Fallback authentication failed');
      }
    }

    isAuthActionRef.current = true;
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await syncWithBackend(userCredential.user);
      setLoading(false);
      isAuthActionRef.current = false;
      // Return consistent format with user data including role
      return { success: true, data: user };
    } catch (error) {
      setLoading(false);
      isAuthActionRef.current = false;
      throw error;
    }
  };

  const register = async (email, password, name, role = 'citizen', department = null) => {
    setLoading(true);
    if (!auth) {
      // Fallback Mock Registration
      const mockDbUser = {
        _id: 'user_' + Date.now(),
        id: 'user_' + Date.now(),
        name,
        email,
        avatar: '/images/avatar-default.jpg',
        role: role || 'citizen',
        department: role === 'official' ? department : null,
        communityScore: 0,
        issuesReported: 0,
        issuesResolved: 0,
        eventsJoined: 0,
        badges: [],
        location: '',
      };
      setUser(mockDbUser);
      localStorage.setItem('mock_user', JSON.stringify(mockDbUser));
      localStorage.setItem('dev_token', mockDbUser.id);
      setLoading(false);
      return { success: true, data: mockDbUser };
    }

    isAuthActionRef.current = true;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      // Create user record in our MongoDB backend first
      try {
        await apiService.auth.register({
          firebaseUid: userCredential.user.uid,
          name,
          email,
          role: role || 'citizen',
          department: role === 'official' ? department : undefined,
        });
      } catch (backendErr) {
        // CLEAN UP: delete the created Firebase user since DB registration failed
        try {
          await userCredential.user.delete();
        } catch (deleteErr) {
          console.error('Failed to clean up Firebase user after DB registration failure:', deleteErr.message);
        }
        throw backendErr;
      }
      await syncWithBackend(userCredential.user);
      setLoading(false);
      isAuthActionRef.current = false;
      // Return consistent format with user data including role
      return { success: true, data: user || { role: role || 'citizen', department } };
    } catch (error) {
      setLoading(false);
      isAuthActionRef.current = false;
      throw error;
    }
  };

  const loginWithGoogle = async (role = 'citizen', department = null) => {
    setLoading(true);
    if (!auth || !googleProvider) {
      // Mock Google Login — resolve real backend user
      const mockEmail = role === 'official' ? 'electricity.dept@email.com'
        : role === 'admin' ? 'admin@email.com'
        : role === 'moderator' ? 'moderator@email.com'
        : 'rahul.sharma@email.com';
      const mockName = role === 'official' ? 'Official Electricity'
        : role === 'admin' ? 'Admin User'
        : role === 'moderator' ? 'Moderator User'
        : 'Rahul Sharma';

      // Try backend resolution first
      try {
        const mockFirebaseUid = `mock_${mockEmail}`;
        const response = await apiService.auth.register({
          firebaseUid: mockFirebaseUid,
          name: mockName,
          email: mockEmail,
          role: role || 'citizen',
          department: role === 'official' ? department : undefined,
        });

        if (response.success && response.data) {
          const backendUser = response.data;
          const realId = backendUser._id || backendUser.id;
          localStorage.setItem('dev_token', realId);
          localStorage.setItem('mock_user', JSON.stringify(backendUser));
          setUser(backendUser);
          setLoading(false);
          return { success: true, data: backendUser };
        }
      } catch (backendErr) {
        console.warn('Backend unreachable for mock Google login, using local fallback:', backendErr.message);
      }

      // Local fallback
      const localFallback = {
        _id: 'mock_local',
        id: 'mock_local',
        name: mockName,
        email: mockEmail,
        avatar: role === 'citizen' ? '/images/avatar-rahul.jpg' : '/images/avatar-default.jpg',
        role: role || 'citizen',
        department: role === 'official' ? department : null,
        communityScore: 520,
        issuesReported: 12,
        issuesResolved: 8,
        eventsJoined: 3,
        badges: [
          { id: '1', name: 'Top Reporter', icon: 'trophy', color: '#f59e0b', earnedAt: '2024-05-01' }
        ],
        location: 'Sector 7, Green Avenue',
      };
      setUser(localFallback);
      localStorage.setItem('mock_user', JSON.stringify(localFallback));
      localStorage.setItem('dev_token', localFallback._id);
      setLoading(false);
      return { success: true, data: localFallback };
    }

    isAuthActionRef.current = true;
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      // Register with MongoDB backend
      await apiService.auth.google({
        firebaseUid: userCredential.user.uid,
        name: userCredential.user.displayName,
        email: userCredential.user.email,
        avatar: userCredential.user.photoURL,
        role: role || 'citizen',
        department: role === 'official' ? department : undefined,
      });
      await syncWithBackend(userCredential.user);
      setLoading(false);
      isAuthActionRef.current = false;
      // Return consistent format with user data including role
      return { success: true, data: user || { role: role || 'citizen', department } };
    } catch (error) {
      setLoading(false);
      isAuthActionRef.current = false;
      throw error;
    }
  };

  const logout = async () => {
    isAuthActionRef.current = true;
    setLoading(true);
    setUser(null);
    setFirebaseUser(null);
    localStorage.removeItem('mock_user');
    localStorage.removeItem('dev_token');
    if (auth) {
      await signOut(auth);
    }
    setLoading(false);
    isAuthActionRef.current = false;
  };

  const value = {
    user,
    firebaseUser,
    loading,
    login,
    register,
    loginWithGoogle,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
