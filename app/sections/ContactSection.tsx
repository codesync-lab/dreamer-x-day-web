'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaMapMarkerAlt, FaPhone, FaEnvelope, FaFacebook, FaInstagram, FaQuora } from 'react-icons/fa';
import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONE, SOCIAL_LINKS } from '../helpers/constants';
import { insertCollection } from "@/app/firebase/insertCollection";
import { Section, SectionHeading, CARD } from '../components/site/ui';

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

  // Restyled onto the shared kit; the form logic above is unchanged.
  const field = (hasError: boolean) =>
    `w-full rounded-xl border bg-field px-4 py-2.5 text-fg placeholder-subtle ${hasError ? 'border-danger' : 'border-field-line'}`;
  const label = 'mb-1.5 block text-sm font-medium text-fg-soft';
  const errorText = 'mt-1 text-sm text-danger-ink';

  const socials = [
    { href: SOCIAL_LINKS.facebook, label: 'DreamerxDay on Facebook', Icon: FaFacebook },
    { href: SOCIAL_LINKS.instagram, label: 'DreamerxDay on Instagram', Icon: FaInstagram },
    { href: SOCIAL_LINKS.quora, label: 'DreamerxDay on Quora', Icon: FaQuora },
  ];

  return (
    <Section id="contact" tone="canvas">
      <SectionHeading
        eyebrow="Contact"
        title="Talk to support"
        intro={<p>Questions about your account, a payout or the app? Send us a message and include your registered email.</p>}
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className={CARD}>
          <h3 className="mb-5 text-xl font-semibold text-fg">Send a message</h3>

          {submitSuccess && (
            <div className="mb-5 rounded-xl bg-success-soft p-4 text-success-ink" role="status">
              Thank you for your message! We&apos;ll get back to you soon.
            </div>
          )}
          {submitError && (
            <div className="mb-5 rounded-xl bg-danger-soft p-4 text-danger-ink" role="alert">
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className={label}>Name</label>
              <input id="name" type="text" autoComplete="name" className={field(!!errors.name)} placeholder="Your name"
                {...register('name', { required: 'Name is required' })} />
              {errors.name && <p className={errorText}>{errors.name.message}</p>}
            </div>
            <div>
              <label htmlFor="email" className={label}>Email</label>
              <input id="email" type="email" autoComplete="email" className={field(!!errors.email)} placeholder="Your registered email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' },
                })} />
              {errors.email && <p className={errorText}>{errors.email.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="subject" className={label}>Subject</label>
              <input id="subject" type="text" className={field(!!errors.subject)} placeholder="What is it about?"
                {...register('subject', { required: 'Subject is required' })} />
              {errors.subject && <p className={errorText}>{errors.subject.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className={label}>Message</label>
              <textarea id="message" rows={5} className={field(!!errors.message)} placeholder="Your message"
                {...register('message', { required: 'Message is required' })} />
              {errors.message && <p className={errorText}>{errors.message.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-primary px-5 py-3 text-base font-semibold text-cta-ink transition-colors hover:bg-primary-hover disabled:opacity-70 sm:w-auto"
              >
                {isSubmitting ? 'Sending...' : 'Send message'}
              </button>
            </div>
          </form>
        </div>

        <div className={`${CARD} space-y-6`}>
          <h3 className="text-xl font-semibold text-fg">Other ways to reach us</h3>
          <ul className="space-y-4">
            {[
              { Icon: FaEnvelope, k: 'Email', v: <a href={`mailto:${CONTACT_EMAIL}`} className="break-all text-fg hover:text-primary-ink">{CONTACT_EMAIL}</a> },
              { Icon: FaPhone, k: 'Phone', v: <span className="text-fg">{CONTACT_PHONE}</span> },
              { Icon: FaMapMarkerAlt, k: 'Office', v: <span className="text-fg">{CONTACT_ADDRESS}</span> },
            ].map(({ Icon, k, v }) => (
              <li key={k} className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-ink">
                  <Icon aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-muted">{k}</p>
                  <div className="text-base">{v}</div>
                </div>
              </li>
            ))}
          </ul>

          <div>
            <p className="mb-2 text-sm text-muted">Business hours (PKT)</p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="text-muted">Mon to Fri</dt><dd className="text-fg">9:00 AM to 6:00 PM</dd>
              <dt className="text-muted">Saturday</dt><dd className="text-fg">10:00 AM to 4:00 PM</dd>
              <dt className="text-muted">Sunday</dt><dd className="text-fg">Closed</dd>
            </dl>
          </div>

          <div>
            <p className="mb-2 text-sm text-muted">Follow us</p>
            <div className="flex gap-3">
              {socials.map(({ href, label: l, Icon }) => (
                <a key={l} href={href} aria-label={l} target="_blank" rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-fg-soft hover:bg-raised hover:text-primary-ink">
                  <Icon aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
};

export default ContactSection;
