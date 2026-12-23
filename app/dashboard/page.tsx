'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, getDocs, doc, updateDoc, setDoc, getDoc } from 'firebase/firestore';
import { FaBoxOpen, FaImage, FaAd, FaChartBar } from 'react-icons/fa';
import { Alert, TextField } from '@mui/material';
import { auth,db } from '../firebase/firebase';
import COLORS from '../helpers/constants';

// Firebase configuration - this should match your Android app's configuration


// Firebase configuration


// Package type definition
type Package = {
  id: string;
  name: string;
  description: string;
  refreshRate: string;
  adCount: number;
  color: string;
  isEnabled: boolean;
  adUnitId: string;
};

// AdSettings type definition
type AdSettings = {
  admobAppId: string;
  unityGameId: string;
  bannerAdUnitId: string;
  interstitialAdUnitId: string;
  rewardedAdUnitId: string;
};

export default function Dashboard() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeTab, setActiveTab] = useState('packages');
  const [packages, setPackages] = useState<Package[]>([]);
  const [heroImages, setHeroImages] = useState<string[]>([]);
  const [adSettings, setAdSettings] = useState<AdSettings>({
    admobAppId: '',
    unityGameId: '',
    bannerAdUnitId: '',
    interstitialAdUnitId: '',
    rewardedAdUnitId: ''
  });

    const navItems = [
    { text: 'Home', href: '/' },
    { text: 'About', href: '#about' },
    { text: 'Winners', href: '#winners' },
    { text: 'Packages', href: '#packages' },
    { text: 'Gallery', href: '#gallery' },
    { text: 'Contact', href: '#contact' },
    
  ];
  const [loginError, setLoginError] = useState('');

 useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    if (user) {
      try {
        const db = getFirestore();
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (userDoc.exists() && userDoc.data()?.isAdmin) {
          setIsAdmin(false);
          setIsLoggedIn(true);
          fetchData();
          router.push('/admin');
        } else {
          await auth.signOut();
          setIsLoggedIn(false);
          setIsAdmin(false);
        }
      } catch (error) {
        console.error("Error checking admin status:", error);
      }
    } else {
      setIsLoggedIn(false);
      setIsAdmin(false);
    }
    setLoading(false);
  });
  
  return () => unsubscribe();
}, []);
  
  const fetchData = async () => {
    try {
      // Fetch packages
      const packagesCollection = collection(db, 'packages');
      const packagesSnapshot = await getDocs(packagesCollection);
      const packagesList: Package[] = [];
      
      packagesSnapshot.forEach((doc) => {
        packagesList.push({
          id: doc.id,
          ...doc.data()
        } as Package);
      });
      

      
      // Fetch hero images
      const heroImagesCollection = collection(db, 'heroImages');
      const heroImagesSnapshot = await getDocs(heroImagesCollection);
      const heroImagesList: string[] = [];
      
      heroImagesSnapshot.forEach((doc) => {
        heroImagesList.push(doc.data().url);
      });
      
      setHeroImages(heroImagesList);
      
      // Fetch ad settings
      const adSettingsDoc = doc(db, 'settings', 'ads');
      const adSettingsSnapshot = await getDocs(collection(db, 'settings'));
      
      adSettingsSnapshot.forEach((doc) => {
        if (doc.id === 'ads') {
          setAdSettings(doc.data() as AdSettings);
        }
      });
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };
  
 const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setLoginError('');
  
  try {
    setLoading(true);
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Check admin status directly after login

    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (userDoc.exists() && userDoc.data()?.isAdmin) {
      setIsAdmin(true);
      // No need to redirect, the useEffect will handle the state change
    } else {
      setLoginError('You do not have admin privileges');
      await auth.signOut();
    }
  } catch (error: unknown) {
    // error handling
  } finally {
    setLoading(false);
  }
};
  
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    // Validate form
    if (password !== confirmPassword) {
      setLoginError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setLoginError('Password must be at least 6 characters');
      return;
    }
    
    if (!fullName.trim()) {
      setLoginError('Please enter your full name');
      return;
    }
    
    try {
      setLoading(true);
      
      // Import createUserWithEmailAndPassword only when needed
      const { createUserWithEmailAndPassword } = await import('firebase/auth');
      
      // Create user with Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Create user document in Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: email,
        fullName: fullName,
        createdAt: new Date().toISOString(),
        points: 0,
        isAdmin: false, // Default to non-admin
        isActive: true
      });
      
      // User will be automatically logged in
    } catch (error: unknown) {
      console.error(error);
      
      // Handle Firebase registration errors
      if (error && typeof error === 'object' && 'code' in error) {
        const firebaseError = error as { code: string; message: string };
        
        switch (firebaseError.code) {
          case 'auth/email-already-in-use':
            setLoginError('This email is already registered. Please login instead.');
            break;
          case 'auth/invalid-email':
            setLoginError('Please enter a valid email address.');
            break;
          case 'auth/weak-password':
            setLoginError('Password is too weak. Please use a stronger password.');
            break;
          default:
            setLoginError(firebaseError.message || 'An error occurred during registration. Please try again.');
        }
      } else if (error instanceof Error) {
        setLoginError(error.message || 'An error occurred during registration. Please try again.');
      } else {
        setLoginError('An error occurred during registration. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const toggleMode = () => {
    setIsRegistering(!isRegistering);
    setLoginError('');
  };
  
  const updatePackage = async (packageId: string, updatedData: Partial<Package>) => {
    try {
      const packageRef = doc(db, 'packages', packageId);
      await updateDoc(packageRef, updatedData);
      
      // Update local state
      setPackages(packages.map(pkg => 
        pkg.id === packageId ? { ...pkg, ...updatedData } : pkg
      ));
    } catch (error) {
      console.error("Error updating package:", error);
    }
  };
  
  const updateAdSettings = async (newSettings: Partial<AdSettings>) => {
    try {
      const adSettingsRef = doc(db, 'settings', 'ads');
      await setDoc(adSettingsRef, { ...adSettings, ...newSettings }, { merge: true });
      
      // Update local state
      setAdSettings({ ...adSettings, ...newSettings });
    } catch (error) {
      console.error("Error updating ad settings:", error);
    }
  };
  
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }
  
  if (!isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-800">{isRegistering ? 'Create Account' : 'Admin Dashboard'}</h1>
            <p className="text-gray-600">{isRegistering ? 'Register to use the same account on app and website' : 'Log in to manage app content'}</p>
          </div>
          
          {isRegistering ? (
            <form onSubmit={handleRegister}>
              {loginError && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{loginError}</div>}
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="fullName">
                  Full Name
                </label>
                <TextField
                 id="fullname"
                 type='text'
                  fullWidth
                  size="medium"
                  variant="outlined"
                  placeholder="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: COLORS.lightGrey,
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '& input': {
                        outline: 'none', // ✅ This removes the orange glow
                        boxShadow: 'none', // ✅ Removes any box shadow on focus
                      },
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'transparent',
                    },
                  }}
               
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                  Email
                </label>
                <TextField
                 id="email"
                 type='email'
                  fullWidth
                  size="medium"
                  variant="outlined"
                  placeholder="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: COLORS.lightGrey,
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '& input': {
                        outline: 'none', // ✅ This removes the orange glow
                        boxShadow: 'none', // ✅ Removes any box shadow on focus
                      },
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'transparent',
                    },
                  }}
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                  Password
                </label>
                 <TextField
                 id="password"
                 type='password'
                  fullWidth
                  size="medium"
                  variant="outlined"
                  placeholder="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: COLORS.lightGrey,
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '& input': {
                        outline: 'none', // ✅ This removes the orange glow
                        boxShadow: 'none', // ✅ Removes any box shadow on focus
                      },
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'transparent',
                    },
                  }}
                />
              </div>
              
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="confirmPassword">
                  Confirm Password
                </label>
             
                  <TextField
                 id="confirmPassword"
                 type='password'
                  fullWidth
                  size="medium"
                  variant="outlined"
                  placeholder="confirm password"
                  value={confirmPassword}
                   onChange={(e) => setConfirmPassword(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: COLORS.lightGrey,
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '& input': {
                        outline: 'none', // ✅ This removes the orange glow
                        boxShadow: 'none', // ✅ Removes any box shadow on focus
                      },
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'transparent',
                    },
                  }}
                />
              </div>
              
              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-300 mb-4"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Register'}
              </button>
              
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Already have an account?{' '}
                  <button 
                    type="button"
                    onClick={toggleMode} 
                    className="text-orange-500 hover:text-orange-600 font-medium"
                  >
                    Log In
                  </button>
                </p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleLogin}>
              {loginError && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">{loginError}</div>}
              
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
                  Email
                </label>
                 <TextField
                 id="email"
                 type='email'
                  fullWidth
                  size="medium"
                  variant="outlined"
                  placeholder="Type your message..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: COLORS.lightGrey,
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '& input': {
                        outline: 'none', // ✅ This removes the orange glow
                        boxShadow: 'none', // ✅ Removes any box shadow on focus
                      },
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'transparent',
                    },
                  }}
                />
            
              </div>
              
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="password">
                  Password
                </label>
               

                 <TextField
                  id="password"
                  type="password"
                  fullWidth
                  size="medium"
                  variant="outlined"
                  placeholder="Type your message..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: COLORS.lightGrey,
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent',
                      },
                      '& input': {
                        outline: 'none', // ✅ This removes the orange glow
                        boxShadow: 'none', // ✅ Removes any box shadow on focus
                      },
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'transparent',
                    },
                  }}
                />
              </div>
              
              <button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-300 mb-4"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Log In'}
              </button>
              
              <div className="text-center">
                <p className="text-sm text-gray-600">
                  Don't have an account?{' '}
                  <button 
                    type="button"
                    onClick={toggleMode} 
                    className="text-orange-500 hover:text-orange-600 font-medium"
                  >
                    Register
                  </button>
                </p>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }
  
  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h1>
            <p className="text-gray-600 mb-6">You need admin privileges to access this dashboard.</p>
            <button
              onClick={() => auth.signOut()}
              className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-md"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
    );
  }
  
  return (
   <></>
  );
} 