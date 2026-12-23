'use client';
import Header from '../components/Header';
import Footer from '../components/Footer';
import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main className="w-full py-10 px-4 text-left">
        <h1 className="text-3xl font-bold mb-6 mt-20">Privacy Policy</h1>

        <p className="mb-4">
          This Privacy Policy explains how DreamerxDay collects, uses, and protects
          your personal information.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-2">1. Information We Collect</h2>
        <p className="mb-4">
          We collect information such as your name, phone number, email, and app usage data.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-2">2. How We Use Your Information</h2>
        <p className="mb-4">
          Your data helps us provide services, improve features, and maintain security.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-2">3. Data Sharing</h2>
        <p className="mb-4">
          We do not sell user data. It may be shared with trusted service providers.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-2">4. Data Security</h2>
        <p className="mb-4">
          We apply industry-standard security to prevent unauthorized access.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-2">5. Your Rights</h2>
        <p className="mb-4">
          You may request data deletion or correction via email:
          <br />
          <strong>dreamerxday@gmail.com</strong>
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-2">6. Cookies</h2>
        <p className="mb-4">
          Cookies improve user experience. You can disable them, but some features may not work.
        </p>

        <h2 className="text-xl font-semibold mt-6 mb-2">7. Changes to This Policy</h2>
        <p className="mb-4">
          Changes may be made and will be posted here.
        </p>
      </main>
      <Footer />
    </>
  );
}
