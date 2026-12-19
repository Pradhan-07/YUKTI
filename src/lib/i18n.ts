export type UILanguage = 'English' | 'Hindi';

export const UI_STRINGS = {
  English: {
    navBatches: 'Batches',
    navMentorship: 'Mentorship',
    navTestSeries: 'Test series',
    navPricing: 'Pricing',
    navBlog: 'Blog',
    navFree: 'Free resources',
    login: 'Log in',
    signup: 'Sign up',
    heroExploreBatches: 'Explore batches',
    heroExploreMentors: 'Explore mentors',
    heroSub: 'Structured subject batches from independent educator collectives, paired with a separate 1-on-1 mentorship track.',
    buyNow: 'Buy now',
    addToCart: 'Add to cart',
    checkoutTitle: 'Checkout',
    loginTitle: 'Welcome to Yukti IAS',
    getOtp: 'Get OTP',
  },
  Hindi: {
    navBatches: 'बैच',
    navMentorship: 'मेंटरशिप',
    navTestSeries: 'टेस्ट सीरीज़',
    navPricing: 'शुल्क',
    navBlog: 'ब्लॉग',
    navFree: 'मुफ़्त संसाधन',
    login: 'लॉग इन',
    signup: 'साइन अप',
    heroExploreBatches: 'बैच देखें',
    heroExploreMentors: 'मेंटर देखें',
    heroSub: 'स्वतंत्र शिक्षकों के विषय-वार बैच और अलग 1-on-1 मेंटरशिप मार्गदर्शन।',
    buyNow: 'अभी खरीदें',
    addToCart: 'कार्ट में जोड़ें',
    checkoutTitle: 'चेकआउट',
    loginTitle: 'युक्ति IAS में आपका स्वागत है',
    getOtp: 'OTP प्राप्त करें',
  },
} as const;

export function getStrings(lang: UILanguage) {
  return UI_STRINGS[lang] ?? UI_STRINGS.English;
}
