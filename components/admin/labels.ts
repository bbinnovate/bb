import { PATH } from "@/lib/cms/paths";
import type { Doc } from "./store";

export const KINDS: Record<
  string,
  { one: string; many: string; path: string; about: string }
> = {
  page: { one: "page", many: "Pages", path: "/admin", about: "" },
  service: {
    one: "service",
    many: "Services",
    path: "/admin/list/service",
    about: "In the order the site shows them.",
  },
  case: {
    one: "case study",
    many: "Case studies",
    path: "/admin/list/case",
    about:
      "The order here also decides which one follows at the foot of each case.",
  },
  post: {
    one: "post",
    many: "Blog",
    path: "/admin/list/post",
    about:
      "Newest first, by date. A post with a date ahead goes out on that day.",
  },
  job: {
    one: "job",
    many: "Jobs",
    path: "/admin/list/job",
    about: "Hidden jobs stay here and leave the site.",
  },
  estimator: {
    one: "cost estimator",
    many: "Estimators",
    path: "/admin/list/estimator",
    about: "Questions, prices and the page around them.",
  },
};
const PAGE: Record<string, string> = {
  site: "Header, footer and contact",
  home: "Home",
  about: "About",
  services: "Services",
  servicePage: "Shared text on service pages",
  work: "Case studies",
  casePage: "Shared text on case studies",
  clients: "Clients",
  team: "Team",
  careers: "Careers",
  jobPage: "Shared text on job pages",
  blogs: "Blog",
  contact: "Contact",
  registration: "Client registration",
  estimate: "Investment estimate guide",
  estimatorPage: "Shared text on estimators",
  tools: "Tools",
  thanks: "Thank you",
  notFound: "Page not found",
  forms: "Form labels and messages",
  privacy: "Privacy policy",
  terms: "Terms & conditions",
  engagement: "Terms of engagement",
  adsPaid: "Ad page: performance marketing",
  adsSocial: "Ad page: social media",
  adsShared: "Shared parts of the ad pages",
};
/** The pages in the order the first screen lists them. */
export const GROUPS: [string, string[]][] = [
  [
    "Main pages",
    [
      "home",
      "about",
      "services",
      "work",
      "clients",
      "team",
      "careers",
      "blogs",
      "contact",
      "estimate",
      "registration",
      "tools",
    ],
  ],
  [
    "On every page",
    ["site", "forms", "servicePage", "casePage", "jobPage", "estimatorPage"],
  ],
  ["Ad landing pages", ["adsPaid", "adsSocial", "adsShared"]],
  [
    "Legal and system pages",
    ["privacy", "terms", "engagement", "thanks", "notFound"],
  ],
];
export const kindOf = (id: string) => id.split("__")[0];
export function titleOf(id: string, d?: Doc | null): string {
  const [k, ...r] = id.split("__"),
    rest = r.join("__");
  if (k == "page") return PAGE[rest] ?? rest;
  if (id == "list__teams") return "Teams";
  if (k == "list")
    return `Order of ${KINDS[rest.replace("order-", "")]?.many.toLowerCase() ?? "items"}`;
  return d?.title && k != "case" && k != "estimator"
    ? d.title
    : d?.client
      ? `${d.client}`
      : d?.name || `Untitled ${KINDS[k]?.one ?? ""}`;
}
/** Which page of the site shows a document. */
export function pathOf(id: string, docs: Record<string, Doc>): string {
  const [k, ...r] = id.split("__"),
    rest = r.join("__"),
    d = docs[id],
    first = (kind: string) => {
      const f = Object.keys(docs).find(
        (i) => kindOf(i) == kind && !docs[i]._deleted,
      );
      return f ? pathOf(f, docs) : "/";
    };
  if (k == "page")
    return (
      PATH[rest] ??
      (
        {
          site: "/",
          forms: PATH.contact,
          servicePage: first("service"),
          casePage: first("case"),
          jobPage: first("job"),
          estimatorPage: first("estimator"),
          adsShared: PATH.adsPaid,
        } as Record<string, string>
      )[rest] ??
      "/"
    );
  if (id == "list__teams") return PATH.careers;
  if (k == "list")
    return PATH[
      {
        "order-service": "services",
        "order-case": "work",
        "order-job": "careers",
      }[rest] ?? "home"
    ];
  if (!d) return "/";
  return k == "service"
    ? `/services/${d.slug}`
    : k == "case"
      ? `/work/${d.service}/${d.slug}`
      : k == "post"
        ? `/blogs/${d.slug}`
        : k == "job"
          ? `/join-our-team/${rest}`
          : k == "estimator"
            ? `/${d.slug}`
            : "/";
}
export const docAt = (path: string, docs: Record<string, Doc>) =>
  Object.keys(docs).find(
    (id) =>
      !["list"].includes(kindOf(id)) &&
      ![
        "page__site",
        "page__forms",
        "page__servicePage",
        "page__casePage",
        "page__jobPage",
        "page__estimatorPage",
        "page__adsShared",
      ].includes(id) &&
      pathOf(id, docs) == path,
  );

