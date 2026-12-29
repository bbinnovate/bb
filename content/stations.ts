// Every page on the site is a stop on the line. The board carries the name in
// Marathi, English and Hindi, the way platform boards in Mumbai do.
export type Light = 'day' | 'dusk' | 'night';
export type Prop = 'bench' | 'stall' | 'bookstall' | 'letterbox' | 'indicator' | 'dabba';
export type Station = { href: string; name: string; mr: string; hi: string; light: Light; props: Prop[] };

export const STATIONS = {
  about: { href: '/aboutus', name: 'About us', mr: 'आमच्याबद्दल', hi: 'हमारे बारे में', light: 'day', props: ['bench', 'dabba'] },
  services: { href: '/services', name: 'Services', mr: 'सेवा', hi: 'सेवाएँ', light: 'day', props: ['stall', 'bench'] },
  work: { href: '/work', name: 'Our work', mr: 'आमचं काम', hi: 'हमारा काम', light: 'dusk', props: ['bench'] },
  clients: { href: '/clients', name: 'Clients', mr: 'आमचे ग्राहक', hi: 'हमारे ग्राहक', light: 'day', props: ['bench', 'stall'] },
  team: { href: '/teams', name: 'Team', mr: 'आमची टीम', hi: 'हमारी टीम', light: 'dusk', props: ['dabba', 'bench'] },
  careers: { href: '/join-our-team', name: 'Careers', mr: 'करिअर', hi: 'करियर', light: 'night', props: ['indicator', 'bench'] },
  blogs: { href: '/blogs', name: 'Blogs', mr: 'ब्लॉग', hi: 'ब्लॉग', light: 'day', props: ['bookstall', 'bench'] },
  contact: { href: '/contactus', name: 'Contact', mr: 'संपर्क', hi: 'संपर्क', light: 'day', props: ['letterbox', 'bench'] },
  registration: { href: '/client-registration', name: 'Client registration', mr: 'ग्राहक नोंदणी', hi: 'ग्राहक पंजीकरण', light: 'dusk', props: ['bench', 'letterbox'] },
  estimate: { href: '/investment-estimate-guide', name: 'Cost estimator', mr: 'खर्चाचा अंदाज', hi: 'खर्च का अनुमान', light: 'day', props: ['indicator', 'bench'] },
  privacy: { href: '/privacy', name: 'Privacy policy', mr: 'गोपनीयता धोरण', hi: 'गोपनीयता नीति', light: 'day', props: ['bench'] },
  terms: { href: '/terms', name: 'Terms', mr: 'अटी व शर्ती', hi: 'नियम व शर्तें', light: 'day', props: ['bench'] },
  thanks: { href: '/thank-you', name: 'Thank you', mr: 'धन्यवाद', hi: 'धन्यवाद', light: 'dusk', props: ['stall'] },
  tools: { href: '/tools', name: 'Free tools', mr: 'टूल्स', hi: 'टूल्स', light: 'day', props: ['bench', 'dabba'] },
  lost: { href: '/', name: 'Wrong platform', mr: 'चुकीचा प्लॅटफॉर्म', hi: 'गलत प्लेटफ़ॉर्म', light: 'night', props: ['bench', 'dabba'] },
  'website-development': { href: '/services/website-development', name: 'Web development', mr: 'वेब डेव्हलपमेंट', hi: 'वेब डेवलपमेंट', light: 'day', props: ['bench'] },
  'design-branding': { href: '/services/design-branding', name: 'Design & branding', mr: 'डिझाइन व ब्रँडिंग', hi: 'डिज़ाइन व ब्रांडिंग', light: 'dusk', props: ['stall'] },
  'performance-marketing': { href: '/services/performance-marketing', name: 'Performance marketing', mr: 'परफॉर्मन्स मार्केटिंग', hi: 'परफ़ॉर्मेंस मार्केटिंग', light: 'night', props: ['indicator'] },
  'social-media-marketing': { href: '/services/social-media-marketing', name: 'Social media', mr: 'सोशल मीडिया', hi: 'सोशल मीडिया', light: 'dusk', props: ['bench', 'dabba'] },
  'seo-services': { href: '/services/seo-services', name: 'SEO', mr: 'एसईओ', hi: 'एसईओ', light: 'day', props: ['indicator', 'bench'] },
  'geo-services': { href: '/services/geo-services', name: 'GEO', mr: 'जीईओ', hi: 'जीईओ', light: 'night', props: ['bench'] },
  seo: { href: '/seo', name: 'SEO cost', mr: 'एसईओ खर्च', hi: 'एसईओ का खर्च', light: 'day', props: ['bench'] },
  'performance-marketing-services': { href: '/performance-marketing-services', name: 'Ads cost', mr: 'जाहिरात खर्च', hi: 'विज्ञापन का खर्च', light: 'day', props: ['bench'] },
  'social-media-management': { href: '/social-media-management', name: 'Social cost', mr: 'सोशल मीडिया खर्च', hi: 'सोशल मीडिया का खर्च', light: 'day', props: ['bench'] },
  'website-development-services': { href: '/website-development-services', name: 'Website cost', mr: 'वेबसाइट खर्च', hi: 'वेबसाइट का खर्च', light: 'day', props: ['bench'] }
} satisfies Record<string, Station>;

export type StationId = keyof typeof STATIONS;

// The order the "next station" link follows at the foot of each page.
export const LINE: StationId[] = ['about', 'services', 'work', 'clients', 'team', 'careers', 'estimate', 'contact'];
export const after = (id: StationId): StationId => LINE[(LINE.indexOf(id) + 1) % LINE.length];

// The words the train announces before every stop: पुढील स्टेशन, अगला स्टेशन, next station.
export const NEXT = { mr: 'पुढील स्टेशन', hi: 'अगला स्टेशन' };
