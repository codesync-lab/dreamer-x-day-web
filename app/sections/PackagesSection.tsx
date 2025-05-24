'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaCheck, FaTimes, FaInfoCircle, FaAd, FaClock, FaCalendarAlt, FaLock, FaTrophy, FaRandom, FaLockOpen, FaUserAlt } from 'react-icons/fa';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

// Firebase configuration
import { auth,db } from '../firebase/firebase';

type Package = {
  id: string;
  name: string;
  description: string;
  refreshRate: string;
  adCount: number;
  features: {
    title: string;
    included: boolean;
  }[];
  color: string;
  icon: React.ReactNode;
  disabled?: boolean;
  buttonText?: string;
  special?: boolean;
  isEnabled?: boolean;
};

const PackagesSection = () => {
  const [expandedPackage, setExpandedPackage] = useState<string | null>(null);
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch packages from Firebase
    const fetchPackages = async () => {
      try {
        const packagesCollection = collection(db, 'packages');
        const packagesSnapshot = await getDocs(packagesCollection);
        const packagesList: Package[] = [];
        
        packagesSnapshot.forEach((doc) => {
          const data = doc.data();
          packagesList.push({
            id: doc.id,
            name: data.name || 'Package',
            description: data.description || 'Package description',
            refreshRate: data.refreshRate || 'Not specified',
            adCount: data.adCount || 0,
            color: convertFirebaseColorToTailwind(data.color || '#FF5722'),
            isEnabled: data.isEnabled !== false, // Default to true if not specified
            icon: getIconForPackage(doc.id),
            features: getDefaultFeaturesForPackage(doc.id, data.adCount || 0),
            disabled: !data.isEnabled,
            special: doc.id === 'package7', // Special styling for lottery package
          });
        });
        
        // If we got data from Firebase, use it
        if (packagesList.length > 0) {
          setPackages(packagesList);
        } else {
          // Otherwise use default packages
          setPackages(getDefaultPackages());
        }
      } catch (error) {
        console.error("Error fetching packages:", error);
        // Fall back to default packages
        setPackages(getDefaultPackages());
      } finally {
        setLoading(false);
      }
    };
    
    fetchPackages();
  }, []);

  // Helper function to convert hex color to Tailwind color class
  const convertFirebaseColorToTailwind = (color: string): string => {
    const colorMap: {[key: string]: string} = {
      '#FF5722': 'bg-orange-500',
      '#9C27B0': 'bg-purple-500',
      '#3F51B5': 'bg-indigo-500',
      '#4CAF50': 'bg-green-500',
      '#607D8B': 'bg-gray-500',
      '#FF9800': 'bg-amber-500',
      '#E91E63': 'bg-pink-500',
      '#00BCD4': 'bg-cyan-500',
    };
    
    return colorMap[color] || 'bg-blue-500';
  };
  
  // Helper function to get icon based on package ID
  const getIconForPackage = (id: string): React.ReactNode => {
    const iconMap: {[key: string]: React.ReactNode} = {
      'package1': <FaAd />,
      'package2': <FaCalendarAlt />,
      'package3': <FaClock />,
      'package4': <FaCalendarAlt />,
      'package5': <FaLock />,
      'package6': <FaCalendarAlt />,
      'package7': <FaTrophy />,
      'package8': <FaLockOpen />,
    };
    
    return iconMap[id] || <FaAd />;
  };
  
  // Helper function to generate default features
  const getDefaultFeaturesForPackage = (id: string, adCount: number): {title: string, included: boolean}[] => {
    const baseFeatures = [
      { title: `${adCount} ads per refresh`, included: true },
      { title: 'Watch ads to earn points', included: true },
      { title: 'Session saving feature', included: true },
    ];
    
    if (id === 'package7') {
      return [
        { title: 'Admin announces winners monthly', included: true },
        { title: 'Rewards based on points earned', included: true },
        { title: 'Random selection from active users', included: true },
        { title: 'Special prizes and announcements', included: true },
      ];
    }
    
    if (['package2', 'package3', 'package4', 'package6'].includes(id)) {
      baseFeatures.push({ title: 'Subscription option available', included: true });
    }
    
    if (['package3', 'package4', 'package6'].includes(id)) {
      baseFeatures.push({ title: 'Higher point earning potential', included: true });
    }
    
    return baseFeatures;
  };
  
  // Function to get default packages if Firebase data isn't available
  const getDefaultPackages = (): Package[] => {
    return [
      {
        id: 'package1',
        name: 'Basic Package',
        description: 'Perfect for beginners wanting to earn points regularly',
        refreshRate: 'Every 24 hours',
        adCount: 5,
        features: [
          { title: '5 ads refreshed daily', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Session saving feature', included: true },
          { title: 'Track progress automatically', included: true },
          { title: 'Resume from where you left off', included: true },
          { title: 'Points saved for each video watched', included: true },
        ],
        color: 'bg-orange-500',
        icon: <FaAd />,
      },
      {
        id: 'package2',
        name: 'Twice Weekly',
        description: 'Ideal for users who prefer semi-weekly refreshes',
        refreshRate: 'Every Tuesday and Friday',
        adCount: 9,
        features: [
          { title: '9 ads refreshed twice a week', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Subscription option to bypass ads', included: true },
          { title: 'Session saving feature', included: true },
          { title: 'Resume from where you left off', included: true },
        ],
        color: 'bg-purple-500',
        icon: <FaCalendarAlt />,
      },
      {
        id: 'package3',
        name: 'Weekly Premium',
        description: 'Perfect for weekend ad watchers with more content',
        refreshRate: 'Every Sunday',
        adCount: 14,
        features: [
          { title: '14 ads refreshed weekly', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Subscription option available', included: true },
          { title: 'Higher point earning potential', included: true },
        ],
        color: 'bg-indigo-500',
        icon: <FaClock />,
      },
      {
        id: 'package4',
        name: 'Bi-Weekly',
        description: 'Less frequent refreshes with more content per cycle',
        refreshRate: 'Every 15 days',
        adCount: 19,
        features: [
          { title: '19 ads refreshed every 15 days', included: true },
          { title: 'Watch ads to earn points', included: true },
          { title: 'Subscription option available', included: true },
          { title: 'Maximum point earning per refresh', included: true },
        ],
        color: 'bg-green-500',
        icon: <FaCalendarAlt />,
      },
      {
        id: 'package5',
        name: 'Premium Package',
        description: 'Our highest volume ad package (coming soon)',
        refreshRate: 'TBA',
        adCount: 25,
        features: [
          { title: '25 ads per refresh', included: true },
          { title: 'Enhanced rewards', included: true },
          { title: 'Premium features', included: true },
        ],
        color: 'bg-gray-500',
        icon: <FaLock />,
        disabled: true,
        buttonText: 'Coming Soon',
      },
      {
        id: 'package6',
        name: 'Monthly Mega',
        description: 'Our largest active package with maximum monthly content',
        refreshRate: 'Every 4 weeks',
        adCount: 33,
        features: [
          { title: '33 ads refreshed monthly', included: true },
          { title: 'Watch ads to earn maximum points', included: true },
          { title: 'Subscription option available', included: true },
          { title: 'Premium user benefits', included: true },
        ],
        color: 'bg-amber-500',
        icon: <FaCalendarAlt />,
      },
      {
        id: 'package7',
        name: 'Monthly Lottery',
        description: 'Special monthly rewards program for active users',
        refreshRate: '25th of every month',
        adCount: 0,
        features: [
          { title: 'Admin announces winners monthly', included: true },
          { title: 'Rewards based on points earned', included: true },
          { title: 'Random selection from active users', included: true },
          { title: 'Special prizes and announcements', included: true },
        ],
        color: 'bg-pink-500',
        icon: <FaTrophy />,
        special: true,
      },
      {
        id: 'package8',
        name: 'Advanced Package',
        description: 'Exclusive content for users who have completed all 6 stages',
        refreshRate: 'Unlocked after all stages',
        adCount: 4,
        features: [
          { title: '4 exclusive ads', included: true },
          { title: 'Only accessible after completing all 6 stages', included: true },
          { title: 'Premium rewards', included: true },
          { title: 'Special content', included: true },
        ],
        color: 'bg-cyan-500',
        icon: <FaLockOpen />,
      }
    ];
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const togglePackageDetails = (id: string) => {
    if (expandedPackage === id) {
      setExpandedPackage(null);
    } else {
      setExpandedPackage(id);
    }
  };

  if (loading) {
    return (
      <section id="packages" className="section bg-gray-50 py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
              PACKAGES
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">All Available Packages</h2>
            <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
            <p className="text-gray-600 max-w-3xl mx-auto">
              Loading packages...
            </p>
          </div>
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="packages" className="section bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            PACKAGES
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">All Available Packages</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Choose from our variety of packages designed to fit your earning needs and schedule.
            Each package offers different refresh rates and numbers of ads to watch.
          </p>
        </motion.div>
        
        {/* Packages grid */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {packages.map(pkg => (
            <motion.div
              key={pkg.id}
              variants={itemVariants}
              className={`bg-white rounded-xl overflow-hidden shadow-lg border transition-all ${
                pkg.special ? 'ring-2 ring-orange-500 shadow-xl' : ''
              } ${pkg.disabled ? 'opacity-75' : ''}`}
              style={{ display: pkg.disabled ? 'none' : 'block' }}
            >
              {/* Package header */}
              <div className={`p-4 text-white ${pkg.color}`}>
                {pkg.special && (
                  <div className="bg-white/20 inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2">
                    SPECIAL
                  </div>
                )}
                <div className="flex items-center">
                  <div className="mr-3 p-2 bg-white/20 rounded-lg">
                    {pkg.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{pkg.name}</h3>
                    <div className="text-white/80 text-xs">
                      Refresh: {pkg.refreshRate}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Package content */}
              <div className="p-5">
                <div className="mb-4">
                  <div className="flex items-center">
                    {pkg.id !== 'package7' ? (
                      <>
                        <span className="text-2xl font-bold">{pkg.adCount}</span>
                        <span className="text-gray-500 ml-2 text-sm">ads per cycle</span>
                      </>
                    ) : (
                      <span className="text-sm font-medium bg-orange-100 text-orange-800 px-2 py-1 rounded-full">Monthly Winners Announcement</span>
                    )}
                  </div>
                </div>
                
                <p className="text-gray-600 text-sm mb-4">{pkg.description}</p>
                
                <div className="space-y-2 mb-5">
                  {pkg.features.slice(0, expandedPackage === pkg.id ? undefined : 3).map((feature, idx) => (
                    <div key={idx} className="flex items-start text-sm">
                      {feature.included ? (
                        <FaCheck className="text-green-500 mt-1 mr-2 flex-shrink-0" />
                      ) : (
                        <FaTimes className="text-red-500 mt-1 mr-2 flex-shrink-0" />
                      )}
                      <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>
                        {feature.title}
                      </span>
                    </div>
                  ))}
                </div>
                
                {pkg.features.length > 3 && (
                  <button 
                    onClick={() => togglePackageDetails(pkg.id)}
                    className="text-orange-500 hover:text-orange-600 text-sm font-medium flex items-center mb-5"
                  >
                    {expandedPackage === pkg.id ? 'Show less' : 'Show more features'}
                    <FaInfoCircle className="ml-1" />
                  </button>
                )}
                
                <button 
                  className={`w-full py-2 rounded-md text-center font-medium ${
                    pkg.disabled 
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed' 
                      : 'bg-orange-500 hover:bg-orange-600 text-white'
                  }`}
                  disabled={pkg.disabled}
                >
                  {pkg.buttonText || 'Download App to Access'}
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default PackagesSection; 