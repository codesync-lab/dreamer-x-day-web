'use client';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { FaApple, FaAndroid, FaQrcode } from 'react-icons/fa';
import { PLAY_STORE_URL } from '../helpers/constants';

const DownloadSection = () => {
  return (
    <section id="download" className="section bg-gradient-to-br from-orange-500 to-orange-700 text-white py-20">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block px-4 py-1 bg-white/20 rounded-full text-white text-sm font-semibold mb-4">
            MOBILE APP
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Download Our App</h2>
          <div className="w-20 h-1 bg-white mx-auto mb-6"></div>
          <p className="text-orange-100 max-w-3xl mx-auto">
            Get the DreamerX app on your mobile device and start earning points by watching ads. Available for both iOS and Android.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          {/* App Features */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-bold mb-6">App Features</h3>
            <ul className="space-y-4">
              <li className="flex items-start">
                <div className="bg-white p-1 rounded-full mr-3 mt-1">
                  <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Watch ads to earn points that can be redeemed for PKR</span>
              </li>
              <li className="flex items-start">
                <div className="bg-white p-1 rounded-full mr-3 mt-1">
                  <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Multiple ad packages to choose from based on your preferences</span>
              </li>
              <li className="flex items-start">
                <div className="bg-white p-1 rounded-full mr-3 mt-1">
                  <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Track your progress and see your points accumulate</span>
              </li>
              <li className="flex items-start">
                <div className="bg-white p-1 rounded-full mr-3 mt-1">
                  <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Session saving feature to resume from where you left off</span>
              </li>
              <li className="flex items-start">
                <div className="bg-white p-1 rounded-full mr-3 mt-1">
                  <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Subscription options available to bypass watching ads</span>
              </li>
              <li className="flex items-start">
                <div className="bg-white p-1 rounded-full mr-3 mt-1">
                  <svg className="w-4 h-4 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span>Top earners featured on the 25th of every month</span>
              </li>
            </ul>
          </motion.div>

          {/* Download Links */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="p-6 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg shadow-xl"
          >
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold mb-2">Get the App Now</h3>
              <p className="text-orange-100">Scan the QR code or click the download buttons below</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* iOS */}
              <div className="text-center p-4 bg-white bg-opacity-5 rounded-lg">
                <div className="flex justify-center mb-4">
                  {/* //<FaApple size={40} /> */}
                  <FaApple size={40} />
                </div>
                <h4 className="text-xl font-bold mb-4">Ios App</h4>

                {/* QR Code Placeholder */}
                <div className="w-32 h-32 mx-auto mb-4 bg-white p-2 rounded-lg">
                  <div className="w-full h-full flex items-center justify-center bg-orange-100 text-orange-500">
                    <FaQrcode size={80} />
                  </div>
                </div>

                <a
                 
                  className="block py-2 px-4 bg-black text-white rounded-lg hover:bg-gray-900 transition-colors"
                >
                  <div className="flex items-center justify-center">
                     <FaApple className="mr-2" />
                    <span>Coming Soon</span>
                  </div>
                </a>
              </div>

              {/* Android */}
              <div className="text-center p-4 bg-white bg-opacity-5 rounded-lg">
                <div className="flex justify-center mb-4">
                  <FaAndroid size={40} />
                </div>
                <h4 className="text-xl font-bold mb-4">Android App</h4>

                {/* QR Code Placeholder */}
                <div className="w-32 h-32 mx-auto mb-4 bg-white p-2 rounded-lg">
                  <div className="w-full h-full flex items-center justify-center bg-orange-100 text-orange-500">
                    <FaQrcode size={80} />
                  </div>
                </div>

                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <div className="flex items-center justify-center">
                    <FaAndroid className="mr-2" />
                    <span>Download Application</span>
                  </div>
                </a>
              </div>
            </div>

            <div className="mt-8 text-center text-sm text-orange-200">
              <p>* App store and Google Play are trademarks of Apple Inc. and Google LLC respectively.</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default DownloadSection; 
