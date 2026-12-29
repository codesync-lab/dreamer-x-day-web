'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaPhone, FaEnvelope, FaFacebook, FaInstagram, FaQuora } from 'react-icons/fa';
import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_LINKS } from '../helpers/constants';
import { insertCollection } from "@/app/firebase/insertCollection";

type FormData = {
 name: string;
  email: string;
  subject: string;
  message: string;
};

const SUBMIT_TIMEOUT_MS = 15000;

const ContactSection = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>();
  
  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    setSubmitError('');
    
    try {
      // Add timestamp to the form data
      const formDataWithTimestamp = {
        ...data,
        createdAt: new Date().toISOString()
      };

      // Insert into Firestore. addDoc only settles when the server confirms,
      // so with no connection it never settles and the button sat on
      // "Sending..." forever. Give up waiting after SUBMIT_TIMEOUT_MS and say so.
      // (Firestore may still deliver the queued write later, hence the wording.)
      const result = await Promise.race([
        insertCollection('ContactUs', formDataWithTimestamp),
        new Promise<{ success: false; error: string }>((resolve) =>
          setTimeout(() => resolve({
            success: false,
            error: `We could not confirm your message was sent. Check your connection and try again, or email ${CONTACT_EMAIL}.`,
          }), SUBMIT_TIMEOUT_MS)),
      ]);
      
      if (!result.success) {
        throw new Error(result.error || 'Failed to submit form');
      }

      setSubmitSuccess(true);
      reset();
      
      // Reset success message after 5 seconds
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 5000);
    } catch (error: any) {
      console.error('Submission error:', error);
      setSubmitError(error.message || 'An error occurred while sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section bg-section py-20">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-block bg-primary-soft text-primary-ink px-4 py-1 rounded-full text-sm font-medium mb-4">
            CONTACT
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Contact Us</h2>
          <div className="w-20 h-1 bg-primary mx-auto mb-6"></div>
          <p className="text-muted max-w-3xl mx-auto">
            Have questions about DreamerxDay? Reach out to us and our team will get back to you as soon as possible.
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mt-12">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="bg-surface p-6 rounded-lg shadow-md">
              <h3 className="text-2xl font-bold mb-6">Send Us a Message</h3>
              
              {submitSuccess && (
                <div className="mb-6 p-4 bg-success-soft text-success-ink rounded-md" role="status">
                  Thank you for your message! We'll get back to you soon.
                </div>
              )}
              
              {submitError && (
                <div className="mb-6 p-4 bg-danger-soft text-danger-ink rounded-md" role="alert">
                  {submitError}
                </div>
              )}
              <form onSubmit={handleSubmit(onSubmit)}>
  {/* Name Field */}
  <div className="mb-4">
    <label htmlFor="name" className="block text-fg-soft font-medium mb-2">Name</label>
    <input
      type="text"
      id="name"
      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-fg bg-field placeholder-subtle ${errors.name ? 'border-danger' : 'border-field-line'}`}
      placeholder="Your name"
      {...register('name', { required: 'Name is required' })}
    />
    {errors.name && (
      <p className="text-danger text-sm mt-1">{errors.name.message}</p>
    )}
  </div>
  
  {/* Email Field */}
  <div className="mb-4">
    <label htmlFor="email" className="block text-fg-soft font-medium mb-2">Email</label>
    <input
      type="email"
      id="email"
      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-fg bg-field placeholder-subtle ${errors.email ? 'border-danger' : 'border-field-line'}`}
      placeholder="Your email address"
      {...register('email', { 
        required: 'Email is required',
        pattern: {
          value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
          message: 'Invalid email address'
        }
      })}
    />
    {errors.email && (
      <p className="text-danger text-sm mt-1">{errors.email.message}</p>
    )}
  </div>
  
  {/* Subject Field */}
  <div className="mb-4">
    <label htmlFor="subject" className="block text-fg-soft font-medium mb-2">Subject</label>
    <input
      type="text"
      id="subject"
      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-fg bg-field placeholder-subtle ${errors.subject ? 'border-danger' : 'border-field-line'}`}
      placeholder="Subject of your message"
      {...register('subject', { required: 'Subject is required' })}
    />
    {errors.subject && (
      <p className="text-danger text-sm mt-1">{errors.subject.message}</p>
    )}
  </div>
  
  {/* Message Field */}
  <div className="mb-6">
    <label htmlFor="message" className="block text-fg-soft font-medium mb-2">Message</label>
    <textarea
      id="message"
      rows={5}
      className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-fg bg-field placeholder-subtle ${errors.message ? 'border-danger' : 'border-field-line'}`}
      placeholder="Your message"
      {...register('message', { required: 'Message is required' })}
    ></textarea>
    {errors.message && (
      <p className="text-danger text-sm mt-1">{errors.message.message}</p>
    )}
  </div>
  
  {/* Submit Button */}
  <button
    type="submit"
    className="w-full bg-primary hover:bg-primary-hover text-on-primary font-medium py-3 px-4 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-surface disabled:opacity-70"
    disabled={isSubmitting}
  >
    {isSubmitting ? 'Sending...' : 'Send Message'}
  </button>
</form>
            </div>
          </motion.div>
          
          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <div className="bg-surface-alt p-6 rounded-lg shadow-md h-full">
              <h3 className="text-2xl font-bold mb-6">Contact Information</h3>
              
              <div className="space-y-6">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-primary-soft rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <FaMapMarkerAlt className="text-primary text-xl" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">Our Location</h4>
                    <p className="text-muted">{CONTACT_ADDRESS}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-primary-soft rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <FaPhone className="text-primary text-xl" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">Phone Number</h4>
                    <p className="text-muted">{CONTACT_PHONE}</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-primary-soft rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                    <FaEnvelope className="text-primary text-xl" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg mb-1">Email Address</h4>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="text-muted hover:text-primary-ink break-all">{CONTACT_EMAIL}</a>
                  </div>
                </div>
              </div>
              
              <div className="mt-10">
                <h4 className="font-bold text-lg mb-4">Follow Us</h4>
                <div className="flex space-x-4">
                  <a href={SOCIAL_LINKS.facebook} aria-label="DreamerxDay on Facebook" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-primary text-on-primary rounded-full flex items-center justify-center hover:bg-primary-hover transition-colors">
                    <FaFacebook />
                  </a>
                  <a href={SOCIAL_LINKS.instagram} aria-label="DreamerxDay on Instagram" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-primary text-on-primary rounded-full flex items-center justify-center hover:bg-primary-hover transition-colors">
                    <FaInstagram />
                  </a>
                  <a href={SOCIAL_LINKS.quora} aria-label="DreamerxDay on Quora" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-primary text-on-primary rounded-full flex items-center justify-center hover:bg-primary-hover transition-colors">
                    <FaQuora />
                  </a>
                </div>
              </div>
              
              <div className="mt-10">
                <h4 className="font-bold text-lg mb-4">Business Hours</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted">Monday - Friday:</span>
                    <span className="font-medium">9:00 AM - 6:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Saturday:</span>
                    <span className="font-medium">10:00 AM - 4:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Sunday:</span>
                    <span className="font-medium">Closed</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;