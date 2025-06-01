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

const EventsSection = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const eventsData = await getAllUpcommingEvents();
        // You might want to add isFeatured flag based on some condition
        const processedEvents = eventsData.map(event => ({
          ...event,
          isFeatured: false // Or add your logic to determine featured events
        }));
        setEvents(processedEvents);
      } catch (err) {
        setError('Failed to load events');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Get current date and zero out time to avoid filtering issues
  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  // Filter upcoming events based on current date
  const upcomingEvents = events
    .filter(event => new Date(event.date) >= currentDate)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  const getDayOfWeek = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { weekday: 'short' });
  };

  // New time formatting function
const formatTime = (timeString: string) => {
  // Handle ISO 8601 format (e.g., "T19:00:00.000Z")
  if (/^T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(timeString)) {
    const timePart = timeString.substring(1, 9); // Extract "19:00:00"
    const [hours, minutes] = timePart.split(':');
    const hourNum = parseInt(hours, 10);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum % 12 || 12; // Convert 0 to 12
    return `${displayHour}:${minutes} ${ampm}`;
  }

  // Handle full ISO date strings (e.g., "2023-05-31T19:00:00.000Z")
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(timeString)) {
    const timePart = timeString.split('T')[1].split('.')[0]; // Extract "19:00:00"
    const [hours, minutes] = timePart.split(':');
    const hourNum = parseInt(hours, 10);
    const ampm = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  }

  // If time is already in 12-hour format with AM/PM, return as is
  if (/^\d{1,2}:\d{2}\s*(AM|PM)?$/i.test(timeString)) {
    return timeString.toUpperCase();
  }

  // Try to parse as simple 24-hour time (HH:MM)
  const simpleTimeMatch = timeString.match(/^(\d{1,2}):(\d{2})$/);
  if (simpleTimeMatch) {
    const hours = parseInt(simpleTimeMatch[1], 10);
    const minutes = simpleTimeMatch[2];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  }

  // Fallback to original if parsing fails
  return timeString;
};

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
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

  const featuredEvent = upcomingEvents.find(event => event.isFeatured) || upcomingEvents[0];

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

  if (error) {
    return (
      <section id="events" className="section bg-white py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            EVENTS
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Upcoming Events</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-red-500">{error}</p>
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
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Upcoming Events</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Don't miss these exciting events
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
                      <span> {formatTime(featuredEvent.time)} {formatDate(featuredEvent.date)}</span>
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

        {/* Other Events */}
        <motion.div
          className="space-y-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {upcomingEvents
            .filter(event => featuredEvent ? event.docId !== featuredEvent.docId : true)
            .map(event => (
              <motion.div
                key={event.docId}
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
                        <span>{formatTime(event.time)} • {formatDate(event.date)}</span>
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

        {/* No events message */}
        {upcomingEvents.length === 0 && !loading && (
          <div className="bg-gray-50 rounded-lg p-6 text-center mt-6">
            <p className="text-gray-600">No upcoming events at the moment.</p>
            <p className="text-sm text-gray-500 mt-2">Check back soon for new event announcements!</p>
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