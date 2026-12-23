 const COLORS = {
    cyan: "#00BCD4",
    pink: "#E91E63",
    orange: "#FF9800",
    blueGrey: "#607D8B",
    green: "#4CAF50",
    indigo: "#3F51B5",
    purple: "#9C27B0",
    deepOrange: "#FF5722",
    lightGrey:"#f5f5f5",
    ligthOrange:"#FFD8C7"
};

export const PLAY_STORE_URL =
  'https://play.google.com/store/apps/details?id=com.dxd.rewards&hl=en';

/**
 * Single source of truth for how we are contacted and found.
 *
 * Four different support addresses used to be hardcoded across the footer,
 * the contact section, the privacy policy and the FAQ; only this mailbox is
 * real. The social URLs are the handles declared in the JSON-LD in
 * app/layout.tsx — the footer and contact section previously linked to bare
 * facebook.com / twitter.com / instagram.com / youtube.com homepages. There
 * is no DreamerxDay X/Twitter or YouTube account, so neither is listed.
 */
export const CONTACT_EMAIL = 'dreamerxday@gmail.com';
export const CONTACT_PHONE = '+923479620863';
export const CONTACT_ADDRESS =
  'Office# LG2 Imperial Shopping Centre, Block D, Civic Centre Phase 4, Islamabad';

export const SOCIAL_LINKS = {
  facebook: 'https://www.facebook.com/share/1Cn4n96zaP/',
  instagram:
    'https://www.instagram.com/dreamerxday_official?igsh=MTF5bW8yeDI5bmY0aA==',
  quora: 'https://www.quora.com/profile/Dreamerxday',
};

export default COLORS;
