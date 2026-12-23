'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTrophy, FaTimes, FaSearch, FaChevronRight } from 'react-icons/fa';
import { getAllWinners } from "@/app/firebase/getAllWinners";

type Document = {
  docId: string;
  packageName: string;
  fullName: string;
  description: string;
  imageUrl: string;
  date: Date;
  uid: string;
  points: string;
  rewardStatus?: string;
};

const WinnersSection = () => {
  const [showAllWinners, setShowAllWinners] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [data, setData] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWinnersData = async () => {
      try {
        const result = await getAllWinners();
        setData(result);
      } catch (error) {
        console.error("Error fetching winners data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWinnersData();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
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

  const filteredWinners = data.filter(winner =>
    winner.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    winner.packageName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    winner.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const latestWinners = data.slice(0, 4);

  if (loading) {
    return (
      <section id="winners" className="section bg-gray-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <p>Loading top earners...</p>
        </div>
      </section>
    );
  }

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
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Top Earners</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Celebrating the exceptional talent and achievement of our participants.
          </p>
        </motion.div>

        {data.length > 0 ? (
          <>
            <motion.div
              className="mb-16"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {latestWinners.length > 0 && (
                <motion.div
                  variants={itemVariants}
                  className="bg-white rounded-xl shadow-xl overflow-hidden mb-10"
                >
                  <div className="bg-gradient-to-r from-amber-500 to-amber-600 p-4 flex items-center">
                    <FaTrophy className="text-white text-3xl mr-4" />
                    <h3 className="text-white text-xl font-bold">Featured Top Earner</h3>
                  </div>
                  <div className="p-8 md:flex items-start">
                    <div className="mb-6 md:mb-0 md:mr-8 flex-shrink-0">
                      {latestWinners[0].imageUrl ? (
                        <img
                          src={latestWinners[0].imageUrl}
                          alt={latestWinners[0].fullName}
                          className="w-24 h-24 rounded-full object-cover mx-auto md:mx-0"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-amber-100 flex items-center justify-center mx-auto md:mx-0">
                          <span className="text-amber-600 text-4xl font-bold">
                            {latestWinners[0].fullName.charAt(0)}
                          </span>
                        </div>
                      )}
                    </div>
                    <div>
                      <h4 className="text-2xl font-bold text-gray-800 mb-2">{latestWinners[0].fullName}</h4>
                      <p className="text-blue-600 font-semibold mb-3">{latestWinners[0].packageName}</p>
                      <p className="text-gray-600 mb-4">{latestWinners[0].description}</p>
                      <div className="mt-4 text-gray-500 flex items-center justify-between">
                        <span>{new Date(latestWinners[0].date).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {latestWinners.slice(1, 4).map((winner) => (
                  <motion.div
                    key={winner.docId}
                    variants={itemVariants}
                    className="bg-white p-6 rounded-xl shadow-md flex flex-col h-full"
                  >
                    <div className="flex items-center mb-4">
                      {winner.imageUrl ? (
                        <img
                          src={winner.imageUrl}
                          alt={winner.fullName}
                          className="w-12 h-12 rounded-full object-cover mr-4"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mr-4">
                          <span className="text-gray-600 text-xl font-bold">
                            {winner.fullName.charAt(0)}
                          </span>
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-lg">{winner.fullName}</h4>
                        <p className="text-blue-600 text-sm">{winner.packageName}</p>
                      </div>
                    </div>

                    <div className="flex-1">
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3">{winner.description}</p>
                    </div>

                    <div className="mt-auto pt-4 border-t flex justify-between items-center text-sm text-gray-500">
                      <span>{new Date(winner.date).toLocaleDateString()}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <div className="text-center">
              <button
                className="bg-orange-600 hover:bg-orange-700 text-white font-medium py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center mx-auto"
                onClick={() => setShowAllWinners(true)}
              >
                View All Top Earners <FaChevronRight className="ml-2" />
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-500">No top earners to show yet</p>
          </div>
        )}

        {/* All Winners Modal */}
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
                <div className="p-6 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                  <h3 className="text-2xl font-bold">All Top Earners</h3>
                  <button
                    onClick={() => setShowAllWinners(false)}
                    className="text-gray-500 hover:text-gray-700"
                    aria-label="Close"
                  >
                    <FaTimes size={24} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 h-[calc(90vh-80px)]">
                  <div className="p-6 border-r bg-gray-50 overflow-y-auto">
                    <div className="mb-6">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Search top earners..."
                          className="w-full pl-10 pr-4 py-2 border rounded-lg text-gray-900 bg-white placeholder-gray-400"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <FaSearch className="absolute left-3 top-3 text-gray-400" />
                      </div>
                    </div>
                  </div>

                  <div className="col-span-3 overflow-y-auto p-6">
                    {filteredWinners.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {filteredWinners.map(winner => (
                          <div
                            key={winner.docId}
                            className="bg-white rounded-lg shadow-md overflow-hidden border hover:shadow-lg transition-shadow"
                          >
                            <div className="p-5">
                              <div className="flex items-center mb-3">
                                {winner.imageUrl ? (
                                  <img
                                    src={winner.imageUrl}
                                    alt={winner.fullName}
                                    className="w-12 h-12 rounded-full object-cover mr-4"
                                  />
                                ) : (
                                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mr-4">
                                    <span className="text-gray-600 text-xl font-bold">
                                      {winner.fullName.charAt(0)}
                                    </span>
                                  </div>
                                )}
                                <div>
                                  <h4 className="font-bold text-lg">{winner.fullName}</h4>
                                  <p className="text-blue-600 text-sm">{winner.packageName}</p>
                                </div>
                              </div>

                              <p className="text-gray-600 text-sm mb-4">{winner.description}</p>

                              <div className="mt-3 pt-3 border-t text-sm text-gray-500">
                                <span>{new Date(winner.date).toLocaleDateString()}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-16">
                        <p className="text-gray-500">No top earners match your search.</p>
                        <button
                          className="mt-4 text-orange-600 hover:text-orange-800"
                          onClick={() => setSearchTerm('')}
                        >
                          Clear search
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
