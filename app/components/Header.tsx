'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaBars, FaTimes, FaLock } from 'react-icons/fa';
import { useRouter, usePathname } from 'next/navigation';
import Admin from '../admin/page';
import PrivacyPolicyPage from '../sections/PrivacyPolicy';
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

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  const navItems = [
    { text: 'Home', href: '/' },
    { text: 'About', href: '#about' },
    { text: 'Winners', href: '#winners' },
    { text: 'Packages', href: '#packages' },
    { text: 'Gallery', href: '#gallery' },
    { text: 'Contact', href: '#contact' },
    { text: 'Privacy Policy', href: '/privacypolicy' },
    { text: 'Blogs', href: '#blog' }, // <-- FIXED
  ];

  // Add dashboard link for admin page
  if (!isDashboard) {
    navItems.push({ text: 'Admin', href: '/dashboard' });
  }

  return (
    <header
      ref={headerRef}
      className={`fixed w-full top-0 left-0 z-50 transition-all duration-300 ${isScrolled || isDashboard
        ? 'bg-white/90 backdrop-blur-md shadow-sm py-2 sm:py-3'
        : 'bg-black/50 backdrop-blur-sm py-3 sm:py-5'
        }`}
    >
      <div className="container flex justify-between items-center">
        <Link href="/" className="flex items-center z-20" onClick={closeMenu}>
          <div className="flex items-center">
            <Image
              src="/assets/logo.svg"
              alt="DreamerX Logo"
              width={36}
              height={36}
              className="mr-2"
              priority
            />
            <span className={`text-lg xs:text-xl font-bold transition-colors ${isScrolled || isDashboard ? 'text-gray-800' : 'text-white'}`}>
              DreamerX
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex">
          <ul className="flex space-x-4 lg:space-x-8">
            {navItems.map((item) => (
              <li key={item.text}>
                <Link
                  href={item.href}
                  className={`font-medium transition-all duration-300 border-b-2 border-transparent hover:border-orange-500 pb-1 text-sm lg:text-base ${isScrolled || isDashboard ? 'text-gray-700 hover:text-orange-600' : 'text-white/90 hover:text-white'
                    } ${item.text === 'Admin' ? 'flex items-center' : ''}`}
                >
                  {item.text === 'Admin'}
                  {item.text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* CTA Button - visible on desktop */}
        <div className="hidden md:block">
          <a
            href="/app-release.apk"
            download
            className="bg-orange-500 hover:bg-orange-600 text-white px-4 lg:px-5 py-2 rounded-md text-sm lg:text-base font-medium transition-all shadow-sm"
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
              {navItems.map((item) => (
                <li key={item.text} className="py-2 border-b border-gray-100">
                  <Link
                    href={item.href}
                    className={`block font-medium text-gray-800 hover:text-orange-600 transition-colors text-lg ${item.text === 'Admin' ? 'flex items-center' : ''
                      }`}
                    onClick={closeMenu}
                  >
                    {item.text === 'Admin' && <FaLock className="mr-2 text-sm" />}
                    {item.text}
                  </Link>
                </li>
              ))}
              <li className="pt-6">
                <a href="/app-release.apk" download>
                  <button className="w-full bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-md font-medium transition-all text-center">
                    Download Application
                  </button>
                </a>
              </li>
            </ul>
            <div className="mt-8 pt-8 border-t border-gray-100">
              <p className="text-sm text-gray-500 mb-4">Connect with us:</p>
              <div className="flex space-x-4">
                {/* Social media icons here if needed */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header; 