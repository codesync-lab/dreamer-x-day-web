'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaChevronDown, FaChevronUp, FaQuestionCircle, FaSearch } from 'react-icons/fa';
import { faqs, type FAQ } from '../helpers/faqs';


const FAQSection = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // FAQ categories
  const categories = [
    { id: 'all', name: 'All Questions' },
    { id: 'general', name: 'General Information' },
    { id: 'registration', name: 'Registration & Packages' },
    { id: 'participation', name: 'Participation' },
    { id: 'technical', name: 'Technical' },
    { id: 'rewards', name: 'Rewards & Claims' }
  ];
  
  
  // Filter FAQs by category and search query
  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = activeCategory ? faq.category === activeCategory : true;
    const matchesSearch = searchQuery 
      ? faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
    return matchesCategory && matchesSearch;
  });
  
  // Group FAQs by category for display
  const faqsByCategory = filteredFaqs.reduce((acc, faq) => {
    if (!acc[faq.category]) {
      acc[faq.category] = [];
    }
    acc[faq.category].push(faq);
    return acc;
  }, {} as Record<string, FAQ[]>);
  
  const toggleFaq = (id: number) => {
    if (expandedFaq === id) {
      setExpandedFaq(null);
    } else {
      setExpandedFaq(id);
    }
  };
  
  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 }
    }
  };

  return (
    <section id="faq" className="section bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            HELP CENTER
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Frequently Asked Questions</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Find answers to common questions about DreamerxDay, signing up, earning points, and redeeming rewards.
            If you don't see your question here, feel free to contact our support team.
          </p>
        </motion.div>
        
        {/* Search and Category Filters */}
        <div className="mb-10">
          <div className="max-w-xl mx-auto mb-6">
            <div className="relative">
              <input
                type="text"
                placeholder="Search questions..."
                className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map(category => (
              <button
                key={category.id}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                  activeCategory === category.id || (category.id === 'all' && !activeCategory)
                    ? 'bg-orange-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
                onClick={() => setActiveCategory(category.id === 'all' ? null : category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
        
        {/* FAQ Accordion */}
        {filteredFaqs.length > 0 ? (
          <div className="max-w-3xl mx-auto">
            {!activeCategory && !searchQuery ? (
              // Grouped by category when no filter is active
              Object.entries(faqsByCategory).map(([category, faqs]) => (
                <div key={category} className="mb-8">
                  <h3 className="text-xl font-bold mb-4 text-gray-800 capitalize">
                    {categories.find(c => c.id === category)?.name || category}
                  </h3>
                  <motion.div
                    className="space-y-4"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                  >
                    {faqs.map(faq => (
                      <motion.div
                        key={faq.id}
                        className="bg-white rounded-lg shadow-md overflow-hidden"
                        variants={itemVariants}
                      >
                        <button
                          className="w-full text-left p-5 flex justify-between items-center focus:outline-none"
                          onClick={() => toggleFaq(faq.id)}
                        >
                          <div className="flex items-center">
                            <FaQuestionCircle className="text-orange-500 mr-3 flex-shrink-0" />
                            <span className="font-medium text-gray-800">{faq.question}</span>
                          </div>
                          <span>
                            {expandedFaq === faq.id ? (
                              <FaChevronUp className="text-gray-500" />
                            ) : (
                              <FaChevronDown className="text-gray-500" />
                            )}
                          </span>
                        </button>
                        {expandedFaq === faq.id && (
                          <div className="px-5 pb-5 text-gray-600 border-t border-gray-100">
                            <p>{faq.answer}</p>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              ))
            ) : (
              // Flat list when filtering
              <motion.div
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                {filteredFaqs.map(faq => (
                  <motion.div
                    key={faq.id}
                    className="bg-white rounded-lg shadow-md overflow-hidden"
                    variants={itemVariants}
                  >
                    <button
                      className="w-full text-left p-5 flex justify-between items-center focus:outline-none"
                      onClick={() => toggleFaq(faq.id)}
                    >
                      <div className="flex items-center">
                        <FaQuestionCircle className="text-orange-500 mr-3 flex-shrink-0" />
                        <span className="font-medium text-gray-800">{faq.question}</span>
                      </div>
                      <span>
                        {expandedFaq === faq.id ? (
                          <FaChevronUp className="text-gray-500" />
                        ) : (
                          <FaChevronDown className="text-gray-500" />
                        )}
                      </span>
                    </button>
                    {expandedFaq === faq.id && (
                      <div className="px-5 pb-5 text-gray-600 border-t border-gray-100">
                        <p>{faq.answer}</p>
                        <div className="mt-3 text-xs text-gray-500">
                          Category: {categories.find(c => c.id === faq.category)?.name || faq.category}
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">No questions found matching your search criteria.</p>
            <button
              className="text-orange-600 hover:text-orange-800 font-medium"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory(null);
              }}
            >
              Clear filters
            </button>
          </div>
        )}
        
        {/* Contact Support */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 mb-4">Can't find what you're looking for?</p>
          <a 
            href="#contact"
            className="inline-block bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all"
          >
            Contact Support
          </a>
        </div>
      </div>
    </section>
  );
};

export default FAQSection; 