import { FaChevronDown } from 'react-icons/fa';
import { faqs, FAQ_CATEGORIES } from '../helpers/faqs';
import { Section, SectionHeading } from '../components/site/ui';

/**
 * #faq. Rendered on the server from helpers/faqs.ts, the same list the
 * FAQPage JSON-LD in app/layout.tsx is generated from, so the structured data
 * always matches questions that are in the page's HTML (the old version
 * rendered client-side behind a search box, so crawlers saw none of them).
 * Native <details> gives an accessible accordion with no JS.
 */
export default function FAQSection() {
  return (
    <Section id="faq" tone="section">
      <SectionHeading
        eyebrow="FAQ"
        title="Questions people ask"
        intro={
          <p>
            Can&apos;t find your answer? <a href="#contact" className="font-semibold text-primary-ink underline-offset-2 hover:underline">Contact support</a>.
          </p>
        }
      />
      <div className="mx-auto max-w-3xl space-y-10">
        {FAQ_CATEGORIES.map((cat) => {
          const items = faqs.filter((f) => f.category === cat.id);
          if (items.length === 0) return null;
          return (
            <div key={cat.id}>
              <h3 className="mb-3 text-lg font-semibold text-fg">{cat.name}</h3>
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {items.map((faq) => (
                  <li key={faq.id}>
                    <details className="group" id={`faq-${faq.id}`}>
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-medium text-fg hover:bg-raised [&::-webkit-details-marker]:hidden">
                        <span>{faq.question}</span>
                        <FaChevronDown className="shrink-0 text-subtle transition-transform group-open:rotate-180" aria-hidden />
                      </summary>
                      <p className="px-5 pb-5 text-base leading-relaxed text-muted">{faq.answer}</p>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
