'use client';
import { motion } from 'framer-motion';
import { FaHandshake, FaExternalLinkAlt } from 'react-icons/fa';
import { useEffect, useState } from 'react';
import { getAllSponPart } from '../firebase/getAllSponPart';

type Sponsor = {
  docId: string;
  title: string;
  category: string;
  imageUrl: string;
};

const SponsorsSection = () => {
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSponsors = async () => {
      try {
        const sponsorsData = await getAllSponPart();
        console.log('Raw data from Firestore:', sponsorsData);

        const formattedData = sponsorsData.map((item: any) => ({
          docId: item.docId || item.id || '',
          title: item.title || 'Unknown',
          category: (item.category || 'sponsor').toLowerCase(),
          imageUrl: item.imageUrl || item.image || '',
        }));

        console.log('Formatted data:', formattedData);
        setSponsors(formattedData);
      } catch (err) {
        console.error('Error fetching sponsors:', err);
        setError('Failed to load sponsors. Please try again later.');
        setSponsors([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSponsors();
  }, []);

  const getColorClasses = (category: string) => {
    const normalizedCategory = category.toLowerCase();
    switch (normalizedCategory) {
      case 'sponsor':
        return { colorClass: 'text-blue-700', bgColorClass: 'bg-blue-100' };
      case 'partner':
        return { colorClass: 'text-orange-700', bgColorClass: 'bg-orange-100' };
      default:
        return { colorClass: 'text-gray-700', bgColorClass: 'bg-gray-100' };
    }
  };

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

  // Filter sponsors and partners (case insensitive)
  const sponsorsList = sponsors.filter(s => 
    s.category && s.category.toLowerCase().includes('spons')
  );
  const partnersList = sponsors.filter(s => 
    s.category && s.category.toLowerCase().includes('partner')
  );

  if (loading) {
    return (
      <section id="sponsors" className="section bg-gray-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <p>Loading sponsors...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="sponsors" className="section bg-gray-50 py-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-red-500">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section id="sponsors" className="section bg-gray-50 py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            OUR SUPPORTERS
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Sponsors & Partners</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            DreamerX Day is made possible through the generous support of our sponsors and partners.
            These organizations share our commitment to fostering creativity and innovation.
          </p>
        </motion.div>
        
        {/* Sponsors Section */}
        {sponsorsList.length > 0 ? (
          <div className="mb-16">
            <h3 className="text-xl font-bold mb-6 text-center text-gray-800">
              <span className="inline-block px-4 py-1 bg-blue-100 text-blue-800 rounded-full mb-2">
                Sponsors
              </span>
            </h3>
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 max-w-6xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {sponsorsList.map(sponsor => {
                const { colorClass, bgColorClass } = getColorClasses(sponsor.category);
                return (
                  <motion.div
                    key={sponsor.docId}
                    className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100 p-6 text-center"
                    variants={itemVariants}
                  >
                    {sponsor.imageUrl ? (
                      <img 
                        src={sponsor.imageUrl} 
                        alt={sponsor.title}
                        className="w-24 h-24 object-contain mx-auto mb-4"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold ${bgColorClass} ${colorClass} mx-auto mb-4`}>
                        {sponsor.title?.charAt(0) || 'S'}
                      </div>
                    )}
                    <h4 className="font-bold text-gray-800 mb-2">{sponsor.title}</h4>
                    <a 
                      href="#" 
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium text-sm"
                    >
                      Learn More <FaExternalLinkAlt className="ml-1 text-xs" />
                    </a>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        ) : (
          <p className="text-center text-gray-500 mb-16">No sponsors found</p>
        )}
        
        {/* Partners Section */}
        {partnersList.length > 0 ? (
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-6 text-center text-gray-800">
              <span className="inline-block px-4 py-1 bg-orange-100 text-orange-800 rounded-full mb-2">
                Partners
              </span>
            </h3>
            <motion.div 
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 max-w-6xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {partnersList.map(sponsor => {
                const { colorClass, bgColorClass } = getColorClasses(sponsor.category);
                return (
                  <motion.div
                    key={sponsor.docId}
                    className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100 p-4 text-center"
                    variants={itemVariants}
                  >
                    {sponsor.imageUrl ? (
                      <img 
                        src={sponsor.imageUrl} 
                        alt={sponsor.title}
                        className="w-16 h-16 object-contain mx-auto mb-3"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${bgColorClass} ${colorClass} mx-auto mb-3`}>
                        {sponsor.title?.charAt(0) || 'P'}
                      </div>
                    )}
                    <h4 className="font-bold text-sm text-gray-800 mb-1">{sponsor.title}</h4>
                    <a 
                      href="#" 
                      className="inline-flex items-center text-orange-600 hover:text-orange-800 font-medium text-xs"
                    >
                      Details
                    </a>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        ) : (
          <p className="text-center text-gray-500 mb-8">No partners found</p>
        )}
        
        {/* Become a Sponsor/Partner CTA */}
        <div className="mt-12 bg-orange-50 rounded-xl p-8 max-w-3xl mx-auto text-center">
          <div className="inline-block p-3 rounded-full bg-orange-100 text-orange-600 mb-4">
            <FaHandshake className="text-2xl" />
          </div>
          <h3 className="text-xl font-bold mb-2">Join Our Community</h3>
          <p className="text-gray-600 mb-6">
            Become a sponsor or partner and connect with a diverse audience of creators, 
            innovators, and problem-solvers. Support DreamerX Day and be part of our mission.
          </p>
          <a 
            href="#contact"
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all"
          >
            Get Partnership Information
          </a>
        </div>
      </div>
    </section>
  );
};

export default SponsorsSection;