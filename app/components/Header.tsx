'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaBars, FaTimes } from 'react-icons/fa';
import { useRouter, usePathname } from 'next/navigation';
import { PLAY_STORE_URL } from '../helpers/constants';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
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

    // Prevent body scroll when menu is open
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  // Handle hash link clicks for smooth scrolling
  const handleHashLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault();
      const element = document.getElementById(href.substring(1));
      // The sections live on the home page; from /privacypolicy or a blog post, go there.
      if (!element) {
        closeMenu();
        router.push('/' + href);
        return;
      }
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      closeMenu();
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  // Primary nav = what a visitor needs to decide to install: what it is, who earns,
  // what it costs, how to reach us. The logo is Home; Gallery, Blog and the legal
  // pages live in the footer. No Admin link: the console is not advertised to the
  // public (it is reached directly at /dashboard).
  const navItems = [
    { text: 'About', href: '#about' },
    { text: 'Top Earners', href: '#winners' },
    { text: 'Packages', href: '#packages' },
    { text: 'Contact', href: '#contact' },
  ];

  // Solid bar once scrolled (or on the dashboard); transparent over the hero otherwise.
  const solid = isScrolled || isDashboard;

  return (
    <header
      className={`fixed w-full top-0 left-0 z-50 transition-all duration-300 ${solid
          ? 'bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-sm dark:shadow-black/30 py-2 sm:py-3'
          : 'bg-black/50 backdrop-blur-sm py-3 sm:py-5'
        }`}
    >
      <div className="container flex justify-between items-center px-4">
        {/* Start: Logo (doubles as Home). Not raised above the mobile drawer, so the
            open drawer covers it instead of white text landing on a white panel. */}
        <Link href="/" className="flex items-center shrink-0" onClick={closeMenu} aria-label="DreamerxDay home">
          <Image
            src="/assets/logo.svg"
            alt=""
            width={36}
            height={36}
            className="mr-2"
            priority
          />
          <span className={`text-lg xs:text-xl font-bold whitespace-nowrap transition-colors ${solid ? 'text-gray-800 dark:text-gray-100' : 'text-white'}`}>
            DreamerxDay
          </span>
        </Link>

        {/* Middle: Desktop Navigation - Centered */}
        <nav className="hidden md:flex flex-1 justify-center" aria-label="Main">
          <ul className="flex space-x-5 lg:space-x-8">
            {navItems.map((item) => (
              <li key={item.text}>
                <Link
                  href={item.href}
                  onClick={(e) => handleHashLinkClick(e, item.href)}
                  className={`font-medium whitespace-nowrap transition-all duration-300 border-b-2 border-transparent hover:border-orange-500 pb-1 text-sm lg:text-base inline-flex items-center ${solid ? 'text-gray-700 dark:text-gray-300 hover:text-orange-600 dark:hover:text-orange-400' : 'text-white/90 hover:text-white'
                    }`}
                >
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* End: CTA Button - visible on desktop */}
        <div className="hidden md:block shrink-0">
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 lg:px-5 py-2 rounded-md text-sm lg:text-base font-medium whitespace-nowrap transition-all shadow-sm select-none inline-block"
            draggable="false"
            onMouseDown={(e) => e.preventDefault()}
          >
            Download Application
          </a>
        </div>

        {/* Mobile Menu Button: sits over the white drawer when open, so it goes dark then. */}
        <button
          className="md:hidden flex items-center justify-center min-w-[44px] min-h-[44px] -mr-3 z-20"
          onClick={toggleMenu}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu"
        >
          {isMenuOpen
            ? <FaTimes size={22} className="text-gray-800 dark:text-gray-100" />
            : <FaBars size={22} className={solid ? 'text-gray-800 dark:text-gray-100' : 'text-white'} />
          }
        </button>
      </div>

      {/* Mobile Menu - Animated slide-in. overflow-hidden keeps the parked (off-screen) drawer
          from widening the page. */}
      <div
        className={`md:hidden fixed top-0 left-0 w-full h-screen overflow-hidden bg-black/50 backdrop-blur-sm z-10 transition-opacity duration-300 ${isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        aria-hidden={!isMenuOpen}
        // The dimmed backdrop is inside <header>, so an "outside the header" listener
        // never saw these taps; close on a tap on the backdrop itself.
        onClick={(e) => { if (e.target === e.currentTarget) closeMenu(); }}
      >
        <div
          id="mobile-menu"
          className={`absolute right-0 top-0 w-4/5 max-w-sm h-full bg-white dark:bg-gray-900 shadow-lg transform transition-transform duration-300 ease-in-out ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'
            }`}
        >
          <div className="pt-20 pb-4 px-6 h-full overflow-y-auto">
            <ul className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <li key={item.text} className="py-2 border-b border-gray-100 dark:border-gray-800">
                  <Link
                    href={item.href}
                    tabIndex={isMenuOpen ? undefined : -1}
                    className="block font-medium text-gray-800 dark:text-gray-100 hover:text-orange-600 dark:hover:text-orange-400 transition-colors text-lg"
                    onClick={(e) => {
                      handleHashLinkClick(e, item.href);
                      closeMenu();
                    }}
                  >
                    {item.text}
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
                tabIndex={isMenuOpen ? undefined : -1}
                className="block w-full bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-md font-medium transition-all text-center select-none"
                draggable="false"
                onMouseDown={(e) => e.preventDefault()}
                onClick={closeMenu}
              >
                Download Application
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
