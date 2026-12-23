'use client';
import { motion } from 'framer-motion';
import { FaHandshake } from 'react-icons/fa';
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

        const formattedData = sponsorsData.map((item: any) => ({
          docId: item.docId || item.id || '',
          title: item.title || 'Unknown',
          category: (item.category || 'sponsor').toLowerCase(),
          imageUrl: item.imageUrl || item.image || '',
        }));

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
        return { colorClass: 'text-info-ink', bgColorClass: 'bg-info-soft' };
      case 'partner':
        return { colorClass: 'text-primary-ink-strong', bgColorClass: 'bg-primary-soft' };
      default:
        return { colorClass: 'text-fg-soft', bgColorClass: 'bg-raised' };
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
      <section id="sponsors" className="section bg-canvas py-20">
        <div className="container mx-auto px-4 text-center">
          <p>Loading sponsors...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="sponsors" className="section bg-canvas py-20">
        <div className="container mx-auto px-4 text-center">
          <p className="text-danger">{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section id="sponsors" className="section bg-canvas py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-primary-soft text-primary-ink px-4 py-1 rounded-full text-sm font-medium mb-4">
            OUR SUPPORTERS
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Sponsors & Partners</h2>
          <div className="w-20 h-1 bg-primary mx-auto mb-6"></div>
          <p className="text-muted max-w-3xl mx-auto">
            DreamerxDay works with sponsors and advertising partners who help fund the rewards our users earn.
          </p>
        </motion.div>
        
        {/* Sponsors Section */}
        {sponsorsList.length > 0 ? (
          <div className="mb-16">
            <h3 className="text-xl font-bold mb-6 text-center text-fg">
              <span className="inline-block px-4 py-1 bg-info-soft text-info-ink rounded-full mb-2">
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
                    className="bg-surface rounded-lg shadow-md overflow-hidden border border-line-soft p-6 text-center"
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
                    <h4 className="font-bold text-fg mb-2">{sponsor.title}</h4>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        ) : (
          <p className="text-center text-subtle mb-16">No sponsors found</p>
        )}
        
        {/* Partners Section */}
        {partnersList.length > 0 ? (
          <div className="mb-8">
            <h3 className="text-xl font-bold mb-6 text-center text-fg">
              <span className="inline-block px-4 py-1 bg-primary-soft text-primary-ink-strong rounded-full mb-2">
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
                    className="bg-surface rounded-lg shadow-sm overflow-hidden border border-line-soft p-4 text-center"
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
                    <h4 className="font-bold text-sm text-fg mb-1">{sponsor.title}</h4>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        ) : (
          <p className="text-center text-subtle mb-8">No partners found</p>
        )}
        
        {/* Become a Sponsor/Partner CTA */}
        <div className="mt-12 bg-primary-softer rounded-xl p-8 max-w-3xl mx-auto text-center">
          <div className="inline-block p-3 rounded-full bg-primary-soft text-primary-ink mb-4">
            <FaHandshake className="text-2xl" />
          </div>
          <h3 className="text-xl font-bold mb-2">Join Our Community</h3>
          <p className="text-muted mb-6">
            Become a sponsor or advertising partner and reach an engaged audience of
            DreamerxDay users across Pakistan.
          </p>
          <a 
            href="#contact"
            className="inline-block bg-primary hover:bg-primary-hover text-on-primary font-medium py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all"
          >
            Get Partnership Information
          </a>
        </div>
      </div>
    </section>
  );
};

export default SponsorsSection;