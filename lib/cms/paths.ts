// Where each record shows on the site. Shared by the pages, the CMS and its preview.
export const PATH: Record<string, string> = {
  home: "/",
  about: "/aboutus",
  services: "/services",
  work: "/work",
  clients: "/clients",
  team: "/teams",
  careers: "/join-our-team",
  blogs: "/blogs",
  contact: "/contactus",
  registration: "/client-registration",
  estimate: "/investment-estimate-guide",
  tools: "/tools",
  thanks: "/thank-you",
  notFound: "/no-such-page",
  privacy: "/privacy",
  terms: "/terms",
  engagement: "/terms-of-engagement",
  adsPaid: "/paid-marketing",
  adsSocial: "/social-media-marketing",
};
// The order the "next station" link follows at the foot of each page.
const LINE = [
  "about",
  "services",
  "work",
  "clients",
  "team",
  "careers",
  "estimate",
  "contact",
] as const;
export type Stop = (typeof LINE)[number];
export const after = (id: Stop): Stop =>
  LINE[(LINE.indexOf(id) + 1) % LINE.length];
