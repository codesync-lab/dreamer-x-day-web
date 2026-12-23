'use client';
import { useEffect } from 'react';
import { scrollToAnchor } from './site/anchor';

/** Home page only: on arrival with a #hash (e.g. footer "/#contact" from
 *  /terms), align the target and hold it while the page settles. */
export default function AnchorSettle() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) scrollToAnchor(id, false);
  }, []);
  return null;
}
