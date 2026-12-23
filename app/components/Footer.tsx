"use client";


import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { FaFacebook, FaTwitter, FaInstagram, FaYoutube, FaEnvelope, FaPhone, FaMapMarkerAlt, FaHeart, FaTimes } from 'react-icons/fa';

interface PolicyContent {
  title: string;
  body: React.ReactNode;
}

interface PolicyModalProps {
  content: PolicyContent;
  onClose: () => void;
}

const PolicyModal = ({ content, onClose }: PolicyModalProps) => {
  // Prevent scrolling when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div 
            className="absolute inset-0 bg-black bg-opacity-75"
            onClick={onClose}
          ></div>
        </div>

        {/* Modal content */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-lg leading-6 font-medium text-gray-900">
                    {content.title}
                  </h4>
                  <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-500 focus:outline-none"
                    aria-label="Close modal"
                  >
                    <FaTimes className="h-6 w-6" />
                  </button>
                </div>
                <div className="mt-2">
                  <div className="prose max-w-none text-sm text-gray-500 overflow-y-auto max-h-[70vh]">
                    {content.body}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-orange-500 text-base font-medium text-white hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Policy content
const policies: Record<string, PolicyContent> = {
  terms: {
    title: "Terms & Conditions",
    body: (
      <div>
        <h3>DreamerX Terms and Conditions</h3>
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        
        <h4>1. Introduction</h4>
        <p>Welcome to DreamerX! These terms and conditions outline the rules and regulations for the use of our platform.</p>
        
        <h4>2. Eligibility</h4>
        <p>You must be at least 18 years old to use our services. By using DreamerX, you warrant that you meet this requirement.</p>
        
        <h4>3. User Accounts</h4>
        <p>You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.</p>
        
        <h4>4. Points System</h4>
        <p>Points earned by watching ads can be redeemed according to our current reward system. We reserve the right to modify the point values and rewards at any time.</p>
        
        <h4>5. Prohibited Activities</h4>
        <p>You agree not to engage in any fraudulent activity, including but not limited to creating multiple accounts or using automated systems to watch ads.</p>
        
        <h4>6. Limitation of Liability</h4>
        <p>DreamerX shall not be liable for any indirect, incidental, special, consequential or punitive damages resulting from your use of the platform.</p>
        
        <h4>7. Changes to Terms</h4>
        <p>We may modify these terms at any time. Your continued use of the platform constitutes acceptance of the modified terms.</p>
      </div>
    )
  },
  privacy: {
    title: "Privacy Policy",
    body: (
      <div>
        <h3>DreamerX Privacy Policy</h3>
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        
        <h4>1. Information We Collect</h4>
        <p>We collect personal information you provide when registering, including name, email, and phone number. We also collect data about your usage of our platform.</p>
        
        <h4>2. How We Use Your Information</h4>
        <p>Your information is used to provide and improve our services, process rewards, communicate with you, and ensure platform security.</p>
        
        <h4>3. Data Sharing</h4>
        <p>We do not sell your personal information. We may share data with trusted third-party service providers who assist in platform operations.</p>
        
        <h4>4. Data Security</h4>
        <p>We implement appropriate security measures to protect your personal information from unauthorized access or disclosure.</p>
        
        <h4>5. Your Rights</h4>
        <p>You may access, correct, or request deletion of your personal information by contacting us at dreamerxday@gmail.com.</p>
        
        <h4>6. Cookies</h4>
        <p>We use cookies to enhance your experience. You can set your browser to refuse cookies, but some platform features may not function properly.</p>
        
        <h4>7. Changes to This Policy</h4>
        <p>We may update this policy periodically. We will notify you of significant changes through the platform or via email.</p>
      </div>
    )
  },
  
  cookies: {
    title: "Cookies Policy",
    body: (
      <div>
        <h3>DreamerX Cookies Policy</h3>
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        
        <h4>1. What Are Cookies</h4>
        <p>Cookies are small text files stored on your device when you visit our website. They help us provide a better user experience.</p>
        
        <h4>2. How We Use Cookies</h4>
        <p>We use cookies to remember your preferences, analyze site traffic, and personalize content. Some cookies are essential for the platform to function.</p>
        
        <h4>3. Types of Cookies</h4>
        <p>
          - Essential cookies: Required for basic functions<br />
          - Performance cookies: Help us understand how visitors use our site<br />
          - Functionality cookies: Remember your preferences<br />
          - Advertising cookies: Help deliver relevant ads
        </p>
        
        <h4>4. Managing Cookies</h4>
        <p>You can control or delete cookies through your browser settings. However, disabling cookies may affect your experience on our platform.</p>
        
        <h4>5. Third-Party Cookies</h4>
        <p>We may use third-party services that set their own cookies. These are subject to the respective privacy policies of those providers.</p>
      </div>
    )
  }
};

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [activePolicy, setActivePolicy] = useState<string | null>(null);
  
  const openPolicy = (policyKey: string) => {
    setActivePolicy(policyKey);
  };
  
  const closePolicy = () => {
    setActivePolicy(null);
  };
  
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
                    passHref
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
                { name: "FAQs", href: "#faq" },
                { name: "Terms & Conditions", href: "#", onClick: () => openPolicy('terms') },
                { name: "Privacy Policy", href: "#", onClick: () => openPolicy('privacy') },
                { name: "Support", href: "#contact" },
                { name: "Annoucements", href: "#announcements" },
                { name: "App Download", href: "#download" }
              ].map((link, index) => (
                <li key={index}>
                  {link.onClick ? (
                    <button
                      onClick={link.onClick}
                      className="text-gray-300 hover:text-white transition-colors flex items-center justify-center sm:justify-start min-h-[40px] sm:min-h-[32px] w-full text-left"
                    >
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-2"></span>
                      {link.name}
                    </button>
                  ) : (
                    <Link 
                      href={link.href} 
                      className="text-gray-300 hover:text-white transition-colors flex items-center justify-center sm:justify-start min-h-[40px] sm:min-h-[32px]"
                      passHref
                    >
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mr-2"></span>
                      {link.name}
                    </Link>
                  )}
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
                <span className="text-gray-300 break-all">Dreamerxday@gmail.com</span>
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
                  <button 
                    onClick={() => openPolicy('terms')}
                    className="hover:text-orange-400 transition-colors min-h-[40px] inline-flex items-center"
                  >
                    Terms
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => openPolicy('privacy')}
                    className="hover:text-orange-400 transition-colors min-h-[40px] inline-flex items-center"
                  >
                    Privacy
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => openPolicy('cookies')}
                    className="hover:text-orange-400 transition-colors min-h-[40px] inline-flex items-center"
                  >
                    Cookies
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      
      {/* Render the modal when a policy is active */}
      {activePolicy && (
        <PolicyModal 
          content={policies[activePolicy]} 
          onClose={closePolicy} 
        />
      )}
    </footer>
  );
};

export default Footer;