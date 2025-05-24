'use client';
import { motion } from 'framer-motion';
import { FaHandshake, FaExternalLinkAlt } from 'react-icons/fa';

type Sponsor = {
  id: number;
  name: string;
  tier: 'platinum' | 'gold' | 'silver' | 'partner';
  description: string;
  colorClass: string;
  bgColorClass: string;
  logoLetter: string;
};

const SponsorsSection = () => {
  // Sponsors data
  const sponsors: Sponsor[] = [
    {
      id: 1,
      name: 'TechVision Innovations',
      tier: 'platinum',
      description: 'Leading technology company specializing in creative software solutions. Providing cutting-edge tools for digital creators worldwide.',
      colorClass: 'text-purple-700',
      bgColorClass: 'bg-purple-100',
      logoLetter: 'T'
    },
    {
      id: 2,
      name: 'CreativeWorks Studio',
      tier: 'platinum',
      description: 'A worldwide leader in creative arts and design. Supporting creators through education, resources, and opportunities.',
      colorClass: 'text-blue-700',
      bgColorClass: 'bg-blue-100',
      logoLetter: 'C'
    },
    {
      id: 3,
      name: 'Global Innovation Partners',
      tier: 'gold',
      description: 'Investment firm dedicated to fostering innovation. Connecting entrepreneurs with resources to bring their ideas to life.',
      colorClass: 'text-amber-700',
      bgColorClass: 'bg-amber-100',
      logoLetter: 'G'
    },
    {
      id: 4,
      name: 'FutureLabs Research',
      tier: 'gold',
      description: 'Research and development company focused on emerging technologies. Supporting the next generation of inventors and problem-solvers.',
      colorClass: 'text-green-700',
      bgColorClass: 'bg-green-100',
      logoLetter: 'F'
    },
    {
      id: 5,
      name: 'Digital Media Academy',
      tier: 'silver',
      description: 'Educational institution specializing in digital arts and media. Offering scholarships and mentorship to promising creators.',
      colorClass: 'text-cyan-700',
      bgColorClass: 'bg-cyan-100',
      logoLetter: 'D'
    },
    {
      id: 6,
      name: 'NextGen Technologies',
      tier: 'silver',
      description: 'Tech company focused on user experience and interface design. Providing tools and resources for better digital interactions.',
      colorClass: 'text-indigo-700',
      bgColorClass: 'bg-indigo-100',
      logoLetter: 'N'
    },
    {
      id: 7,
      name: 'Creative Community Network',
      tier: 'partner',
      description: 'Global network connecting creative professionals. Facilitating collaboration and knowledge-sharing across disciplines.',
      colorClass: 'text-rose-700',
      bgColorClass: 'bg-rose-100',
      logoLetter: 'C'
    },
    {
      id: 8,
      name: 'Urban Arts Initiative',
      tier: 'partner',
      description: 'Non-profit organization supporting urban artists. Creating opportunities for expression and development in urban communities.',
      colorClass: 'text-orange-700',
      bgColorClass: 'bg-orange-100',
      logoLetter: 'U'
    }
  ];
  
  // Group sponsors by tier
  const tierLabels = {
    platinum: 'Platinum Sponsors',
    gold: 'Gold Sponsors',
    silver: 'Silver Sponsors',
    partner: 'Community Partners'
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
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 }
    }
  };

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
            OUR PARTNERS
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Sponsors & Partners</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            DreamerX Day is made possible through the generous support of our sponsors and partners.
            These organizations share our commitment to fostering creativity and innovation.
          </p>
        </motion.div>
        
        {/* Platinum Sponsors */}
        {sponsors.filter(s => s.tier === 'platinum').length > 0 && (
          <div className="mb-16">
            <h3 className="text-xl font-bold mb-6 text-center text-gray-800">
              <span className="inline-block px-4 py-1 bg-orange-100 text-orange-800 rounded-full mb-2">
                Platinum
              </span><br />
              Presenting Sponsors
            </h3>
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {sponsors
                .filter(sponsor => sponsor.tier === 'platinum')
                .map(sponsor => (
                  <motion.div
                    key={sponsor.id}
                    className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100"
                    variants={itemVariants}
                  >
                    <div className="p-6 flex flex-col md:flex-row items-center text-center md:text-left">
                      <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold ${sponsor.bgColorClass} ${sponsor.colorClass} mb-4 md:mb-0 md:mr-6 flex-shrink-0`}>
                        {sponsor.logoLetter}
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-gray-800 mb-2">{sponsor.name}</h4>
                        <p className="text-gray-600 mb-3">{sponsor.description}</p>
                        <a href="#" className="inline-flex items-center text-orange-600 hover:text-orange-800 font-medium text-sm">
                          Visit Website <FaExternalLinkAlt className="ml-1 text-xs" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </motion.div>
          </div>
        )}
        
        {/* Gold Sponsors */}
        {sponsors.filter(s => s.tier === 'gold').length > 0 && (
          <div className="mb-16">
            <h3 className="text-xl font-bold mb-6 text-center text-gray-800">
              <span className="inline-block px-4 py-1 bg-amber-100 text-amber-800 rounded-full mb-2">
                Gold
              </span><br />
              Major Sponsors
            </h3>
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {sponsors
                .filter(sponsor => sponsor.tier === 'gold')
                .map(sponsor => (
                  <motion.div
                    key={sponsor.id}
                    className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100"
                    variants={itemVariants}
                  >
                    <div className="p-5 flex items-center">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${sponsor.bgColorClass} ${sponsor.colorClass} mr-4 flex-shrink-0`}>
                        {sponsor.logoLetter}
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-gray-800 mb-1">{sponsor.name}</h4>
                        <p className="text-gray-600 text-sm mb-2">{sponsor.description}</p>
                        <a href="#" className="inline-flex items-center text-orange-600 hover:text-orange-800 font-medium text-xs">
                          Visit Website <FaExternalLinkAlt className="ml-1 text-xs" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
            </motion.div>
          </div>
        )}
        
        {/* Silver Sponsors */}
        {sponsors.filter(s => s.tier === 'silver').length > 0 && (
          <div className="mb-16">
            <h3 className="text-lg font-bold mb-6 text-center text-gray-800">
              <span className="inline-block px-4 py-1 bg-orange-100/50 text-orange-700 rounded-full mb-2">
                Silver
              </span><br />
              Supporting Sponsors
            </h3>
            <motion.div 
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 max-w-5xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {sponsors
                .filter(sponsor => sponsor.tier === 'silver')
                .map(sponsor => (
                  <motion.div
                    key={sponsor.id}
                    className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100 p-4 text-center"
                    variants={itemVariants}
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${sponsor.bgColorClass} ${sponsor.colorClass} mx-auto mb-3`}>
                      {sponsor.logoLetter}
                    </div>
                    <h4 className="font-bold text-gray-800 mb-1">{sponsor.name}</h4>
                    <p className="text-gray-600 text-xs mb-2 line-clamp-2">{sponsor.description}</p>
                    <a href="#" className="inline-flex items-center text-orange-600 hover:text-orange-800 font-medium text-xs">
                      Learn More
                    </a>
                  </motion.div>
                ))}
            </motion.div>
          </div>
        )}
        
        {/* Partners */}
        {sponsors.filter(s => s.tier === 'partner').length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-bold mb-6 text-center text-gray-800">
              <span className="inline-block px-4 py-1 bg-orange-100 text-orange-800 rounded-full mb-2">
                Partners
              </span><br />
              Community Partners
            </h3>
            <motion.div 
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-w-5xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {sponsors
                .filter(sponsor => sponsor.tier === 'partner')
                .map(sponsor => (
                  <motion.div
                    key={sponsor.id}
                    className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-100 p-4 text-center"
                    variants={itemVariants}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${sponsor.bgColorClass} ${sponsor.colorClass} mx-auto mb-2`}>
                      {sponsor.logoLetter}
                    </div>
                    <h4 className="font-bold text-sm text-gray-800 mb-1">{sponsor.name}</h4>
                    <a href="#" className="inline-flex items-center text-orange-600 hover:text-orange-800 font-medium text-xs">
                      Details
                    </a>
                  </motion.div>
                ))}
            </motion.div>
          </div>
        )}
        
        {/* Become a Sponsor CTA */}
        <div className="mt-12 bg-orange-50 rounded-xl p-8 max-w-3xl mx-auto text-center">
          <div className="inline-block p-3 rounded-full bg-orange-100 text-orange-600 mb-4">
            <FaHandshake className="text-2xl" />
          </div>
          <h3 className="text-xl font-bold mb-2">Become a Sponsor</h3>
          <p className="text-gray-600 mb-6">
            Join our community of forward-thinking organizations supporting creativity and innovation. 
            Partner with DreamerX Day and connect with a diverse audience of creators, innovators, and problem-solvers.
          </p>
          <a 
            href="#sponsor-info"
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all"
          >
            Request Sponsorship Information
          </a>
        </div>
      </div>
    </section>
  );
};

export default SponsorsSection; 