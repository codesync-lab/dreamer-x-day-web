// FAQ content, shared by the on-page FAQ (sections/FAQSection.tsx) and the
// FAQPage JSON-LD in app/layout.tsx. Google requires FAQPage structured data to
// match questions visible on the page; the layout used to declare three
// questions that appeared nowhere on the site. One list keeps them in step.

export type FAQ = {
  id: number;
  question: string;
  answer: string;
  category: string;
};

export const faqs: FAQ[] = [
  {
    id: 1,
    question: 'What is DreamerxDay?',
    answer: 'DreamerxDay (DxD) is a free Android app that rewards you for your time and attention. You earn points by watching ads and completing simple in-app tasks, and those points can be redeemed for PKR. There is nothing to buy and no investment is required to start.',
    category: 'general'
  },
  {
    id: 2,
    question: 'Where can I get DreamerxDay?',
    answer: 'DreamerxDay is available as an Android app on the Google Play Store. An iOS version is not released yet. This website is for information, announcements and support — earning happens in the app.',
    category: 'general'
  },
  {
    id: 3,
    question: 'How do I create an account?',
    answer: 'Install the app from the Google Play Store and sign up inside it. Your account, points and redemption history all live in the app; there is no separate website registration to complete.',
    category: 'registration'
  },
  {
    id: 4,
    question: 'What\'s included in the different packages?',
    answer: 'Each package offers a different number of ad opportunities that refresh at different intervals — some daily, some less often — and premium packages offer more ads per refresh. You can see every package, its ad count and its refresh rate in the Packages section of this site and in the app.',
    category: 'registration'
  },
  {
    id: 5,
    question: 'Is there an age requirement to participate?',
    answer: 'You must be at least 18 years old to use DreamerxDay. This matches our Terms & Conditions, and accounts found to belong to under-18 users may be closed.',
    category: 'participation'
  },
  {
    id: 7,
    question: 'How are top earners selected?',
    answer: 'Top earners are recognized based on points earned by completing tasks (watching ads, games, and referrals). Our team reviews activity for fairness, and featured earners may appear on the Hall of Fame. Rewards are credited as points that can be redeemed for PKR once you meet the minimum redemption threshold.',
    category: 'participation'
  },
  {
    id: 12,
    question: 'What happens if I encounter technical issues?',
    answer: 'If the app misbehaves, first make sure you are on the latest version from the Google Play Store and that you have a working connection. If the problem persists, contact our support team through the Contact section of this site with your registered email so we can look up your account.',
    category: 'technical'
  },
  {
    id: 13,
    question: 'How will I be notified about my rewards?',
    answer: 'You will be notified only inside the mobile app or when you log in on this website. You can also check the Top Earners section in the app or on this site to confirm.',
    category: 'rewards'
  },
  {
    id: 14,
    question: 'What is required for claiming rewards?',
    answer: 'Incase of any issue or claiming rewards, users are required to share National identity card (NIC) and registered number (same as given for app) for verification.',
    category: 'rewards'
  },
  {
    id: 15,
    question: 'How can I protect myself from potential scams?',
    answer: 'DreamerxDay never calls nor text its users for rewards, but they will only be notified through our platforms i.e (app/website). We never ask our users to pay any type of amount to claim their reward and we will not be responsible for any scam by texts or calls.',
    category: 'rewards'
  },
  {
    id: 16,
    question: 'Are there any taxes or charges on claiming rewards?',
    answer: 'As we are here to bring equal opportunities for everyone, we are not asking for any type of hidden charges/tax etc. All type of taxes and charges are paid by DreamerxDay so that our user feel hassle free after he/she claim their rewards and enjoy the gift 🎁 without paying any amount.',
    category: 'rewards'
  }
];
