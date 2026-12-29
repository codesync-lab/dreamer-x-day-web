import Header from './components/Header';
import Footer from './components/Footer';
import { CONTAINER } from './components/site/ui';

// The site's own 404 (exported as out/404.html). Next's default one has no
// header, no footer and no way back, and ignores the site theme.
export default function NotFound() {
  return (
    <>
      <Header />
      <main className="bg-canvas pt-32 pb-24 md:pt-40">
        <div className={`${CONTAINER} text-center`}>
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary-ink">404</p>
          <h1 className="text-3xl md:text-4xl font-bold text-fg">This page could not be found</h1>
          <p className="mx-auto mt-4 max-w-xl text-base md:text-lg text-muted">
            The link may be old or mistyped.
          </p>
          <a
            href="/"
            className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-primary px-5 py-3 text-base font-semibold text-on-primary hover:bg-primary-hover"
          >
            Go to the home page
          </a>
        </div>
      </main>
      <Footer />
    </>
  );
}
