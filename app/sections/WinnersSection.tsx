'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTrophy, FaMedal, FaAward, FaTimes, FaSearch, FaFilter, FaChevronRight, FaLightbulb, FaUsers, FaPalette, FaStar, FaQuoteRight, FaUser } from 'react-icons/fa';

// Define types
type Category = {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
};

type Winner = {
  id: number;
  name: string;
  prize: string;
  date: string;
  category: string;
  testimonial?: string;
};

const WinnersSection = () => {
  const [showAllWinners, setShowAllWinners] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Get today's date in format like "November 28, 2023"
  const today = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // Award categories
  const categories: Category[] = [
    {
      id: 'innovation',
      name: 'Innovation Award',
      description: 'Recognizing groundbreaking ideas and approaches',
      icon: <FaLightbulb className="text-yellow-500" />
    },
    {
      id: 'community',
      name: 'Community Impact',
      description: 'Celebrating projects that make a difference',
      icon: <FaUsers className="text-green-500" />
    },
    {
      id: 'creativity',
      name: 'Creative Excellence',
      description: 'Honoring outstanding artistic achievement',
      icon: <FaPalette className="text-purple-500" />
    },
    {
      id: 'rising-star',
      name: 'Rising Star',
      description: 'Acknowledging emerging talent and potential',
      icon: <FaStar className="text-blue-500" />
    },
    {
      id: 'grand-prize',
      name: 'Grand Prize',
      description: 'The highest honor at DreamerX Day',
      icon: <FaTrophy className="text-amber-500" />
    }
  ];

  // List of all winners
  const allWinners: Winner[] = [
    {
      id: 1,
      name: 'Sarah Johnson',
      prize: 'Grand Prize Winner 2023',
      date: today,
      category: 'grand-prize',
      testimonial: 'DreamerX Day gave me the platform to showcase my work to a wider audience. Winning was an incredible validation of years of hard work.'
    },
    {
      id: 2,
      name: 'Michael Chen',
      prize: 'Innovation Award',
      date: today,
      category: 'innovation'
    },
    {
      id: 3,
      name: 'Leila Rodriguez',
      prize: 'Community Impact Award',
      date: today,
      category: 'community',
      testimonial: 'This recognition will help our project reach even more people in need. Thank you for believing in our vision!'
    },
    {
      id: 4,
      name: 'Marcus Williams',
      prize: 'Creative Excellence',
      date: today,
      category: 'creativity'
    },
    {
      id: 5,
      name: 'Aisha Patel',
      prize: 'Rising Star Award',
      date: today,
      category: 'rising-star'
    },
    {
      id: 6,
      name: 'David Thompson',
      prize: 'Innovation Award',
      date: today,
      category: 'innovation'
    },
    {
      id: 7,
      name: 'Rebecca Lee',
      prize: 'Grand Prize Winner 2022',
      date: today,
      category: 'grand-prize'
    },
    {
      id: 8,
      name: 'Carlos Mendez',
      prize: 'Community Impact Award',
      date: today,
      category: 'community'
    },
    {
      id: 9,
      name: 'Jennifer Wu',
      prize: 'Creative Excellence',
      date: today,
      category: 'creativity'
    },
    {
      id: 10,
      name: 'Kwame Osei',
      prize: 'Rising Star Award',
      date: today,
      category: 'rising-star'
    }
  ];

  // Get latest winners (top 4)
  const latestWinners = allWinners.slice(0, 4);

  // Filter winners for the popup based on search and category
  const filteredWinners = allWinners.filter(winner => {
    const matchesSearch = winner.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         winner.prize.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory ? winner.category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.3 }
    },
    exit: {
      opacity: 0,
      scale: 0.9,
      transition: { duration: 0.2 }
    }
  };

  // Helper function to get category icon
  const getCategoryIcon = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.icon : <FaAward className="text-blue-500" />;
  };

  return (
    <section id="winners" className="section bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            RECOGNITION
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Winners</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Celebrating the exceptional talent and achievement of our DreamerX Day participants.
            These innovators and creators represent the best of our community.
          </p>
        </motion.div>
        
        {/* Featured Winners */}
        <motion.div 
          className="mb-16"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {/* Grand Prize Winner */}
          <motion.div
            variants={itemVariants}
            className="bg-white rounded-xl shadow-xl overflow-hidden mb-10"
          >
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-4 flex items-center">
              <FaTrophy className="text-white text-3xl mr-4" />
              <h3 className="text-white text-xl font-bold">Grand Prize Winner</h3>
            </div>
            <div className="p-8 md:flex items-start">
              <div className="mb-6 md:mb-0 md:mr-8 flex-shrink-0">
                <div className="w-24 h-24 rounded-full bg-amber-100 flex items-center justify-center mx-auto md:mx-0">
                  <span className="text-amber-600 text-4xl font-bold">{latestWinners[0].name.charAt(0)}</span>
                </div>
              </div>
              <div>
                <h4 className="text-2xl font-bold text-gray-800 mb-2">{latestWinners[0].name}</h4>
                <p className="text-blue-600 font-semibold mb-3">{latestWinners[0].prize}</p>
                {latestWinners[0].testimonial && (
                  <div className="mt-4 bg-gray-50 p-4 rounded-lg border-l-4 border-amber-500">
                    <div className="flex">
                      <FaQuoteRight className="text-gray-300 text-xl mr-3 flex-shrink-0 mt-1" />
                      <p className="text-gray-600 italic">{latestWinners[0].testimonial}</p>
                    </div>
                  </div>
                )}
                <div className="mt-4 text-gray-500 flex items-center justify-between">
                  <span>{latestWinners[0].date}</span>
                </div>
              </div>
            </div>
          </motion.div>
          
          {/* Other Winners */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestWinners.slice(1, 4).map((winner, index) => (
              <motion.div
                key={winner.id}
                variants={itemVariants}
                className="bg-white p-6 rounded-xl shadow-md flex flex-col h-full"
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" 
                       style={{
                         backgroundColor: index === 0 ? '#E5E7EB' : index === 1 ? '#CD7F32' : '#2563EB',
                         color: index === 0 ? '#4B5563' : '#FFFFFF'
                       }}>
                    {index === 0 ? <FaMedal /> : index === 1 ? <FaMedal /> : <FaAward />}
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      {index === 0 ? 'Silver' : index === 1 ? 'Bronze' : 'Finalist'}
                    </span>
                    <h4 className="font-bold text-lg">{winner.name}</h4>
                  </div>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center mb-3">
                    {getCategoryIcon(winner.category)}
                    <span className="text-blue-600 ml-2 font-medium">{winner.prize}</span>
                  </div>
                  
                  {winner.testimonial && (
                    <p className="text-sm italic text-gray-600 mb-4">"{winner.testimonial.substring(0, 80)}..."</p>
                  )}
                </div>
                
                <div className="mt-auto pt-4 border-t flex justify-between items-center text-sm text-gray-500">
                  <span>{winner.date}</span>
                  {winner.testimonial && (
                    <button 
                      onClick={() => setShowAllWinners(true)}
                      className="text-blue-600 hover:text-blue-800 flex items-center text-xs"
                    >
                      Read Full Story <FaChevronRight className="ml-1 text-xs" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
        
        {/* Call to action */}
        <div className="text-center">
          <button 
            className="bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center mx-auto"
            onClick={() => setShowAllWinners(true)}
          >
            View All Winners <FaChevronRight className="ml-2" />
          </button>
        </div>
        
        {/* All Winners Popup */}
        <AnimatePresence>
          {showAllWinners && (
            <motion.div 
              className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAllWinners(false)}
            >
              <motion.div 
                className="bg-white rounded-xl w-full max-w-6xl max-h-[90vh] overflow-hidden"
                variants={modalVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                onClick={e => e.stopPropagation()}
              >
                {/* Popup header */}
                <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                  <h3 className="text-2xl font-bold">DreamerX Day Winners & Categories</h3>
                  <button 
                    onClick={() => setShowAllWinners(false)}
                    className="text-gray-500 hover:text-gray-700"
                    aria-label="Close"
                  >
                    <FaTimes size={24} />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 h-[calc(90vh-80px)]">
                  {/* Sidebar with filters */}
                  <div className="p-6 border-r bg-gray-50 overflow-y-auto">
                    <div className="mb-6">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search winners..."
                          className="w-full pl-10 pr-4 py-2 border rounded-lg"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <FaSearch className="absolute left-3 top-3 text-gray-400" />
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <h4 className="font-bold text-gray-700 mb-3 flex items-center">
                        <FaFilter className="mr-2" /> Award Categories
                      </h4>
                      <div className="space-y-2">
                        <button
                          className={`w-full text-left px-3 py-2 rounded-lg ${
                            selectedCategory === null ? 'bg-orange-100 text-orange-700' : 'text-gray-700 hover:bg-gray-100'
                          }`}
                          onClick={() => setSelectedCategory(null)}
                        >
                          All Categories
                        </button>
                        {categories.map(category => (
                          <button
                            key={category.id}
                            className={`w-full text-left px-3 py-2 rounded-lg flex items-center ${
                              selectedCategory === category.id ? 'bg-orange-100 text-orange-700' : 'text-gray-700 hover:bg-gray-100'
                            }`}
                            onClick={() => setSelectedCategory(category.id)}
                          >
                            <span className="mr-2">{category.icon}</span>
                            {category.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    {/* Category details */}
                    {selectedCategory && (
                      <div className="p-4 bg-white rounded-lg shadow-sm border">
                        <h5 className="font-bold mb-2 flex items-center">
                          {categories.find(c => c.id === selectedCategory)?.icon}
                          <span className="ml-2">{categories.find(c => c.id === selectedCategory)?.name}</span>
                        </h5>
                        <p className="text-sm text-gray-600">
                          {categories.find(c => c.id === selectedCategory)?.description}
                        </p>
                      </div>
                    )}
                  </div>
                  
                  {/* Winners list */}
                  <div className="col-span-3 overflow-y-auto p-6">
                    {filteredWinners.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredWinners.map(winner => (
                          <div 
                            key={winner.id}
                            className="bg-white rounded-lg shadow-md overflow-hidden border hover:shadow-lg transition-shadow"
                          >
                            <div className="p-5">
                              <div className="flex items-center mb-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                                  winner.category === 'grand-prize' ? 'bg-amber-100 text-amber-600' :
                                  winner.category === 'innovation' ? 'bg-yellow-100 text-yellow-600' :
                                  winner.category === 'community' ? 'bg-green-100 text-green-600' :
                                  winner.category === 'creativity' ? 'bg-purple-100 text-purple-600' :
                                  'bg-blue-100 text-blue-600'
                                }`}>
                                  {getCategoryIcon(winner.category)}
                                </div>
                                <div>
                                  <h4 className="font-bold text-lg">{winner.name}</h4>
                                  <p className="text-blue-600 text-sm">{winner.prize}</p>
                                </div>
                              </div>
                              
                              <div className="flex items-center mb-3">
                                <span className={`text-xs px-2 py-1 rounded-full ${
                                  winner.category === 'grand-prize' ? 'bg-amber-100 text-amber-800' :
                                  winner.category === 'innovation' ? 'bg-yellow-100 text-yellow-800' :
                                  winner.category === 'community' ? 'bg-green-100 text-green-800' :
                                  winner.category === 'creativity' ? 'bg-purple-100 text-purple-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {categories.find(c => c.id === winner.category)?.name || winner.category}
                                </span>
                                <span className="text-xs text-gray-500 ml-3">
                                  {winner.date}
                                </span>
                              </div>
                              
                              {/* Testimonial if available */}
                              {winner.testimonial && (
                                <div className="mt-3 pt-3 border-t">
                                  <div className="flex">
                                    <FaQuoteRight className="text-gray-300 text-lg mr-2 flex-shrink-0 mt-1" />
                                    <p className="text-sm italic text-gray-600">"{winner.testimonial}"</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16">
                        <p className="text-gray-500">No winners match your search criteria.</p>
                        <button 
                          className="mt-4 text-orange-600 hover:text-orange-800"
                          onClick={() => {
                            setSearchTerm('');
                            setSelectedCategory(null);
                          }}
                        >
                          Clear filters
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default WinnersSection; 