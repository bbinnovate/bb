export type Img = { src: string; alt: string; w?: number; h?: number };
export type Link = { label: string; href: string };
export type Light = "day" | "dusk" | "night";
export type Prop =
  "bench" | "stall" | "bookstall" | "letterbox" | "indicator" | "dabba";
/** The station board at the top of a page: its name in English, Marathi and Hindi, and the scene around it. */
export type Board = {
  name: string;
  mr: string;
  hi: string;
  light: Light;
  props: Prop[];
};
export type Seo = { title: string; description: string; image: Img };
export type Step = { title: string; text: string };

export type Case = {
  _id: string;
  service: string;
  slug: string;
  client: string;
  line: string;
  title: string;
  light: Light;
  hero: Img;
  challenge: string[];
  steps: Step[];
  result: string[];
  growth: { label: string; value: number }[];
  gallery: Img[];
  seo: Seo;
};
export type Service = {
  _id: string;
  slug: string;
  name: string;
  inSentence: string;
  board: Board;
  headline: string;
  intro: string;
  statement: Step;
  stops: (Step & { tags: string[] })[];
  dark: boolean;
  images: Img[];
  listImages: Img[];
  ask: string;
  estimate: string;
  seo: Seo;
};

/** One piece of a blog post or job description. */
export type Block =
  | { type: "paragraph" | "header" | "raw"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "image"; image: Img; caption: string }
  | { type: "video"; url: string };
export type Post = {
  _id: string;
  title: string;
  slug: string;
  category: string;
  cover: Img;
  date: string;
  show: boolean;
  blocks: Block[];
};
export type Job = {
  _id: string;
  title: string;
  team: string;
  immediate: boolean;
  show: boolean;
  slug: string;
  blocks: Block[];
};
export type Team = { name: string; slug: string };

export type Question = {
  questionText: string;
  questionSubText: string;
  type: string;
  isDependent: boolean;
  dependentOn: { questionIndex: number; optionIndex: number }[];
  options: { title: string; subtitle: string; price: string }[];
};
export type Extra = {
  id: string;
  label: string;
  question: string;
  placeholder: string;
  inputType: string;
  required: boolean;
  visibility: { mode: string; questionIndex?: number; optionIndex?: number };
};
export type Estimator = {
  _id: string;
  slug: string;
  name: string;
  auditName: string;
  service: string;
  title: string;
  note: string;
  why: Step;
  problem: {
    title: string;
    text: string;
    badTitle: string;
    bad: string[];
    goodTitle: string;
    good: string[];
  };
  process: { title: string; text: string; steps: Step[] };
  questions: Question[];
  customFields: Extra[];
  faqs: { question: string; answer: string }[];
  testimonials: { quote: string; name: string }[];
  seo: Seo;
};
