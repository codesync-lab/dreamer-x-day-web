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
      
      setPackages(packagesList.length > 0 ? packagesList : defaultPackages);
      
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
  
  const defaultPackages: Package[] = [
    {
      id: 'package1',
      name: 'Basic Package',
      description: 'Perfect for beginners wanting to earn points regularly',
      refreshRate: 'Every 24 hours',
      adCount: 5,
      color: '#FF5722',
      isEnabled: true,
      adUnitId: 'ca-app-pub-3940256099942544/5224354917' // Sample test ad unit ID
    },
    {
      id: 'package2',
      name: 'Twice Weekly',
      description: 'Ideal for users who prefer semi-weekly refreshes',
      refreshRate: 'Every Tuesday and Friday',
      adCount: 9,
      color: '#9C27B0',
      isEnabled: true,
      adUnitId: 'ca-app-pub-3940256099942544/5224354917'
    },
    {
      id: 'package3',
      name: 'Weekly Premium',
      description: 'Perfect for weekend ad watchers with more content',
      refreshRate: 'Every Sunday',
      adCount: 14,
      color: '#3F51B5',
      isEnabled: true,
      adUnitId: 'ca-app-pub-3940256099942544/5224354917'
    },
    {
      id: 'package4',
      name: 'Bi-Weekly',
      description: 'Less frequent refreshes with more content per cycle',
      refreshRate: 'Every 15 days',
      adCount: 19,
      color: '#4CAF50',
      isEnabled: true,
      adUnitId: 'ca-app-pub-3940256099942544/5224354917'
    },
    {
      id: 'package5',
      name: 'Premium Package',
      description: 'Our highest volume ad package',
      refreshRate: 'Monthly',
      adCount: 25,
      color: '#607D8B',
      isEnabled: false,
      adUnitId: 'ca-app-pub-3940256099942544/5224354917'
    },
    {
      id: 'package6',
      name: 'Monthly Mega',
      description: 'Our largest active package with maximum monthly content',
      refreshRate: 'Every 4 weeks',
      adCount: 33,
      color: '#FF9800',
      isEnabled: true,
      adUnitId: 'ca-app-pub-3940256099942544/5224354917'
    },
    {
      id: 'package7',
      name: 'Monthly Lottery',
      description: 'Special monthly rewards program for active users',
      refreshRate: '25th of every month',
      adCount: 0,
      color: '#E91E63',
      isEnabled: true,
      adUnitId: 'ca-app-pub-3940256099942544/5224354917'
    },
    {
      id: 'package8',
      name: 'Advanced Package',
      description: 'Exclusive content for users who have completed all 6 stages',
      refreshRate: 'Unlocked after all stages',
      adCount: 4,
      color: '#00BCD4',
      isEnabled: true,
      adUnitId: 'ca-app-pub-3940256099942544/5224354917'
    }
  ];
  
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
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white shadow">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            <button
              onClick={() => auth.signOut()}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-md text-sm"
            >
              Log Out
            </button>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="flex border-b mb-6">
          <button
            className={`py-2 px-4 font-medium flex items-center ${activeTab === 'packages' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-gray-600'}`}
            onClick={() => setActiveTab('packages')}
          >
            <FaBoxOpen className="mr-2" /> Packages
          </button>
          <button
            className={`py-2 px-4 font-medium flex items-center ${activeTab === 'images' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-gray-600'}`}
            onClick={() => setActiveTab('images')}
          >
            <FaImage className="mr-2" /> Hero Images
          </button>
          <button
            className={`py-2 px-4 font-medium flex items-center ${activeTab === 'ads' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-gray-600'}`}
            onClick={() => setActiveTab('ads')}
          >
            <FaAd className="mr-2" /> Ad Settings
          </button>
          <button
            className={`py-2 px-4 font-medium flex items-center ${activeTab === 'analytics' ? 'border-b-2 border-orange-500 text-orange-500' : 'text-gray-600'}`}
            onClick={() => setActiveTab('analytics')}
          >
            <FaChartBar className="mr-2" /> Analytics
          </button>
        </div>
        
        {/* Tab Content */}
        <div>
          {/* Packages Tab */}
          {activeTab === 'packages' && (
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">Manage Packages</h2>
              <p className="text-gray-600 mb-6">Configure packages that will be dynamically loaded in the app</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {packages.map((pkg) => (
                  <div key={pkg.id} className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center mb-4">
                      <div className="w-10 h-10 rounded-md mr-3" style={{ backgroundColor: pkg.color }}></div>
                      <div>
                        <h3 className="font-bold">{pkg.name}</h3>
                        <p className="text-sm text-gray-500">{pkg.refreshRate}</p>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Status
                      </label>
                      <div className="flex items-center">
                        <label className="inline-flex items-center">
                          <input
                            type="checkbox"
                            checked={pkg.isEnabled}
                            onChange={(e) => updatePackage(pkg.id, { isEnabled: e.target.checked })}
                            className="form-checkbox h-5 w-5 text-orange-500"
                          />
                          <span className="ml-2 text-gray-700">Enabled</span>
                        </label>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Package Name
                      </label>
                      <input
                        type="text"
                        value={pkg.name}
                        onChange={(e) => updatePackage(pkg.id, { name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Description
                      </label>
                      <input
                        type="text"
                        value={pkg.description}
                        onChange={(e) => updatePackage(pkg.id, { description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Color (HEX)
                      </label>
                      <div className="flex">
                        <input
                          type="color"
                          value={pkg.color}
                          onChange={(e) => updatePackage(pkg.id, { color: e.target.value })}
                          className="h-10 w-10 rounded border mr-2"
                        />
                        <input
                          type="text"
                          value={pkg.color}
                          onChange={(e) => updatePackage(pkg.id, { color: e.target.value })}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                        />
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Refresh Rate
                      </label>
                      <input
                        type="text"
                        value={pkg.refreshRate}
                        onChange={(e) => updatePackage(pkg.id, { refreshRate: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Ad Count
                      </label>
                      <input
                        type="number"
                        value={pkg.adCount}
                        onChange={(e) => updatePackage(pkg.id, { adCount: parseInt(e.target.value) })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    
                    <div className="mb-2">
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        AdMob Ad Unit ID
                      </label>
                      <input
                        type="text"
                        value={pkg.adUnitId}
                        onChange={(e) => updatePackage(pkg.id, { adUnitId: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                        placeholder="e.g. ca-app-pub-3940256099942544/5224354917"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Hero Images Tab */}
          {activeTab === 'images' && (
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">Manage Hero Images</h2>
              <p className="text-gray-600 mb-6">Configure slider images for the app and website</p>
              
              {/* Image upload functionality would go here */}
              <div className="bg-white rounded-lg shadow p-6">
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Add New Image URL
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-l-md"
                      placeholder="Enter image URL"
                    />
                    <button className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-r-md">
                      Add
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                  {heroImages.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Hero slide ${index + 1}`}
                        className="w-full h-40 object-cover rounded-md"
                      />
                      <button className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M18 6L6 18M6 6l12 12"></path>
                        </svg>
                      </button>
                    </div>
                  ))}
                  
                  {heroImages.length === 0 && (
                    <div className="col-span-3 text-center py-8 text-gray-500">
                      No hero images added yet
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {/* Ad Settings Tab */}
          {activeTab === 'ads' && (
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">Manage Ad Settings</h2>
              <p className="text-gray-600 mb-6">Configure AdMob and Unity ad IDs for the app</p>
              
              <div className="bg-white rounded-lg shadow p-6">
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    AdMob App ID
                  </label>
                  <input
                    type="text"
                    value={adSettings.admobAppId}
                    onChange={(e) => updateAdSettings({ admobAppId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="e.g. ca-app-pub-3940256099942544~3347511713"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Unity Game ID
                  </label>
                  <input
                    type="text"
                    value={adSettings.unityGameId}
                    onChange={(e) => updateAdSettings({ unityGameId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="e.g. 4321012"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Banner Ad Unit ID
                  </label>
                  <input
                    type="text"
                    value={adSettings.bannerAdUnitId}
                    onChange={(e) => updateAdSettings({ bannerAdUnitId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="e.g. ca-app-pub-3940256099942544/6300978111"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Interstitial Ad Unit ID
                  </label>
                  <input
                    type="text"
                    value={adSettings.interstitialAdUnitId}
                    onChange={(e) => updateAdSettings({ interstitialAdUnitId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="e.g. ca-app-pub-3940256099942544/1033173712"
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block text-gray-700 text-sm font-bold mb-2">
                    Rewarded Ad Unit ID
                  </label>
                  <input
                    type="text"
                    value={adSettings.rewardedAdUnitId}
                    onChange={(e) => updateAdSettings({ rewardedAdUnitId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    placeholder="e.g. ca-app-pub-3940256099942544/5224354917"
                  />
                </div>
                
                <div className="mt-6">
                  <button
                    onClick={() => updateAdSettings(adSettings)}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 px-4 rounded-md"
                  >
                    Save Ad Settings
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div>
              <h2 className="text-xl font-bold text-gray-800 mb-4">App Analytics</h2>
              <p className="text-gray-600 mb-6">View user engagement and app usage statistics</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="text-4xl font-bold text-orange-500 mb-2">0</div>
                  <div className="text-gray-500">Total Users</div>
                </div>
                
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="text-4xl font-bold text-orange-500 mb-2">0</div>
                  <div className="text-gray-500">Active Users Today</div>
                </div>
                
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="text-4xl font-bold text-orange-500 mb-2">0</div>
                  <div className="text-gray-500">Total Ad Views</div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6 mt-6">
                <h3 className="font-bold text-lg mb-4">Package Performance</h3>
                <div className="space-y-4">
                  {packages.map(pkg => (
                    <div key={pkg.id} className="flex items-center">
                      <div className="w-4 h-4 rounded-full mr-2" style={{ backgroundColor: pkg.color }}></div>
                      <div className="w-32">{pkg.name}</div>
                      <div className="flex-1 h-4 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-orange-500" 
                          style={{ width: `${Math.floor(Math.random() * 100)}%` }}
                        ></div>
                      </div>
                      <div className="ml-3 w-12 text-right">{Math.floor(Math.random() * 100)}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 