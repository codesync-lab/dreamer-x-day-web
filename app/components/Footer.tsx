

import Link from 'next/link';
import Image from 'next/image';
import { FaFacebook, FaInstagram, FaQuora, FaEnvelope, FaPhone, FaMapMarkerAlt, FaHeart } from 'react-icons/fa';
import {
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  SOCIAL_LINKS,
} from '../helpers/constants';

// Terms and Privacy are real pages (Play Console needs URLs). The old pop-ups
// are gone: they printed today's date as "Last updated", and the cookie one
// described advertising cookies this site does not set.
const Footer = () => {
  const currentYear = new Date().getFullYear();
  // The footer is always dark, in both themes. On the dark theme's black page
  // it needs a top edge, or the contact section runs straight into it.
  return (
    <footer className="bg-gradient-to-r from-black to-gray-900 text-white dark:border-t dark:border-line">
      <div className="container py-10 sm:py-12 md:py-16">
        {/* Top section with logo */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 sm:mb-10 md:mb-12 pb-8 sm:pb-10 md:pb-12 border-b border-white/10">
          <div className="mb-8 md:mb-0 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start mb-4">
              <Image
                src="/assets/logo.svg"
                alt="DreamerxDay logo"
                width={36}
                height={36}
                className="mr-2 h-9 w-9"
              />
              <span className="text-lg md:text-xl font-bold text-white">DreamerxDay</span>
            </div>
            <p className="text-gray-300 max-w-md text-sm md:text-base px-4 md:px-0">
              Your gateway to earning rewards by watching ads. Join our platform and start earning points today!
            </p>
          </div>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          {/* Company Info */}
          <div className="text-center sm:text-left px-4 sm:px-0">
            <h3 className="text-base md:text-lg font-bold mb-4 border-b border-primary pb-2 inline-block mx-auto sm:mx-0">About Us</h3>
            <p className="mb-4 text-gray-300 text-sm leading-relaxed">
              DreamerxDay is a platform that rewards users for their time and attention. Our mission is to create a win-win ecosystem for both advertisers and users.
            </p>
            <div className="flex space-x-4 justify-center sm:justify-start">
              {[
                { icon: <FaFacebook size={16} />, url: SOCIAL_LINKS.facebook, label: "DreamerxDay on Facebook" },
                { icon: <FaInstagram size={16} />, url: SOCIAL_LINKS.instagram, label: "DreamerxDay on Instagram" },
                { icon: <FaQuora size={16} />, url: SOCIAL_LINKS.quora, label: "DreamerxDay on Quora" }
              ].map((social, index) => (
                <a 
                  key={index}
                  href={social.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  aria-label={social.label}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-primary transition-all"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>
          
          {/* Quick Links */}
          <div className="text-center sm:text-left px-4 sm:px-0">
            <h3 className="text-base md:text-lg font-bold mb-4 border-b border-primary pb-2 inline-block mx-auto sm:mx-0">Quick Links</h3>
            <ul className="space-y-3 text-sm">
              {[
                // "/#id" so these work from /terms and blog posts too, as plain <a>:
                // Next's client navigation to "/#id" from another route lands at
                // the top of the page instead of on the section.
                { name: "Home", href: "/" },
                { name: "About Us", href: "/#about" },
                { name: "Top Earners", href: "/#winners" },
                { name: "Packages", href: "/#packages" },
                { name: "How It Works", href: "/#how-it-works" },
                { name: "Daily Bonus", href: "/#daily-bonus" },
                { name: "Blog", href: "/allblogs" },
                { name: "Contact", href: "/#contact" }
              ].map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-300 hover:text-white transition-colors flex items-center justify-center sm:justify-start min-h-[40px] sm:min-h-[32px]"
                  >
                    <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Resources */}
          <div className="text-center sm:text-left px-4 sm:px-0">
            <h3 className="text-base md:text-lg font-bold mb-4 border-b border-primary pb-2 inline-block mx-auto sm:mx-0">Resources</h3>
            <ul className="space-y-3 text-sm">
              {[
                { name: "FAQs", href: "/#faq" },
                { name: "Terms & Conditions", href: "/terms" },
                { name: "Privacy Policy", href: "/privacypolicy" },
                { name: "Delete Your Account", href: "/delete-account" },
                { name: "Support", href: "/#contact" },
                { name: "Announcements", href: "/#announcements" },
                { name: "App Download", href: "/#download" }
              ].map((link, index) => (
                <li key={index}>
                    <a
                      href={link.href}
                      className="text-gray-300 hover:text-white transition-colors flex items-center justify-center sm:justify-start min-h-[40px] sm:min-h-[32px]"
                    >
                      <span className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></span>
                      {link.name}
                    </a>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Contact Info */}
          <div className="text-center sm:text-left px-4 sm:px-0">
            <h3 className="text-base md:text-lg font-bold mb-4 border-b border-primary pb-2 inline-block mx-auto sm:mx-0">Contact Us</h3>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start min-h-[40px] justify-center sm:justify-start">
                <FaMapMarkerAlt className="mt-1 mr-3 text-primary flex-shrink-0" />
                <span className="text-gray-300">{CONTACT_ADDRESS}</span>
              </li>
              <li className="flex items-center min-h-[40px] justify-center sm:justify-start">
                <FaPhone className="mr-3 text-primary flex-shrink-0" />
                <span className="text-gray-300">{CONTACT_PHONE}</span>
              </li>
              <li className="flex items-center min-h-[40px] justify-center sm:justify-start">
                <FaEnvelope className="mr-3 text-primary flex-shrink-0" />
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-gray-300 hover:text-white break-all">{CONTACT_EMAIL}</a>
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
              &copy; {currentYear} DreamerxDay. All rights reserved. 
              <span className="md:ml-1 hidden sm:flex items-center mt-2 md:mt-0">Made with <FaHeart className="text-primary mx-1" size={12} /> by the DxD team</span>
            </p>
            <div className="mt-3 md:mt-0">
              <ul className="flex space-x-4 sm:space-x-6 text-gray-400">
                <li>
                  <Link
                    href="/terms"
                    className="hover:text-primary transition-colors min-h-[40px] inline-flex items-center"
                  >
                    Terms
                  </Link>
                </li>
                <li>
                  <Link
                    href="/privacypolicy"
                    className="hover:text-primary transition-colors min-h-[40px] inline-flex items-center"
                  >
                    Privacy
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