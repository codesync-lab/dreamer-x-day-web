'use client';
import { useState, useRef } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { FaImage, FaChevronLeft, FaChevronRight, FaTimes, FaCalendarAlt, FaMapMarkerAlt, FaUsers, FaSmile, FaLightbulb, FaStar, FaAward, FaHandshake } from 'react-icons/fa';

type GalleryItem = {
  id: number;
  title: string;
  description: string;
  category: string;
  year: string;
  location: string;
  color: string;
  icon: React.ReactNode;
  image: string;
};

const GallerySection = () => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Gallery categories
  const categories = [
    { id: 'all', name: 'All Moments' },
    { id: 'workshops', name: 'Workshops' },
    { id: 'ceremonies', name: 'Award Ceremonies' },
    { id: 'networking', name: 'Networking' },
    { id: 'presentations', name: 'Presentations' }
  ];

  // Gallery items
  const galleryItems: GalleryItem[] = [
    {
      id: 1,
      title: 'Opening Ceremony',
      description: 'The grand opening of DreamerX Day 2023 with inspirational speeches and showcases',
      category: 'ceremonies',
      year: '2023',
      location: 'Main Hall',
      color: 'bg-orange-500',
      icon: <FaUsers className="text-5xl text-orange-200" />,
      image: "/images/gallery1.jpeg"
    },
    {
      id: 2,
      title: 'Innovation Workshop',
      description: 'Hands-on workshop exploring creative problem-solving techniques',
      category: 'workshops',
      year: '2023',
      location: 'Studio A',
      color: 'bg-orange-400',
      icon: <FaLightbulb className="text-5xl text-orange-100" />,
      image: "/images/gallery2.jpeg"
    },
    {
      id: 3,
      title: 'Award Presentation',
      description: 'Celebrating achievements of outstanding participants in various categories',
      category: 'ceremonies',
      year: '2023',
      location: 'Grand Hall',
      color: 'bg-orange-600',
      icon: <FaAward className="text-5xl text-orange-200" />,
      image: "/images/gallery3.jpeg"
    },
    {
      id: 4,
      title: 'Networking Lunch',
      description: 'Participants connecting and sharing ideas over a delightful meal',
      category: 'networking',
      year: '2023',
      location: 'Garden Terrace',
      color: 'bg-orange-500',
      icon: <FaHandshake className="text-5xl text-orange-200" />,
      image: "/images/gallery4.png"
    },
    {
      id: 5,
      title: 'Keynote Address',
      description: 'Industry leaders sharing insights on the future of creativity and innovation',
      category: 'presentations',
      year: '2023',
      location: 'Auditorium',
      color: 'bg-orange-600',
      icon: <FaSmile className="text-5xl text-orange-200" />,
      image: "/images/gallery5.png"
    },
    {
      id: 6,
      title: 'Team Challenge',
      description: 'Collaborative competition where teams solve real-world problems',
      category: 'workshops',
      year: '2023',
      location: 'Workshop Room B',
      color: 'bg-orange-400',
      icon: <FaUsers className="text-5xl text-orange-100" />,
      image: "/images/gallery6.png"
    }
  ];

  // Filter gallery items based on selected category
  const filteredItems = selectedCategory && selectedCategory !== 'all'
    ? galleryItems.filter(item => item.category === selectedCategory)
    : galleryItems;

  // Scroll gallery container
  const scrollGallery = (direction: 'left' | 'right') => {
    if (containerRef.current) {
      const { current } = containerRef;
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
    <section id="gallery" className="section bg-white py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-orange-100 text-orange-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
            GALLERY
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Event Moments</h2>
          <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-3xl mx-auto">
            Relive the excitement and inspiration of DreamerX Day events through our collection of memorable moments.
          </p>
        </motion.div>

        {/* Category Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {categories.map(category => (
            <button
              key={category.id}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category.id || (category.id === 'all' && !selectedCategory)
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              onClick={() => setSelectedCategory(category.id === 'all' ? null : category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Gallery Navigation */}
        <div className="relative mb-6">
          <div className="flex justify-end gap-2 mb-3">
            <button 
              className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              onClick={() => scrollGallery('left')}
              aria-label="Scroll left"
            >
              <FaChevronLeft />
            </button>
            <button 
              className="p-2 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              onClick={() => scrollGallery('right')}
              aria-label="Scroll right"
            >
              <FaChevronRight />
            </button>
          </div>
        </div>

        {/* Gallery Grid */}
        <div 
          ref={containerRef}
          className="overflow-x-auto pb-6 hide-scrollbar"
        >
          <motion.div 
            className="grid grid-flow-col auto-cols-min gap-6 min-w-max"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {filteredItems.map(item => (
              <motion.div
                key={item.id}
                className="w-72 cursor-pointer group"
                variants={itemVariants}
                onClick={() => setSelectedItem(item)}
              >
                <div className={`w-full h-56 rounded-xl overflow-hidden relative`}>
                  <Image 
                    src={item.image}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                    <h3 className="text-white font-bold text-lg mb-1">{item.title}</h3>
                    <div className="flex items-center text-white/80 text-xs">
                      <FaCalendarAlt className="mr-1" />
                      <span className="mr-3">{item.year}</span>
                      <FaMapMarkerAlt className="mr-1" />
                      <span>{item.location}</span>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <div className="bg-white/90 rounded-full p-3">
                      <FaImage className="text-orange-600 text-xl" />
                    </div>
                  </div>
                </div>
                <p className="mt-3 text-sm text-gray-600 line-clamp-2">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* View All Button */}
        <div className="text-center mt-10">
          <a 
            href="#packages" 
            className="inline-block bg-orange-500 hover:bg-orange-600 text-white font-medium py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transition-all"
          >
            View All Packages
          </a>
        </div>

        {/* Modal for selected item */}
        {selectedItem && (
          <div 
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedItem(null)}
          >
            <div 
              className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b flex justify-between items-center">
                <h3 className="text-xl font-bold">{selectedItem.title}</h3>
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaTimes size={24} />
                </button>
              </div>
              
              <div className="w-full h-72 relative">
                <Image 
                  src={selectedItem.image}
                  alt={selectedItem.title}
                  fill
                  className="object-cover"
                />
              </div>
              
              <div className="p-6">
                <div className="flex flex-wrap gap-3 mb-4">
                  <div className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center">
                    <FaCalendarAlt className="mr-2" />
                    {selectedItem.year}
                  </div>
                  <div className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm flex items-center">
                    <FaMapMarkerAlt className="mr-2" />
                    {selectedItem.location}
                  </div>
                  <div className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm capitalize">
                    {selectedItem.category}
                  </div>
                </div>
                
                <p className="text-gray-700 mb-6">{selectedItem.description}</p>
                
                {/* Additional content could go here */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-bold text-lg mb-2">About this moment</h4>
                  <p className="text-gray-600">
                    This was one of the highlight moments from our DreamerX Day event. 
                    Participants from around the world came together to share ideas, 
                    collaborate on projects, and celebrate creativity and innovation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default GallerySection; 