'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaBars, FaTimes, FaLock } from 'react-icons/fa';
import { useRouter, usePathname } from 'next/navigation';
import { PLAY_STORE_URL } from '../helpers/constants';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const isDashboard = pathname === '/dashboard';

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    // Handle clicks outside to close mobile menu
    const handleClickOutside = (event: MouseEvent) => {
      if (isMenuOpen && headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    // Prevent body scroll when menu is open
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    window.addEventListener('scroll', handleScroll);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  // Handle hash link clicks for smooth scrolling
  const handleHashLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const element = document.getElementById(href.substring(1));
      if (element) {
        const headerOffset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
      closeMenu();
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const navItems = [
    { text: 'Home', href: '/' },
    { text: 'About', href: '#about' },
    { text: 'Top Earners', href: '#winners' },
    { text: 'Packages', href: '#packages' },
    { text: 'Gallery', href: '#gallery' },
    { text: 'Contact', href: '#contact' },
    { text: 'Privacy Policy', href: '/privacypolicy' },
    { text: 'Blogs', href: '#blog' }, // Fixed: changed from #blogs to #blog
  ];

  // Add dashboard link for admin page
  const displayNavItems = !isDashboard
    ? [...navItems, { text: 'Admin', href: '/dashboard' }]
    : navItems;

  return (
    <header
      ref={headerRef}
      className={`fixed w-full top-0 left-0 z-50 transition-all duration-300 ${isScrolled || isDashboard
          ? 'bg-white/90 backdrop-blur-md shadow-sm py-2 sm:py-3'
          : 'bg-black/50 backdrop-blur-sm py-3 sm:py-5'
        }`}
    >
      <div className="container flex justify-between items-center px-4">
        {/* Start: Logo */}
        <Link href="/" className="flex items-center z-20" onClick={closeMenu}>
          <div className="flex items-center">
            <Image
              src="/assets/logo.svg"
              alt="DreamerxDay logo"
              width={36}
              height={36}
              className="mr-2"
              priority
            />
            <span className={`text-lg xs:text-xl font-bold transition-colors ${isScrolled || isDashboard ? 'text-gray-800' : 'text-white'}`}>
              DreamerxDay
            </span>
          </div>
        </Link>

        {/* Middle: Desktop Navigation - Centered */}
        <nav className="hidden md:flex flex-1 justify-center">
          <ul className="flex space-x-4 lg:space-x-4">
            {displayNavItems.map((item) => (
              <li key={item.text}>
                <Link
                  href={item.href}
                  onClick={(e) => handleHashLinkClick(e, item.href)}
                  className={`font-medium transition-all duration-300 border-b-2 border-transparent hover:border-orange-500 pb-1 text-sm lg:text-base inline-flex items-center ${isScrolled || isDashboard ? 'text-gray-700 hover:text-orange-600' : 'text-white/90 hover:text-white'
                    }`}
                >
                  {item.text === 'Admin' && <FaLock className="mr-1 text-xs" />}
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* End: CTA Button - visible on desktop */}
        <div className="hidden md:block">
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 lg:px-5 py-2 rounded-md text-sm lg:text-base font-medium transition-all shadow-sm select-none inline-block"
            draggable="false"
            onMouseDown={(e) => e.preventDefault()}
          >
            Download Application
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden flex items-center justify-center min-w-[44px] min-h-[44px] -mr-3 z-20"
          onClick={toggleMenu}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen
            ? <FaTimes size={22} className={isScrolled || isDashboard ? 'text-gray-800' : 'text-white'} />
            : <FaBars size={22} className={isScrolled || isDashboard ? 'text-gray-800' : 'text-white'} />
          }
        </button>
      </div>

      {/* Mobile Menu - Animated slide-in */}
      <div
        className={`md:hidden fixed top-0 left-0 w-full h-screen bg-black/50 backdrop-blur-sm z-10 transition-opacity duration-300 ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
      >
        <div
          className={`absolute right-0 top-0 w-4/5 max-w-sm h-full bg-white shadow-lg transform transition-transform duration-300 ease-in-out ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
        >
          <div className="pt-20 pb-4 px-6 h-full overflow-y-auto">
            <ul className="flex flex-col space-y-3">
              {displayNavItems.map((item) => (
                <li key={item.text} className="py-2 border-b border-gray-100">
                  <Link
                    href={item.href}
                    className="block font-medium text-gray-800 hover:text-orange-600 transition-colors text-lg"
                    onClick={(e) => {
                      handleHashLinkClick(e, item.href);
                      closeMenu();
                    }}
                  >
                    <span className="inline-flex items-center">
                      {item.text === 'Admin' && <FaLock className="mr-2 text-sm" />}
                      {item.text}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            
            {/* Mobile Download Button */}
            <div className="pt-6">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full select-none"
                draggable="false"
                onMouseDown={(e) => e.preventDefault()}
                onClick={closeMenu}
              >
                <button className="w-full bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-md font-medium transition-all text-center">
                  Download Application
                </button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
