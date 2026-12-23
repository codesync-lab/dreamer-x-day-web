import { FaGooglePlay } from 'react-icons/fa';
import { PLAY_STORE_URL } from '../helpers/constants';
import { Section, ButtonLink, CARD } from '../components/site/ui';

/**
 * #download. One action (Google Play) plus the QR for people reading the site
 * on a laptop. iOS is not released, so it is a plain line of text rather than
 * a fake store card. The old section was a full orange gradient with
 * hardcoded orange-100/green-600 text colours that ignored the theme.
 * The QR (public/images/play-store-qr.svg) encodes PLAY_STORE_URL.
 */
export default function DownloadSection() {
  return (
    <Section id="download" tone="canvas">
      <div className={`${CARD} grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[1fr_auto]`}>
        <div className="text-center md:text-left">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary-ink">Download</p>
          <h2 className="text-3xl md:text-4xl font-bold leading-tight text-fg">Get DreamerxDay on Android</h2>
          <p className="mt-4 max-w-xl text-base md:text-lg leading-relaxed text-muted mx-auto md:mx-0">
            Free to download from Google Play. Your account, points and payout history all live in the
            app. An iOS version is not available yet.
          </p>
          <div className="mt-6 flex justify-center md:justify-start">
            <ButtonLink href={PLAY_STORE_URL} external>
              <FaGooglePlay aria-hidden /> Get it on Google Play
            </ButtonLink>
          </div>
        </div>
        <figure className="mx-auto text-center">
          {/* White plate in both themes: a QR needs dark-on-light to scan. */}
          <div className="rounded-2xl border border-line bg-white p-3">
            <img
              src="./images/play-store-qr.svg"
              alt="QR code that opens DreamerxDay on Google Play"
              width={144}
              height={144}
              loading="lazy"
              className="block h-36 w-36"
            />
          </div>
          <figcaption className="mt-2 text-sm text-subtle">Scan with your phone camera</figcaption>
        </figure>
      </div>
      <p className="mt-4 text-center text-xs text-subtle">
        Google Play and the Google Play logo are trademarks of Google LLC.
      </p>
    </Section>
  );
}