const SAY: Record<string, string> = {
  nav: "Top bar",
  type: "Short name, used in the estimate email",
  seo: "Search and sharing",
  board: "Station board",
  mr: "Marathi",
  hi: "Hindi",
  en: "English",
  train: "Next stop, as shown on the platform",
  light: "Time of day in the scene",
  props: "Things on the platform",
  intro: "Opening",
  href: "Goes to",
  src: "File",
  alt: "Description",
  did: "What we did",
  image: "Picture",
  images: "Pictures",
  hero: "Top of the page",
  offer: "What we do",
  names: "Client names",
  paintLabel: "Label above the brand box",
  painted: "After painting",
  scroll: "Button that scrolls down",
  named: "With a visitor’s brand",
  last: "Last hoarding",
  lastNamed: "Last hoarding with a brand",
  first: "Shown first",
  lead: "Lead post",
  night: "Night line",
  ai: "Bomb.AI",
  faq: "Questions",
  faqs: "Questions and answers",
  finalCta: "Closing section",
  cv: "CV",
  cvBig: "CV too big",
  cvType: "CV wrong type",
  gstin: "GSTIN",
  inSentence: "Name inside a sentence",
  auditName: "Name on the audit form",
  listImages: "Pictures on the Services page",
  dark: "Dark section",
  stops: "Stops on the route",
  tags: "Tags",
  ask: "Closing line",
  estimate: "Cost estimator",
  line: "One-line result",
  client: "Client",
  challenge: "The brief",
  steps: "How we did it",
  result: "The result",
  growth: "Growth chart",
  gallery: "Creatives",
  slug: "Web address",
  show: "Show on the site",
  immediate: "Immediate joining",
  team: "Team",
  blocks: "Text",
  cover: "Cover picture",
  category: "Category",
  date: "Date",
  phoneLink: "Phone for dialling",
  phone2: "Second phone",
  phone2Link: "Second phone for dialling",
  jobsPhoneLink: "Jobs phone for dialling",
  nextStation: "“Next station” line",
  askBar: "Closing buttons",
  onGold: "Logo on yellow",
  dark_logo: "Logo on white",
  logos: "Logos",
  eyebrow: "Small line above",
  titleHighlight: "Title, highlighted part",
  titleEnd: "Title, last part",
  plate: "Year",
  questionText: "Question",
  questionSubText: "Line under the question",
  customFields: "Extra questions at the end",
  isDependent: "Only ask after a certain answer",
  whyUs: "Why us",
  orderPopup: "Order pop-ups",
  amount: "Amount added to the counter",
  amountText: "Amount as shown",
  ratingText: "Rating line",
  tally: "Totals line",
  soon: "Note below",
  note: "Note",
  emailWrong: "Email looks wrong",
  phoneWrong: "Phone looks wrong",
  required: "Must be answered",
  inputType: "Kind of answer",
  why: "Why this matters",
  subtitle: "Small text",
  skip: "Skip link (screen readers)",
};
export const say = (k: string) =>
  SAY[k] ??
  (/^\d+$/.test(k)
    ? `${+k + 1}`
    : k
        .replace(/([a-z])([A-Z\d])/g, "$1 $2")
        .toLowerCase()
        .replace(/^./, (c) => c.toUpperCase()));
export const HINT: Record<string, string> = {
  phoneLink: "With +91 and no spaces",
  phone2: "Only on the Contact page. Leave empty to hide it",
  phone2Link: "With +91 and no spaces",
  jobsPhoneLink: "With +91 and no spaces",
  inSentence: "As in “See how we do web development”",
  first: "These lead the page, in this order. The rest follow.",
  lead: "Leads the blog when nothing has been posted in the last 200 days.",
  painted: "[words](link) makes a link",
  train: "Usually the next page",
  props: "",
  listImages: "The first two are used",
  named: "{brand} is where the visitor’s brand goes",
  price: "Numbers only. Leave empty for “On request”",
};
export const where = (path: string) =>
  path
    .split(".")
    .filter((k) => !/^\d+$/.test(k))
    .slice(0, 2)
    .map(say)
    .join(", ");
export const when = (t?: number) => {
  if (!t) return "";
  const m = (Date.now() - t) / 6e4;
  return m < 1
    ? "just now"
    : m < 60
      ? `${Math.floor(m)} min ago`
      : m < 1440
        ? `${Math.floor(m / 60)} h ago`
        : new Date(t).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          });
};
