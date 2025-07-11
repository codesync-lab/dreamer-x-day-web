'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaClock, FaMapMarkerAlt, FaChevronRight } from 'react-icons/fa';
import { getAllUpcommingEvents } from '../firebase/getAllUpcommingEvents';

type Event = {
  docId: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  type: string;
  registrationLink?: string;
  isFeatured?: boolean;
};
import COLORS from '../helpers/constants';
const EventsSection = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const eventsData = await getAllUpcommingEvents();
        setEvents(eventsData);
      } catch (err) {
        console.error('Error loading events:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Format date to "MMM DD, YYYY" format (e.g., "May 31, 2025")
  const formatFullDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Format date to "MMM DD" format (e.g., "May 31")
  const formatShortDate = (dateString: string) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  // Get day of week (e.g., "Fri")
  const getDayOfWeek = (dateString: string) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';

    return date.toLocaleDateString('en-US', {
      weekday: 'short'
    });
  };

  // Format time to "HH:MM AM/PM" (e.g., "7:00 PM")
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Time';

    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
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

  if (loading) {
    return (
      <section id="events" className="section bg-white py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            EVENTS
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Upcoming Events</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p>Loading events...</p>
        </div>
      </section>
    );
  }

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
          <h2 className="text-3xl md:text-4xl font-bold mb-4">All Events</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Browse all our upcoming events
          </p>
        </motion.div>

        {/* All Events */}
        <motion.div
          className="space-y-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {events.map(event => (
            <motion.div
              key={event.docId}
              className="bg-white border border-gray-100 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
              variants={itemVariants}
            >
              <div className="flex items-center gap-3">
                <div className="bg-gray-100 rounded-lg p-2 text-center min-w-[50px]">
                  <div className="text-xs font-bold">{getDayOfWeek(event.date)}</div>
                  <div className="text-base font-bold">
                    {formatShortDate(event.date).split(' ')[1]}
                  </div>
                  <div className="text-xs">
                    {formatShortDate(event.date).split(' ')[0]}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-md font-semibold text-gray-800 mb-1">{event.title}</h3>
                  <div className="flex flex-wrap items-center text-xs text-gray-500 mb-1">
                    <div className="flex items-center mr-3">
                      <FaClock className="mr-1" style={{ color: COLORS.deepOrange }} />
                      <span>{formatTime(event.date)}</span>
                    </div>
                    <div className="flex items-center">
                      <FaMapMarkerAlt  className="mr-1 text-red-700"   />
                      <span className="truncate">{event.location}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{event.description}</p>
                  {event.registrationLink && (
                    <a 
                      href={event.registrationLink} 
                      className="inline-flex items-center text-xs text-orange-600 hover:text-orange-800 font-medium"
                    >
                      Register <FaChevronRight className="ml-1 text-xs" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* No events message */}
        {events.length === 0 && !loading && (
          <div className="bg-gray-50 rounded-lg p-6 text-center">
            <p className="text-gray-600">No events available at the moment.</p>
            <p className="text-sm text-gray-500 mt-2">Check back later for upcoming events!</p>
          </div>
        )}

        {/* Calendar link */}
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