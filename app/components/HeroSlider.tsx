'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { PLAY_STORE_URL } from '../helpers/constants';

const HeroSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  // 1 = forward (next slide comes in from the right), -1 = back.
  const [direction, setDirection] = useState(1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isTouching, setIsTouching] = useState(false);
  const [touchStart, setTouchStart] = useState(0);

  // Slider data with DreamerxDay images and captions
  const slides = [
    {
      id: 1,
      image: "./images/hero1.png", 
      caption: "Watch Ads, Earn Rewards",
      description: "Join thousands of users and start earning with DreamerxDay"
    },
    {
      id: 2,
      image: "./images/hero2.png", 
      caption: "Unlock Premium Tasks",
      description: "Complete tasks, earn points, and redeem them for PKR"
    },
    {
      id: 3,
      image: "./images/hero3.png", 
      caption: "Daily Tasks",
      description: "Watch ads and finish tasks to grow your points balance"
    }
  ];

  // Auto-advance slides
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (isAutoPlaying && !isTouching) {
      interval = setInterval(() => {
        setDirection(1);
        setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
      }, 5000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoPlaying, slides.length, isTouching]);

  // Navigation functions
  const goToNext = useCallback(() => {
    setDirection(1);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % slides.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  }, [slides.length]);

  const goToPrev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((prevIndex) => (prevIndex - 1 + slides.length) % slides.length);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  }, [slides.length]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsTouching(true);
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isTouching) return;
    
    const touchEnd = e.touches[0].clientX;
    const diff = touchStart - touchEnd;
    
    // If swipe is long enough to be intentional
    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swipe left, go next
        goToNext();
      } else {
        // Swipe right, go prev
        goToPrev();
      }
      setIsTouching(false);
    }
  };

  const handleTouchEnd = () => {
    setIsTouching(false);
  };

  // Animation variants
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? '100%' : '-100%'
    }),
    center: {
      x: 0
    },
    exit: (direction: number) => ({
      x: direction < 0 ? '100%' : '-100%'
    })
  };

  const captionVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: {
        delay: 0.3,
        duration: 0.6
      }
    }
  };

  // Custom page change handler to track direction
  const handlePageChange = useCallback((newPage: number) => {
    setDirection(newPage > currentIndex ? 1 : -1);
    setCurrentIndex(newPage);
  }, [currentIndex]);

  return (
    <div 
      className="relative h-[85vh] md:h-screen w-full overflow-hidden bg-gradient-to-r from-black to-gray-800"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Geometric shapes for visual interest */}
      <div className="absolute top-0 left-0 w-full h-full opacity-15">
        <div className="absolute top-10 left-10 w-20 sm:w-40 h-20 sm:h-40 rounded-full bg-orange-500 blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 sm:w-60 h-40 sm:h-60 rounded-full bg-orange-400 blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-24 sm:w-40 h-24 sm:h-40 rounded-full bg-orange-300 blur-3xl"></div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top right corner accent */}
        <div className="absolute top-0 right-0 w-48 sm:w-96 h-48 sm:h-96">
          <div className="absolute top-0 right-0 w-16 sm:w-32 h-16 sm:h-32 bg-orange-500 opacity-30 rounded-bl-full"></div>
          <div className="absolute top-8 right-8 w-20 sm:w-40 h-20 sm:h-40 border-2 border-orange-500 opacity-20 rounded-bl-full"></div>
        </div>
        
        {/* Bottom left corner accent */}
        <div className="absolute bottom-0 left-0">
          <div className="absolute bottom-0 left-0 w-12 sm:w-20 h-12 sm:h-20 bg-black opacity-50"></div>
          <div className="absolute bottom-6 left-6 w-12 sm:w-20 h-12 sm:h-20 border-2 border-orange-500 opacity-30"></div>
        </div>

        {/* Abstract lines */}
        <div className="absolute top-1/4 left-0 w-8 sm:w-16 h-1 bg-orange-500 opacity-30"></div>
        <div className="absolute top-1/4 left-10 sm:left-20 w-4 sm:w-8 h-1 bg-orange-500 opacity-30"></div>
        <div className="absolute bottom-1/3 right-0 w-8 sm:w-16 h-1 bg-orange-500 opacity-30"></div>
        <div className="absolute bottom-1/3 right-10 sm:right-20 w-4 sm:w-8 h-1 bg-orange-500 opacity-30"></div>
      </div>
      
      {/* Main slider */}
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={currentIndex}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            // Outgoing and incoming slides move together, edge to edge, on the same
            // non-overshooting curve. Before, mode="wait" + a fade + an underdamped
            // spring (and a direction that was never set, so every slide came in from
            // the left) left the hero's grey gradient showing down the right edge on
            // every change.
            x: { type: "tween", ease: "easeInOut", duration: 0.6 }
          }}
          className="absolute inset-0 z-10"
        >
          {/* Content container */}
          <div className="relative w-full h-full flex flex-col justify-center items-center px-4">
            {/* Background image with overlay */}
            <div className="absolute inset-0 z-0">
              <Image 
                src={slides[currentIndex].image} 
                alt={slides[currentIndex].caption}
                fill
                quality={90}
                sizes="100vw"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/40"></div>
            </div>
            
            {/* Slide content */}
            <div className="max-w-4xl mx-auto text-center z-20 px-4 sm:px-6">
              <motion.div
                initial="hidden"
                animate="visible"
                variants={captionVariants}
              >
                <div className="inline-block mb-4 px-3 sm:px-4 py-1 rounded-full bg-orange-500/20 border border-orange-500/30">
                  <span className="text-white/90 text-xs sm:text-sm font-medium">Dream More, Earn More</span>
                </div>
                
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-4 sm:mb-6 tracking-tight">
                  {slides[currentIndex].caption}
                </h1>
                
                <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-white/80 mb-6 sm:mb-10 max-w-2xl mx-auto">
                  {slides[currentIndex].description}
                </p>
                
                <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-8 sm:mb-12">
                  {/* "Get Started" was a dead button; it now goes where starting actually happens.
                      "Watch Demo" was removed: there is no demo video. */}
                  <a
                    href={PLAY_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary bg-orange-500 hover:bg-orange-600 px-5 sm:px-8 py-2 sm:py-3 text-sm sm:text-base rounded-lg text-white font-medium transition-all shadow-md"
                  >
                    Get Started
                  </a>
                  <a
                    href="#packages"
                    className="btn border-2 border-orange-500 text-white px-5 sm:px-8 py-2 sm:py-3 text-sm sm:text-base rounded-lg font-medium hover:bg-orange-500/20 transition-all flex items-center shadow-md"
                  >
                    See Packages
                  </a>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation controls - hidden on small mobile screens */}
      <div className="absolute inset-0 flex items-center justify-between px-2 md:px-10 z-30 pointer-events-none">
        <button 
          onClick={goToPrev}
          className="hidden sm:flex w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/50 backdrop-blur items-center justify-center text-white hover:bg-orange-500 transition-all pointer-events-auto border border-orange-500/30 shadow-md"
          aria-label="Previous slide"
        >
          <FaChevronLeft className="text-lg" />
        </button>
        
        <button 
          onClick={goToNext}
          className="hidden sm:flex w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/50 backdrop-blur items-center justify-center text-white hover:bg-orange-500 transition-all pointer-events-auto border border-orange-500/30 shadow-md"
          aria-label="Next slide"
        >
          <FaChevronRight className="text-lg" />
        </button>
      </div>

      {/* Slide indicators */}
      <div className="absolute bottom-6 sm:bottom-16 left-0 right-0 flex justify-center space-x-2 z-30">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => handlePageChange(index)}
            className={`h-1.5 sm:h-2 rounded-full transition-all ${
              index === currentIndex ? 'bg-orange-500 w-6 sm:w-10' : 'bg-white/40 w-3 sm:w-5'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default HeroSlider; 