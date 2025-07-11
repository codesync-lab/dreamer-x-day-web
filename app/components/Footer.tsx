import Link from 'next/link';
import Image from 'next/image';
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube, FaEnvelope, FaPhone, FaMapMarkerAlt, FaHeart } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-gradient-to-r from-black to-gray-900 text-white">
      <div className="container py-10 sm:py-12 md:py-16">
        {/* Top section with logo and newsletter */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 sm:mb-10 md:mb-12 pb-8 sm:pb-10 md:pb-12 border-b border-white/10">
          <div className="mb-8 md:mb-0 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start mb-4">
              <Image
                src="/assets/logo.svg"
                alt="DreamerX Logo"
                width={36}
                height={36}
                className="mr-2"
              />
              <span className="text-lg md:text-xl font-bold text-white">DreamerX</span>
            </div>
            <p className="text-gray-300 max-w-md text-sm md:text-base px-4 md:px-0">
              Your gateway to earning rewards by watching ads. Join our platform and start earning points today!
            </p>
          </div>

          <div className="w-full md:w-auto max-w-sm mx-auto md:mx-0 px-4 md:px-0">
            <h4 className="text-base md:text-lg font-semibold mb-3 text-center md:text-left">Subscribe to our newsletter</h4>
            <div className="flex flex-col sm:flex-row">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="px-4 py-3 rounded-t-md sm:rounded-t-none sm:rounded-l-md w-full bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-orange-500 min-h-[44px]"
              />
              <button className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-3 rounded-b-md sm:rounded-b-none sm:rounded-r-md font-medium transition-all min-h-[44px]">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {/* Company Info */}
          <div className="text-center sm:text-left px-4 sm:px-0">
            <h3 className="text-base md:text-lg font-bold mb-4 border-b border-orange-500 pb-2 inline-block mx-auto sm:mx-0">About Us</h3>
            <p className="mb-4 text-gray-300 text-sm leading-relaxed">
              DreamerX is a revolutionary platform that rewards users for their time and attention. Our mission is to create a win-win ecosystem for both advertisers and users.
            </p>
            <div className="flex space-x-4 justify-center sm:justify-start">
              {[
                { icon: <FaFacebook size={16} />, url: "https://facebook.com" },
                { icon: <FaTwitter size={16} />, url: "https://twitter.com" },
                { icon: <FaInstagram size={16} />, url: "https://instagram.com" },
                { icon: <FaYoutube size={16} />, url: "https://youtube.com" }
              ].map((social, index) => (
                <a 
                  key={index}
                  href={social.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label={`Social media link ${index + 1}`}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-orange-500 transition-all"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          
          {/* Quick Links */}
          <div className="text-center sm:text-left px-4 sm:px-0">
            <h3 className="text-base md:text-lg font-bold mb-4 border-b border-orange-500 pb-2 inline-block mx-auto sm:mx-0">Quick Links</h3>
            <ul className="space-y-3 text-sm">
              {[
                { name: "Home", href: "/" },
                { name: "About Us", href: "#about" },
                { name: "Winners", href: "#winners" },
                { name: "Packages", href: "#packages" },
                { name: "Gallery", href: "#gallery" },
                { name: "Contact", href: "#contact" }
              ].map((link, index) => (
                <li key={index}>
                  <Link 
                    href={link.href} 
                    className="text-gray-300 hover:text-white transition-colors flex items-center justify-center sm:justify-start min-h-[40px] sm:min-h-[32px]"
                  >
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-2"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Resources */}
          <div className="text-center sm:text-left px-4 sm:px-0">
            <h3 className="text-base md:text-lg font-bold mb-4 border-b border-orange-500 pb-2 inline-block mx-auto sm:mx-0">Resources</h3>
            <ul className="space-y-3 text-sm">
              {[
                { name: "FAQs", href: "/faqs" },
                { name: "Terms & Conditions", href: "/terms" },
                { name: "Privacy Policy", href: "/privacy" },
                { name: "Support", href: "/support" },
                { name: "Blog", href: "/blog" },
                { name: "App Download", href: "#download" }
              ].map((link, index) => (
                <li key={index}>
                  <Link 
                    href={link.href} 
                    className="text-gray-300 hover:text-white transition-colors flex items-center justify-center sm:justify-start min-h-[40px] sm:min-h-[32px]"
                  >
                    <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-2"></span>
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Contact Info */}
          <div className="text-center sm:text-left px-4 sm:px-0">
            <h3 className="text-base md:text-lg font-bold mb-4 border-b border-orange-500 pb-2 inline-block mx-auto sm:mx-0">Contact Us</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start min-h-[40px] justify-center sm:justify-start">
                <FaMapMarkerAlt className="mt-1 mr-3 text-orange-400 flex-shrink-0" />
                <span className="text-gray-300">Office# LG2 imperial shopping centre block D civic centre phase 4 Islamabad</span>
              </li>
              <li className="flex items-center min-h-[40px] justify-center sm:justify-start">
                <FaPhone className="mr-3 text-orange-400 flex-shrink-0" />
                <span className="text-gray-300">+923479620863</span>
              </li>
              <li className="flex items-center min-h-[40px] justify-center sm:justify-start">
                <FaEnvelope className="mr-3 text-orange-400 flex-shrink-0" />
                <span className="text-gray-300 break-all">info@dreamerx.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      
      {/* Copyright */}
      <div className="bg-black py-4 sm:py-5">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center text-xs sm:text-sm">
            <p className="text-gray-400 text-center md:text-left flex flex-wrap justify-center md:justify-start">
              &copy; {currentYear} DreamerX. All rights reserved. 
              <span className="md:ml-1 hidden sm:flex items-center mt-2 md:mt-0">Made with <FaHeart className="text-orange-500 mx-1" size={12} /> by DreamX Team</span>
            </p>
            <div className="mt-3 md:mt-0">
              <ul className="flex space-x-4 sm:space-x-6 text-gray-400">
                <li>
                  <Link href="/terms" className="hover:text-orange-400 transition-colors min-h-[40px] inline-flex items-center">
                    Terms
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-orange-400 transition-colors min-h-[40px] inline-flex items-center">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/cookies" className="hover:text-orange-400 transition-colors min-h-[40px] inline-flex items-center">
                    Cookies
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 