'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaChevronDown, FaChevronUp, FaQuestionCircle, FaSearch } from 'react-icons/fa';

type FAQ = {
  id: number;
  question: string;
  answer: string;
  category: string;
};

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
  
  // FAQ data
  const faqs: FAQ[] = [
    {
      id: 1,
      question: 'What is DreamerX Day?',
      answer: 'DreamerX Day is an annual event that brings together creators, innovators, and dreamers from around the world. It features workshops, competitions, networking opportunities, and recognition for outstanding achievements in various creative fields.',
      category: 'general'
    },
    {
      id: 2,
      question: 'When and where is DreamerX Day held?',
      answer: 'DreamerX Day is typically held in the spring of each year. The main events take place at our central venue in the Creative Hub Arena, though some workshops and satellite events may be held at different locations or online. Check our Events section for specific dates and locations for this year.',
      category: 'general'
    },
    {
      id: 3,
      question: 'How can I register for DreamerX Day?',
      answer: 'Registration is available through our website. Simply navigate to the Packages section, select the package that best fits your needs, and follow the registration process. Early registration is encouraged as some packages and workshops have limited capacity.',
      category: 'registration'
    },
    {
      id: 4,
      question: 'What\'s included in the different packages?',
      answer: 'Each package offers a different number of ad opportunities that refresh at various intervals. Basic packages include daily refreshed content, while premium packages offer more ads and features. Some packages also include session-saving functionality and the ability to earn points by watching ads or through subscription. Check the Packages section for detailed information on each option.',
      category: 'registration'
    },
    {
      id: 5,
      question: 'Is there an age requirement to participate?',
      answer: 'DreamerX Day welcomes participants of all ages, though some workshops and competitions may have specific age requirements. Participants under 18 will need parental consent to register. We also offer special programs designed specifically for young creators.',
      category: 'participation'
    },
    {
      id: 6,
      question: 'Can I participate remotely?',
      answer: 'Yes! While the in-person experience offers unique networking and collaboration opportunities, we offer remote participation options for many of our events. Some workshops are conducted entirely online, and our competitions accept digital submissions.',
      category: 'participation'
    },
    {
      id: 7,
      question: 'How are winners selected?',
      answer: 'Top earners are recognized based on points earned by completing tasks (watching ads, games, and referrals). Our team reviews activity for fairness, and featured earners may appear on the Hall of Fame. Rewards are credited as points that can be redeemed for PKR once you meet the minimum redemption threshold.',
      category: 'participation'
    },
    {
      id: 8,
      question: 'What happens if I miss a submission deadline?',
      answer: 'While we encourage all participants to respect deadlines, we understand that circumstances may arise. Contact our support team as soon as possible if you anticipate missing a deadline. Late submissions may be accepted at the discretion of the organizers but may not be eligible for all prizes or recognition.',
      category: 'participation'
    },
    {
      id: 9,
      question: 'How do I save my progress when watching ads?',
      answer: 'Our system automatically saves your progress as you watch ads. If you need to take a break or experience a connection issue, you can resume from where you left off when you return. Your earned points are also saved securely in our system.',
      category: 'technical'
    },
    {
      id: 10,
      question: 'What devices and browsers are supported?',
      answer: 'Our platform is optimized for most modern browsers including Chrome, Firefox, Safari, and Edge. We support both desktop and mobile devices. For the best experience, we recommend using the latest version of your preferred browser.',
      category: 'technical'
    },
    {
      id: 11,
      question: 'How do I unlock Package 8 (Advanced Package)?',
      answer: 'Package 8 is an exclusive package that becomes available only after you have completed all 6 stages in the regular progression. Once you\'ve achieved this milestone, the Advanced Package will automatically become available in your dashboard.',
      category: 'registration'
    },
    {
      id: 12,
      question: 'What happens if I encounter technical issues?',
      answer: 'If you experience technical difficulties, first try refreshing your browser or using a different browser. Clear your cache and cookies if problems persist. Our support team is available via the Help Center for issues that cannot be resolved through these basic troubleshooting steps.',
      category: 'technical'
    },
    {
      id: 13,
      question: 'How will I be notified about my rewards?',
      answer: 'Announcements on the app will be notified only through mobile application or website login. User can go through winners category in app or website for rechecking.',
      category: 'rewards'
    },
    {
      id: 14,
      question: 'What is required for claiming rewards?',
      answer: 'Incase of any issue or claiming rewards, users are required to share National identity card (NIC) and registered number (same as given for app) for verification.',
      category: 'rewards'
    },
    {
      id: 15,
      question: 'How can I protect myself from potential scams?',
      answer: 'Dreamerxday never calls nor text its users for rewards, but they will only be notified through our platforms i.e (app/website). We never ask our users to pay any type of amount to claim their reward and we will not be responsible for any scam by texts or calls.',
      category: 'rewards'
    },
    {
      id: 16,
      question: 'Are there any taxes or charges on claiming rewards?',
      answer: 'As we are here to bring equal opportunities for everyone, we are not asking for any type of hidden charges/tax etc. All type of taxes and charges are payed by dreamerxday so that our user feel hassle free after he/she claim their rewards and enjoy the gift 🎁 without paying any amount.',
      category: 'rewards'
    }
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
            Find answers to common questions about DreamerX Day, registration, participation, and more.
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