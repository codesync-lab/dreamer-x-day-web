'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaBullhorn, FaCalendarAlt } from 'react-icons/fa';
import { getAllAnnoucements } from "../firebase/getAnnoucementCollections";
import { Timestamp } from 'firebase/firestore';

type Announcement = {
  id: string;
  title: string;
  content: string;
  date: Date | string;
};

const AnnouncementsSection = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getAllAnnoucements();
        console.log("Raw data from Firebase:", data);

        const mappedData: Announcement[] = data.map((item: any) => ({
          id: item.docId || item.id,
          title: item.title,
          content: item.announcement || item.content,
          date: item.date?.toDate ? item.date.toDate() : item.date,
        }));

        console.log("Mapped data:", mappedData);

        // Sort: Newest first
        mappedData.sort((a, b) => {
          const dateA = a.date instanceof Date ? a.date : new Date(a.date);
          const dateB = b.date instanceof Date ? b.date : new Date(b.date);
          return dateB.getTime() - dateA.getTime();
        });

        setAnnouncements(mappedData);
        setError(null);
      } catch (err) {
        console.error("Error fetching announcements:", err);
        setError('Failed to load announcements. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const displayedAnnouncements = showAll ? announcements : announcements.slice(0, 3);

  const formatDate = (dateValue: Date | string | Timestamp) => {
    let date: Date;

    if (dateValue instanceof Date) {
      date = dateValue;
    } else if (
      typeof dateValue === 'object' &&
      dateValue !== null &&
      typeof (dateValue as Timestamp).toDate === 'function'
    ) {
      // Firebase Timestamp
      date = (dateValue as Timestamp).toDate();
    } else if (typeof dateValue === 'string') {
      date = new Date(dateValue);
    } else {
      return 'Invalid date';
    }

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.3 },
    },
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

        {loading && (
          <div className="text-center py-10">
            <p>Loading announcements...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-10 text-red-500">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && announcements.length === 0 && (
          <div className="text-center py-10">
            <p>No announcements available at this time.</p>
          </div>
        )}

        {!loading && !error && announcements.length > 0 && (
          <>
            <motion.div
              className="space-y-3"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {displayedAnnouncements.map((announcement) => (
                <motion.div
                  key={announcement.id}
                  className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow"
                  variants={itemVariants}
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 p-2 rounded-full bg-orange-100 text-orange-600">
                      <FaBullhorn className="text-sm" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h5 className="text-md font-semibold text-gray-800 capitalize">
                          {announcement.title}
                        </h5>
                        <div className="text-xs text-gray-500 flex items-center whitespace-nowrap ml-2">
                          <FaCalendarAlt className="mr-1 text-[10px]" />
                          <span>{formatDate(announcement.date)}</span>
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-2">
                        {announcement.content}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {announcements.length > 3 && (
              <div className="text-center mt-6">
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="inline-flex items-center px-4 py-2 border border-orange-200 text-orange-600 rounded-lg hover:bg-orange-50 transition-colors text-sm font-medium"
                >
                  {showAll ? 'Show Less' : 'View All Announcements'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default AnnouncementsSection;