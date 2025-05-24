'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaBullhorn, FaCalendarAlt } from 'react-icons/fa';

type Announcement = {
  id: number;
  title: string;
  date: string;
  content: string;
  category: string;
  urgent?: boolean;
};

const AnnouncementsSection = () => {
  const [showAll, setShowAll] = useState(false);
  
  // Sample announcements data
  const announcements: Announcement[] = [
    {
      id: 1,
      title: 'DreamerX Day 2023 Registration Now Open',
      date: '2023-11-01',
      content: 'Early bird pricing is available until December 1st. Secure your spot today.',
      category: 'general',
      urgent: true
    },
    {
      id: 2,
      title: 'New Mentorship Program Announced',
      date: '2023-11-10',
      content: 'Participants will now have access to industry professionals across various fields.',
      category: 'updates'
    },
    {
      id: 3,
      title: 'Congratulations to Our Monthly Lottery Winners',
      date: '2023-11-25',
      content: 'Sarah Johnson, Michael Chen, and Leila Rodriguez have won this month\'s lottery.',
      category: 'winners'
    },
    {
      id: 4,
      title: 'Important Deadline: Early Submission',
      date: '2023-12-01',
      content: 'The early submission deadline is approaching on December 15th.',
      category: 'deadlines',
      urgent: true
    },
    {
      id: 5,
      title: 'Workshop Schedule Updated',
      date: '2023-12-03',
      content: 'Three new sessions on advanced techniques have been added.',
      category: 'updates'
    },
    {
      id: 6,
      title: 'Introducing Our Panel of Judges',
      date: '2023-12-08',
      content: 'Distinguished panel of judges announced featuring industry leaders.',
      category: 'general'
    }
  ];
  
  // Sort announcements by date (newest first) and urgent status
  const sortedAnnouncements = [...announcements].sort((a, b) => {
    // Urgent announcements come first
    if (a.urgent && !b.urgent) return -1;
    if (!a.urgent && b.urgent) return 1;
    
    // Then sort by date (newest first)
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
  
  // Display only 3 announcements unless showing all
  const displayedAnnouncements = showAll 
    ? sortedAnnouncements 
    : sortedAnnouncements.slice(0, 3);
  
  // Format date for display
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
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
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 }
    }
  };

  return (
    <section id="announcements" className="section bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            UPDATES
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Announcements</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Latest updates about DreamerX Day
          </p>
        </motion.div>
        
        {/* Announcements List */}
        <motion.div
          className="space-y-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {displayedAnnouncements.map(announcement => (
            <motion.div
              key={announcement.id}
              className="bg-white rounded-lg p-4 shadow-sm"
              variants={itemVariants}
            >
              <div className="flex items-center gap-3">
                <div className={`flex-shrink-0 p-2 rounded-full ${
                  announcement.urgent ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'
                }`}>
                  <FaBullhorn className="text-sm" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-md font-semibold text-gray-800 truncate">
                      {announcement.title}
                    </h3>
                    <div className="text-xs text-gray-500 flex items-center">
                      <FaCalendarAlt className="mr-1 text-[10px]" />
                      <span>{formatDate(announcement.date)}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm line-clamp-1">{announcement.content}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
        
        {/* Show more/less button */}
        {announcements.length > 3 && (
          <div className="text-center mt-6">
            <button 
              onClick={() => setShowAll(!showAll)}
              className="inline-block text-sm text-orange-600 hover:text-orange-800 font-medium"
            >
              {showAll ? 'Show Less' : 'View All Announcements'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default AnnouncementsSection; 