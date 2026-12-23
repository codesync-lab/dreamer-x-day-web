'use client';
import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { FaQuoteLeft, FaChevronLeft, FaChevronRight, FaStar } from 'react-icons/fa';

type Testimonial = {
  id: number;
  name: string;
  role: string;
  quote: string;
  rating: number;
  category: string;
  color: string;
};

const TestimonialsSection = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  
  const categories = [
    { id: 'all', name: 'All Testimonials' },
    { id: 'winners', name: 'Winners' },
    { id: 'participants', name: 'Participants' },
    { id: 'mentors', name: 'Mentors' }
  ];
  
  const testimonials: Testimonial[] = [
    {
      id: 1,
      name: 'Ibad karimi',
      role: 'Featured earner 2023',
      quote: 'Earning points on DreamerX and seeing my payout land changed how I spend spare time. The app made the tasks clear and the redemption straightforward.',
      rating: 5,
      category: 'winners',
      color: 'bg-amber-100'
    },
    {
      id: 2,
      name: 'Hamza khokar',
      role: 'Innovation Award Recipient',
      quote: 'Our project gained so much visibility through DreamerX Day. We\'ve since secured additional funding and expanded our reach to help more people in need.',
      rating: 5,
      category: 'winners',
      color: 'bg-yellow-100'
    },
    {
      id: 3,
      name: 'Abdullah Gul',
      role: 'Community Impact Award Winner',
      quote: 'Our project gained so much visibility through DreamerX Day. We\'ve since secured additional funding and expanded our reach to help more people in need.',
      rating: 5,
      category: 'winners',
      color: 'bg-green-100'
    },
    {
      id: 4,
      name: 'Rehan Ali',
      role: 'Participant',
      quote: 'Even though I didn\'t win, the connections I made at DreamerX Day were priceless. I\'ve collaborated with three other participants on new projects since then!',
      rating: 4,
      category: 'participants',
      color: 'bg-blue-100'
    },
    {
      id: 5,
      name: 'Muhammad Ahmed',
      role: 'Rising Star Winner',
      quote: 'As someone just starting out, winning the Rising Star award gave me the confidence boost I needed. The mentorship that came with it has been transformative.',
      rating: 5,
      category: 'winners',
      color: 'bg-purple-100'
    },
    {
      id: 6,
      name: 'Babar Ali',
      role: 'Participant',
      quote: 'The workshops at DreamerX Day taught me skills I use every day in my creative practice. The experience was worth far more than the registration fee!',
      rating: 4,
      category: 'participants',
      color: 'bg-indigo-100'
    },
    {
      id: 7,
      name: 'Ali Jaffery',
      role: 'Mentor',
      quote: 'Being a mentor at DreamerX Day is incredibly rewarding. Seeing the growth and breakthroughs participants experience during the event reminds me why I love this field.',
      rating: 5,
      category: 'mentors',
      color: 'bg-pink-100'
    },
    {
      id: 8,
      name: 'Rameez Shaheen',
      role: 'Participant',
      quote: 'The organization was flawless, and the energy was electric. DreamerX Day created an environment where creativity and innovation naturally flourished.',
      rating: 5,
      category: 'participants',
      color: 'bg-cyan-100'
    },
    {
      id: 9,
      name: 'Ahmed Shahzad',
      role: 'Mentor',
      quote: 'I\'ve been a mentor at many events, but DreamerX Day stands out for its genuine commitment to nurturing talent and fostering meaningful connections.',
      rating: 5,
      category: 'mentors',
      color: 'bg-rose-100'
    }
  ];
  
  const filteredTestimonials = activeCategory 
    ? testimonials.filter(t => t.category === activeCategory) 
    : testimonials;
  
  const scroll = (direction: 'left' | 'right') => {
    if (sliderRef.current) {
      const { current } = sliderRef;
      const scrollAmount = current.clientWidth * 0.8;
      
      if (direction === 'left') {
        current.scrollLeft -= scrollAmount;
      } else {
        current.scrollLeft += scrollAmount;
      }
    }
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
    <section id="testimonials" className="section bg-white py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            TESTIMONIALS
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">What People Say</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Hear from past winners, participants, and mentors about their experiences
            with DreamerX Day and how it impacted their creative journeys.
          </p>
        </motion.div>
        
        {/* Category Filter */}
        {/* <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map(category => (
            <button
              key={category.id}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === category.id || (category.id === 'all' && !activeCategory)
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setActiveCategory(category.id === 'all' ? null : category.id)}
            >
              {category.name}
            </button>
          ))}
        </div> */}
        
        {/* Navigation */}
        <div className="flex justify-end gap-2 mb-6">
          <button 
            className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            onClick={() => scroll('left')}
            aria-label="Previous testimonials"
          >
            <FaChevronLeft />
          </button>
          <button 
            className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            onClick={() => scroll('right')}
            aria-label="Next testimonials"
          >
            <FaChevronRight />
          </button>
        </div>
        
        {/* Testimonials Slider */}
        <div 
          ref={sliderRef}
          className="overflow-x-auto pb-8 hide-scrollbar"
        >
          <motion.div 
            className="grid grid-flow-col auto-cols-min gap-6 min-w-max"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {filteredTestimonials.map(testimonial => (
              <motion.div
                key={testimonial.id}
                className={`w-80 p-6 rounded-xl shadow-md ${testimonial.color} relative`}
                variants={itemVariants}
              >
                <div className="absolute top-4 right-4 flex">
                  {[...Array(5)].map((_, i) => (
                    <FaStar 
                      key={i} 
                      className={i < testimonial.rating ? "text-amber-500" : "text-gray-300"} 
                    />
                  ))}
                </div>
                <FaQuoteLeft className="text-3xl text-orange-500 opacity-20 mb-4" />
                <p className="text-gray-700 italic mb-6">"{testimonial.quote}"</p>
                <div className="mt-auto">
                  <h4 className="font-bold text-lg">{testimonial.name}</h4>
                  <p className="text-sm text-orange-600">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
        
        {/* Call to Action */}
        <div className="text-center mt-10">
          <p className="text-gray-600 mb-4">Ready to join our community of creators and innovators?</p>
          <a 
            href="#packages" 
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all"
          >
            Explore Packages
          </a>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection; 