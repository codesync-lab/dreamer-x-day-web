'use client';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaUsers, FaLightbulb, FaTrophy, FaMedal, FaArrowRight } from 'react-icons/fa';

const AboutSection = () => {
  return (
    <section id="about" className="section bg-gray-50 py-20 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-orange-100 rounded-bl-full opacity-40"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-gray-800 rounded-tr-full opacity-10"></div>
      <div className="absolute top-1/3 left-0 w-4 h-20 bg-orange-500 opacity-20"></div>
      <div className="absolute bottom-1/4 right-0 w-4 h-20 bg-orange-500 opacity-20"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          className="mb-16 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col items-center mb-6">
            <span className="inline-block px-4 py-1 bg-orange-100 text-orange-600 rounded-full text-sm font-semibold mb-4">ABOUT US</span>
            <h2 className="text-3xl md:text-4xl font-bold">About DreamerX</h2>
            <div className="w-20 h-1 bg-orange-500 mt-4"></div>
          </div>
          <p className="text-gray-600 max-w-3xl mx-auto mt-6">
            A platform that rewards your attention and time with amazing prizes and opportunities.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="flex justify-center"
          >
            <div className="relative rounded-xl overflow-hidden shadow-xl h-[400px] md:h-[500px] w-full max-w-md">
              {/* Orange border accent */}
              <div className="absolute -top-4 -left-4 w-24 h-24 border-2 border-orange-500 opacity-40 z-0"></div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 border-2 border-orange-500 opacity-40 z-0"></div>
              
              {/* Image container with shade */}
              <div className="relative h-full w-full bg-gradient-to-br from-black/5 to-orange-500/5 p-4 rounded-xl">
                <Image 
                  src="/images/aboutimage.jpeg" 
                  alt="Ready to start earning with DreamerX" 
                  fill
                  className="object-cover rounded-lg" 
                  priority
                />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <div className="relative">
              <h3 className="text-2xl font-bold mb-6 border-l-4 border-orange-500 pl-4">Our Story</h3>
              
              <p className="text-gray-700 mb-6 leading-relaxed">
                DreamerX started with a simple idea: reward people for their attention. In a world where attention is a valuable currency, we believe users should be compensated for the time they spend watching advertisements.
              </p>
              <p className="text-gray-700 mb-8 leading-relaxed">
                Today, we've grown into a thriving platform with thousands of users who earn points, win prizes, and participate in exciting competitions every day. Our mission is to create a win-win ecosystem for both users and advertisers.
              </p>

              {/* Mission Statement */}
              <div className="bg-white p-6 rounded-xl shadow-md mb-8 border-l-4 border-orange-500">
                <h4 className="text-xl font-bold mb-3 flex items-center">
                  <FaLightbulb className="text-orange-500 mr-2" /> 
                  Our Mission
                </h4>
                <p className="text-gray-700 italic border-l-2 border-orange-200 pl-4">
                  "To empower users by rewarding their time and attention, while helping brands connect with engaged audiences in a mutually beneficial relationship."
                </p>
              </div>

              {/* Key Facts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: <FaTrophy className="text-orange-500 text-xl mr-3" />,
                    title: "Rewards Program",
                    description: "Earn points by watching ads and redeem them for exciting prizes and gift cards."
                  },
                  {
                    icon: <FaUsers className="text-orange-500 text-xl mr-3" />,
                    title: "Growing Community",
                    description: "Join thousands of satisfied users who are already earning rewards daily."
                  },
                  {
                    icon: <FaCalendarAlt className="text-orange-500 text-xl mr-3" />,
                    title: "Weekly Contests",
                    description: "Participate in our weekly competitions for chances to win premium prizes."
                  },
                  {
                    icon: <FaMedal className="text-orange-500 text-xl mr-3" />,
                    title: "VIP Packages",
                    description: "Unlock exclusive rewards and benefits with our premium membership packages."
                  }
                ].map((item, index) => (
                  <div key={index} className="bg-white p-5 rounded-lg shadow-md hover:shadow-lg transition-all border-b-2 border-transparent hover:border-orange-500">
                    <div className="flex items-center mb-3">
                      {item.icon}
                      <h4 className="font-bold">{item.title}</h4>
                    </div>
                    <p className="text-sm text-gray-600">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
              
              {/* CTA Button */}
              <div className="mt-8 text-center md:text-left">
                <a href="#packages" className="inline-flex items-center px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-medium transition-all shadow-md">
                  Explore Packages <FaArrowRight className="ml-2" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection; 