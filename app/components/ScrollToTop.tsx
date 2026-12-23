'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaAngleUp } from 'react-icons/fa';

const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false);

  // Show button when page is scrolled down
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  // Scroll to top function
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed bottom-10 right-10 z-50"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: 0.3 }}
        >
          <button 
            onClick={scrollToTop} 
            className="flex flex-col items-center justify-center text-white/80 hover:text-white transition-all group"
            aria-label="Scroll to top"
          >
            <div className="w-12 h-12 rounded-full border border-orange-500 bg-black/70 backdrop-blur flex items-center justify-center shadow-lg group-hover:bg-orange-500 group-hover:border-orange-600 transition-all">
              <FaAngleUp className="text-lg" />
            </div>
            <span className="text-sm mt-2 opacity-0 group-hover:opacity-100 transition-all bg-black/70 px-2 py-1 rounded text-white text-xs">
              Scroll Top
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ScrollToTop; 