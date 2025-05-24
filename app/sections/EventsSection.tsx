'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaChevronRight } from 'react-icons/fa';

type Event = {
  id: number;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  type: string;
  registrationLink?: string;
  isFeatured?: boolean;
};

const EventsSection = () => {
  // Current date for checking if events are upcoming
  const currentDate = new Date();
  
  // Event data with updated future dates
  const events: Event[] = [
    {
      id: 1,
      title: 'DreamerX Day 2024: Grand Launch',
      date: '2024-08-15',
      time: '10:00 AM - 6:00 PM',
      location: 'Creative Hub Arena',
      description: 'Official launch featuring keynote speakers and interactive sessions.',
      type: 'announcement',
      registrationLink: '#register',
      isFeatured: true
    },
    {
      id: 2,
      title: 'Workshop: Creative Problem Solving',
      date: '2024-08-25',
      time: '2:00 PM - 4:30 PM',
      location: 'Innovation Studio B',
      description: 'Learn powerful techniques for approaching complex challenges from multiple angles.',
      type: 'workshop',
      registrationLink: '#register'
    },
    {
      id: 3,
      title: 'Networking Mixer: Connect & Collaborate',
      date: '2024-09-10',
      time: '6:30 PM - 9:00 PM',
      location: 'Urban Lounge',
      description: 'Meet potential collaborators, mentors, and fellow participants.',
      type: 'networking',
      registrationLink: '#register'
    },
    {
      id: 4,
      title: 'Mini-Challenge: Rapid Prototyping',
      date: '2024-09-18',
      time: '9:00 AM - 12:00 PM',
      location: 'Maker Space, Tech Campus',
      description: 'Develop a prototype solution to a surprise challenge in three hours.',
      type: 'competition',
      registrationLink: '#register'
    }
  ];
  
  // Filter only upcoming events and sort by date (soonest first)
  const upcomingEvents = events.filter(event => new Date(event.date) >= currentDate)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Format date to more readable format
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { 
      month: 'short', 
      day: 'numeric' 
    };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };
  
  // Get day of the week
  const getDayOfWeek = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { weekday: 'short' });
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

  // Featured event (first upcoming event)
  const featuredEvent = upcomingEvents.find(event => event.isFeatured) || upcomingEvents[0];

  return (
    <section id="events" className="section bg-white py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            EVENTS
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Upcoming Events</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Don't miss these DreamerX Day events
          </p>
        </motion.div>
        
        {/* Featured Event */}
        {featuredEvent && (
          <motion.div
            className="bg-orange-50 rounded-lg overflow-hidden shadow-sm mb-8"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
          >
            <div className="p-5">
              <div className="flex items-start gap-4">
                <div className="bg-orange-100 text-orange-800 rounded-lg p-3 text-center min-w-[60px]">
                  <div className="text-sm font-bold">{getDayOfWeek(featuredEvent.date)}</div>
                  <div className="text-xl font-bold">{formatDate(featuredEvent.date).split(' ')[1]}</div>
                  <div className="text-xs">{formatDate(featuredEvent.date).split(' ')[0]}</div>
                </div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">{featuredEvent.title}</h3>
                  <div className="space-y-1 mb-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <FaClock className="mr-2 text-orange-500 flex-shrink-0" />
                      <span>{featuredEvent.time}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FaMapMarkerAlt className="mr-2 text-orange-500 flex-shrink-0" />
                      <span>{featuredEvent.location}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-3">{featuredEvent.description}</p>
                  {featuredEvent.registrationLink && (
                    <a 
                      href={featuredEvent.registrationLink} 
                      className="inline-flex items-center text-sm text-orange-600 hover:text-orange-800 font-medium"
                    >
                      Register Now <FaChevronRight className="ml-1 text-xs" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Other Upcoming Events */}
        <motion.div
          className="space-y-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {upcomingEvents
            .filter(event => event.id !== featuredEvent?.id)
            .map(event => (
              <motion.div
                key={event.id}
                className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm"
                variants={itemVariants}
              >
                <div className="flex items-center gap-3">
                  <div className="bg-gray-100 rounded-lg p-2 text-center min-w-[50px]">
                    <div className="text-xs font-bold">{getDayOfWeek(event.date)}</div>
                    <div className="text-base font-bold">{formatDate(event.date).split(' ')[1]}</div>
                    <div className="text-xs">{formatDate(event.date).split(' ')[0]}</div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-md font-semibold text-gray-800 mb-1">{event.title}</h3>
                    <div className="flex flex-wrap items-center text-xs text-gray-500 mb-1">
                      <div className="flex items-center mr-3">
                        <FaClock className="mr-1 text-gray-400" />
                        <span>{event.time}</span>
                      </div>
                      <div className="flex items-center">
                        <FaMapMarkerAlt className="mr-1 text-gray-400" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    </div>
                    {event.registrationLink && (
                      <a 
                        href={event.registrationLink} 
                        className="text-xs text-orange-600 hover:text-orange-800 font-medium"
                      >
                        Register
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
        </motion.div>
        
        {/* Fallback message if no upcoming events */}
        {upcomingEvents.length === 0 && (
          <div className="bg-gray-50 rounded-lg p-6 text-center">
            <p className="text-gray-600">No upcoming events at the moment.</p>
            <p className="text-sm text-gray-500 mt-2">Check back soon for new event announcements!</p>
          </div>
        )}
        
        {/* Calendar Subscription Link */}
        <div className="text-center mt-6">
          <a 
            href="#calendar-subscription" 
            className="inline-flex items-center text-sm text-orange-600 hover:text-orange-800 font-medium"
          >
            <FaCalendarAlt className="mr-2" />
            Subscribe to our events calendar
          </a>
        </div>
      </div>
    </section>
  );
};

export default EventsSection; 