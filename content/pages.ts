// Every word and picture on the site's own pages, as it stood when the CMS was built.
// /admin edits these: what it publishes is kept in Firestore and laid over this file, so the
// site still builds and runs from here when nothing has been changed yet.
//
// In any text: [words](link) makes a link, **words** makes bold, and {email} {phone} {jobsEmail}
// {jobsPhone} print the contact details set once under "Header, footer and contact".
import legal from "@/content/legal.json";
import type { Board, Img, Light, Link, Prop } from "@/lib/cms/types";

const board = (
  name: string,
  mr: string,
  hi: string,
  light: Light,
  ...props: Prop[]
): Board => ({ name, mr, hi, light, props });
const pic = (src: string, alt = ""): Img => ({ src, alt });
const link = (label: string, href: string): Link => ({ label, href });
const seo = (title: string, description: string) => ({
  title,
  description,
  image: pic("/lp/poster-d.webp"),
});
const seen = (
  name: string,
  headline: string,
  text: string,
  did: string,
  img: Img,
  l: Link,
) => ({ name, headline, text, did, image: img, link: l });

export const PAGES = {
  site: {
    contact: {
      email: "hello@bombayblokes.com",
      phone: "98191 67856",
      phoneLink: "+919819167856",
      phone2: "99202 07985",
      phone2Link: "+919920207985",
      jobsEmail: "careers@bombayblokes.com",
      jobsPhone: "77385 51454",
      jobsPhoneLink: "+917738551454",
    },
    header: {
      links: [
        link("Work", "/work"),
        link("Services", "/services"),
        link("Clients", "/clients"),
        link("About", "/aboutus"),
        link("Careers", "/join-our-team"),
      ],
      button: link("Start a project", "/contactus"),
      menuButton: "Menu",
      closeButton: "Close",
      skip: "Skip to content",
    },
    menu: [
      link("About", "/aboutus"),
      link("Services", "/services"),
      link("Case studies", "/work"),
      link("Clients", "/clients"),
      link("Team", "/teams"),
      link("BB Studios", "https://bbstudios.bombayblokes.com"),
      link("Bomb.AI", "https://bbstudios.bombayblokes.com/bomb.ai"),
      link("Careers", "/join-our-team"),
      link("Cost estimator", "/investment-estimate-guide"),
      link("Contact", "/contactus"),
    ],
    footer: {
      contact: "For projects, {email}.\nFor jobs, {jobsEmail} or {jobsPhone}.",
      links: [
        link("Instagram", "https://www.instagram.com/bombay_blokes"),
        link(
          "LinkedIn",
          "https://in.linkedin.com/company/bombay-blokes-digital-solutions-llp",
        ),
        link("Blogs", "/blogs"),
        link("Client registration", "/client-registration"),
        link("Privacy policy", "/privacy"),
        link("Terms and conditions", "/terms"),
      ],
      copyright: "© 2026 Bombay Blokes. All rights reserved.",
    },
    logos: {
      dark: pic("/lp/logo-ink.svg", "Bombay Blokes"),
      light: pic("/lp/logo-paper.svg", "Bombay Blokes"),
      onGold: pic("/lp/logo-gold.svg", "Bombay Blokes"),
    },
    nextStation: { mr: "पुढील स्टेशन", hi: "अगला स्टेशन", en: "Next station" },
    askBar: {
      start: link("Start a project", "/contactus"),
      estimate: "Estimate the cost",
    },
  },

  home: {
    seo: seo(
      "Mumbai’s leading Digital Marketing Agency | Bombay Blokes",
      "Looking for a Digital Marketing agency in Mumbai? Want a partner that’s dedicated to your success? Choose Bombay Blokes for customized and result-driven Digital Solutions. Visit us now!",
    ),
    nav: {
      button: "Start a project",
      skip: "Skip to our work",
    },
    hero: {
      title: "Turning ideas into impact",
      offer:
        "Bombay Blokes is a digital agency in Mumbai. We do branding, websites, performance marketing and production.",
      names:
        "Clients include JioHotstar, Parle Agro, Supersox and Manba Finance.",
      paintLabel: "Put your brand on the hoarding",
      placeholder: "Your brand name",
      button: "Paint it",
      painted: "Looks good up there. [Start the project](#start)",
      scroll: "Keep scrolling",
    },
    hoarding: {
      lines: [
        "Turning ideas\ninto impact",
        "ROI is our finish\nline, not likes",
        "Mumbai doesn’t\nsleep. Nor will\nyour brand.",
      ],
      named: "Mumbai doesn’t\nsleep. Nor will\n{brand}.",
      last: "This space\nis yours",
      lastNamed: "{brand}\ncould be up here",
      footer: "Bombay Blokes",
    },
    work: [
      seen(
        "SCS Sports",
        "Offline for decades, now selling online",
        "A legacy name in sports retail, with nothing sold online. We built the whole marketing engine: strategy, creatives and media buying.",
        "Meta ads, social media, SEO",
        pic("/lp/case-scs.webp", "SCS Sports Instagram feed on a phone"),
        link(
          "Read the SCS Sports case study",
          "/work/performance-marketing/scssports",
        ),
      ),
      seen(
        "Mr Blox",
        "A toy shop led by a panda",
        "For kids over three, and the parents who pay. The mascot runs through a clutter-free store that loads fast.",
        "UI/UX, Shopify",
        pic("/lp/case-mrblox.webp", "Mr Blox online store on a desktop screen"),
        link("Read the Mr Blox case study", "/work/website-development/mrblox"),
      ),
      seen(
        "My Suit Tailor",
        "A bespoke suit, designed on screen",
        "Customers design the suit in a real-time builder, then a step-by-step guide helps them measure themselves.",
        "UI/UX, Shopify, SEO",
        pic("/lp/case-mst.webp", "My Suit Tailor website on a desktop screen"),
        link(
          "Read the My Suit Tailor case study",
          "/work/website-development/mysuittailor",
        ),
      ),
      seen(
        "Supersox",
        "From retail brand to online success",
        "Big in offline retail, dusty online. Reels, bold visuals and tested ads turned scrollers into shoppers.",
        "Social media, Meta ads, Shopify",
        pic("/lp/case-supersox.webp", "Supersox Instagram feed on a phone"),
        link(
          "Read the Supersox case study",
          "/work/social-media-marketing/supersox",
        ),
      ),
    ],
    night: {
      text: "Mumbai doesn’t sleep. Nor will {brand}.",
      brand: "your brand",
    },
    results: {
      title: "ROI is our finish line, not likes",
      rows: [
        {
          name: "Sports Retail",
          from: "₹0",
          to: "₹40L+",
          text: "Online sales a month, in 8 months. Return on ad spend reached 12x.",
          href: "/work/performance-marketing/scssports",
        },
        {
          name: "Personalised Gifts",
          from: "₹12L",
          to: "₹30L+",
          text: "Sales a month. Return on ad spend held above 3x while spend went up.",
          href: "/work/performance-marketing/chatterboxlabels",
        },
        {
          name: "Premium Tea",
          from: "₹5L",
          to: "₹10L+",
          text: "Sales a month, in under 6 months. Return on ad spend steady at 3x+.",
          href: "/work/performance-marketing/dancingleaf",
        },
        {
          name: "Gem & Jewellery Education",
          from: "",
          to: "+30%",
          text: "High-quality leads, with no extra budget.",
          href: "/work/performance-marketing/jkdiamondsinstitute",
        },
      ],
      tally: "150+ projects since 2015. 98% client retention. A team of 40.",
      button: "Start a project",
      more: link("See all case studies", "/work"),
    },
    services: {
      title: "Our services, explained with a vada pav",
      steps: [
        {
          title: "Branding is the thecha",
          text: "It adds the flavour and personality. Everything else you make is built on it.",
          did: "Brand strategy, logos, identity, visuals",
        },
        {
          title: "UI/UX is the first bite",
          text: "It decides the whole experience. The first visit should be easy, enjoyable and hard to forget.",
          did: "User journeys, wireframes, clickable mockups",
        },
        {
          title: "Web development is the aftertaste",
          text: "It’s what lingers. A site that loads fast and works properly is the impression people leave with.",
          did: "Shopify, Next.js, WordPress, Framer",
        },
        {
          title: "Digital marketing is the aroma",
          text: "It travels down the street and brings people to the stall.",
          did: "Performance marketing, social media, SEO, GEO",
        },
      ],
      button: link("Estimate your project cost", "/investment-estimate-guide"),
    },
    studios: {
      title: "Light. Camera. Action.",
      text: "BB Studios is our in-house production arm. Shoots, lighting, VFX and motion graphics, all campaign-ready.",
      button: link("Visit BB Studios", "https://bbstudios.bombayblokes.com"),
      video: "/lp/studio.mp4",
      poster: pic(
        "/lp/studio.jpg",
        "BB Studios showreel: product, fashion, jewellery and industrial films",
      ),
      play: "Play reel",
      pause: "Pause reel",
    },
    ai: {
      title: "No camera. Bomb.AI.",
      text: "When a shoot can’t get there, we generate it. AI stills, AI motion and prompt engineering, at the speed of culture.",
      button: link(
        "Open Bomb.AI",
        "https://bbstudios.bombayblokes.com/bomb.ai",
      ),
      images: [
        pic(
          "/lp/ai-5.webp",
          "White running shoes frozen inside a block of ice on a mountain lake",
        ),
        pic("/lp/ai-3.webp", "Pale blue running shoe on blue plinths"),
        pic("/lp/ai-4.webp", "Man in sunglasses peeling a mango in low sun"),
        pic("/lp/ai-6.webp", "Hands spraying a bottle of Cadini perfume"),
        pic("/lp/ai-2.webp", "Orange letter R luggage tag on a cream suitcase"),
        pic(
          "/lp/ai-1.webp",
          "Cadini perfume bottle with a tulip and a slice of lime",
        ),
      ],
      previous: "Previous",
      next: "Next",
    },
    clients: {
      title: "Stick no bills. Except these.",
      text: "Work we’ve pasted up for clients. JioHotstar, Parle Agro, Ambassador Hotels and Jade Designs are on the roster too.",
      button: link("See all clients", "/clients"),
      posters: [
        [
          "supersox",
          "Supersox",
          "Kartik Aaryan crouching in bright socks on an orange poster",
        ],
        [
          "cadini",
          "Cadini Italy",
          "Man in a dark suit holding a perfume bottle",
        ],
        ["carron", "Carron", "Woman in a pink lehenga on a Navratri poster"],
        [
          "manba",
          "Manba Finance",
          "Newspaper front pages carrying Manba Finance ads",
        ],
        ["trainiks", "Trainiks", "Boy kicking a football on a purple poster"],
        [
          "mbmehta",
          "M. B. Mehta & Co.",
          "Diamond held in tweezers above a ring",
        ],
        ["antar", "Antar", "Figure meditating against a red sky"],
        ["blancora", "Earth by Blancora", "Woman in a white embroidered dress"],
        [
          "ricrac",
          "RicRac Kids",
          "Orange capsule opened to show a children’s wardrobe",
        ],
        ["scs", "SCS Sports", "Black and red pickleball paddle"],
        ["divine", "Divine Solitaire", "Woman wearing a solitaire pendant"],
        [
          "manba2",
          "Manba Finance",
          "Manba Finance two-wheeler loan hoarding at dusk",
        ],
      ].map(([f, name, alt]) => ({ name, image: pic(`/lp/p-${f}.webp`, alt) })),
    },
    about: {
      title: "We got on at Opera House in 2015",
      stops: [
        {
          plate: "2015",
          title: "Opera House",
          text: "Two of us in a small office.",
        },
        {
          plate: "2018",
          title: "Full cricket team",
          text: "Enough people for an eleven, and 15 active clients.",
        },
        {
          plate: "2019",
          title: "Bigger office",
          text: "Parle Agro, Ambassador Hotels and Jade Designs come aboard.",
        },
        {
          plate: "2022",
          title: "Team of 30",
          text: "Our biggest office yet, with UI/UX as a core skill.",
        },
        {
          plate: "2023",
          title: "BB Studios",
          text: "A full-scale production house opens.",
        },
        {
          plate: "2025",
          title: "JioHotstar",
          text: "They become a client. We become 40.",
        },
      ],
      next: {
        plate: "Next",
        title: "Your brand",
        text: "[Get on here](#start)",
      },
      photo: pic(
        "/lp/team.webp",
        "The Bombay Blokes team in black and white clothes in the studio",
      ),
      caption: "The squad that turns “what if” into “what’s next”.",
      button: link("Join the team", "/join-our-team"),
    },
    brief: {
      title: "For projects and gossip",
      projects: "Write to {email} or call {phone}.",
      jobs: "Looking for a job? {jobsEmail} or {jobsPhone}.",
      name: "Your name",
      brand: "Your brand",
      needsTitle: "What do you need?",
      needs: [
        "Branding",
        "Website",
        "Social media",
        "Performance",
        "Video editing",
        "Production",
      ],
      reach: "Email or phone",
      note: "Tell us about it",
      send: "Email my brief",
      doneTitle: "One last step: press send",
      doneText:
        "Your brief should now be open in your email app. Nothing there? Copy it and send it to {email}.",
      copy: "Copy brief",
      copied: "Copied",
      again: "Open email again",
      missingName: "Add your name so we can reply.",
      missingReach: "Add an email or phone number so we can reply.",
      missingBoth:
        "Add your name and an email or phone number so we can reply.",
      badReach: "Check your email or phone number. We can’t reply to this one.",
      subject: "Project brief",
    },
  },

  about: {
    seo: seo(
      "About Bombay Blokes | Growth Focused Digital Marketing Agency In Mumbai",
      "We’re Bombay Blokes, a digital agency in Mumbai built for bold brands. Explore our journey, creative approach & proven strategies that drive traffic, leads & long-term success.",
    ),
    board: board(
      "About us",
      "आमच्याबद्दल",
      "हमारे बारे में",
      "day",
      "bench",
      "dabba",
    ),
    train: "Services",
    intro: {
      title: "We build digital stories that people remember",
      text: "From strategy to storytelling, identity to impact, we craft everything your brand needs to stand out and grow.",
    },
    numbers: {
      title: "In business since 2015",
      items: [
        { number: "150+", text: "projects delivered" },
        { number: "98%", text: "of clients stay with us" },
      ],
    },
    history: {
      title: "Designing the future of brands since Opera House",
      stops: [
        {
          plate: "2015",
          title: "Opera House",
          text: "We started with just the two of us in a small office, aiming to make our mark.",
        },
        {
          plate: "2018",
          title: "Full cricket team",
          text: "Enough people for an eleven, and an active client roster of 15.",
        },
        {
          plate: "2019",
          title: "Bigger office",
          text: "We moved to a bigger space. Parle Agro, Ambassador Hotels and Jade Designs came aboard.",
        },
        {
          plate: "2022",
          title: "Team of 30",
          text: "Our biggest office to date, now with UI/UX as a core capability.",
        },
        {
          plate: "2023",
          title: "BB Studios",
          text: "We opened a full-scale production house to meet the demand for high-quality visuals.",
        },
        {
          plate: "2025",
          title: "JioHotstar",
          text: "JioHotstar becomes a client, and we become 40. Hoping to add you as the next big name.",
        },
      ],
    },
    faces: [
      pic("/site/aboutpage-char1.webp", "Team member in a white top, smiling"),
      pic(
        "/site/aboutpage-char2.webp",
        "Team member in sunglasses and a white kurta, seated",
      ),
      pic(
        "/site/aboutpage-char3.webp",
        "Team member in a cap, sunglasses and a white hoodie",
      ),
      pic(
        "/site/aboutpage-char4.webp",
        "Team member in black framing the shot with their hands",
      ),
    ],
    teamBar: {
      text: "40 of us, one local away",
      button: link("Meet the team", "/teams"),
    },
  },

  services: {
    seo: seo(
      "Digital Marketing Services in Mumbai | Bombay Blokes",
      "Grow your brand with Bombay Blokes, Mumbai’s trusted digital marketing agency offering SEO, performance marketing, social media, web design & content strategy that drives results.",
    ),
    board: board("Services", "सेवा", "सेवाएँ", "day", "stall", "bench"),
    train: "Our work",
    intro: {
      title: "Empowering creative brands to thrive in the digital world",
      button: link("Get estimates", "/investment-estimate-guide"),
    },
    buttonStart: "See how we do",
    house: [
      {
        name: "BB Studios",
        text: "Our in-house production arm, where we create campaign-ready photos and videos that bring your brand’s story to life.",
        did: "Shoot, lighting, VFX, motion graphics",
        button: link("Visit BB Studios", "https://bbstudios.bombayblokes.com"),
        image: pic(
          "/site/servicespage-bb-studios.webp",
          "Model in a grey gown on a marble staircase",
        ),
      },
      {
        name: "Bomb.AI",
        text: "We use artificial intelligence to generate unique, compelling visuals at scale, moving at the speed of culture.",
        did: "Generative media, AI motion, prompt engineering",
        button: link(
          "Open Bomb.AI",
          "https://bbstudios.bombayblokes.com/bomb.ai",
        ),
        image: pic(
          "/site/servicespage-bomb-ai.webp",
          "White running shoes frozen inside a block of ice",
        ),
      },
    ],
  },

  servicePage: {
    buttons: {
      audit: "Get a free audit",
      start: "Start a project",
      estimate: "Estimate the cost",
    },
    work: { title: "{service} we’ve done", button: "See all work" },
    aiAnswer: {
      question: "Who bakes the best birthday cakes in Mumbai?",
      brand: "Your brand",
      answer:
        "is a popular pick. It bakes to order, delivers the same day and lists every flavour on its site.",
      sources: "Sources",
      site: "yourbrand.com",
    },
  },

  work: {
    seo: seo(
      "Our Work | Digital Marketing Case Studies & Success Stories | Bombay Blokes",
      "Explore Bombay Blokes’ portfolio of digital marketing success stories: real campaigns, real results. See how we help brands grow with creativity, data & strategy.",
    ),
    board: board("Our work", "आमचं काम", "हमारा काम", "dusk", "bench"),
    train: "Clients",
    intro: {
      title: "Transforming creative brands into digital success stories",
      button: link("Get estimates", "/investment-estimate-guide"),
    },
    all: "All work",
    first: [
      "performance-marketing/scssports",
      "website-development/mysuittailor",
      "social-media-marketing/manbafinance",
      "performance-marketing/chatterboxlabels",
    ],
  },

  estimatorPage: {
    work: "{service} we’ve done",
    said: "What clients say",
    audit: {
      title: "Get a free {name} audit",
      text: "Tell us where you are now. We’ll tell you what’s holding it back.",
    },
    questions: "Got questions?",
  },

  casePage: {
    brief: "The brief",
    how: "How we achieved it",
    growth: "Growth in a quarter",
    also: "We also did {services} for {client}.",
    ask: "Want this for your brand?",
  },

  clients: {
    seo: seo(
      "Our Clients | Trusted by Leading Brands | Bombay Blokes",
      "Discover how Bombay Blokes helped brands grow online through powerful SEO, ads & digital strategy. Real clients. Real results. Explore our success stories.",
    ),
    board: board("Clients", "आमचे ग्राहक", "हमारे ग्राहक", "day", "bench", "stall"),
    train: "Team",
    intro: {
      title:
        "Take a look at the brands we’ve transformed. Your name could be next",
    },
    logos: {
      names: ["Coella", "Teenbest"],
      images: (
        [
          [32, "JioHotstar"],
          [33, "Supersox"],
          [34, "Mr Blox"],
          [11, "Parle Agro"],
          [8, "Jack & Jones"],
          [16, "Vero Moda"],
          [14, "Brooks"],
          [2, "Beco"],
          [22, "Aurobindo Realty"],
          [12, "Mason Home"],
          [25, "Space Valet"],
          [26, "FirstEdge Sports"],
          [27, "Blix"],
          [28, "Wisbo"],
          [29, "Scovr"],
          [30, "Fixie"],
          [31, "Navneet Toptech"],
          [3, "Colorbox"],
          [1, "Soezi"],
          [10, "Sky"],
          [9, "Dancing Leaf"],
          [4, "My Suit Tailor"],
          [15, "VPadel"],
          [20, "India Grooming Club"],
          [7, "Foundtech International"],
          [5, "Learnathon"],
          [21, "Stac"],
          [23, "Seventh Sense"],
          [13, "Eritaaj"],
          [17, "Artistically Wired Gift Studio"],
          [19, "Blending Vibes Co."],
          [24, "Mara Mma"],
          [18, "Letter N with a leaf"],
        ] as [number, string][]
      ).map(([n, name]) => pic(`/site/logo-${n}.webp`, name)),
      last: "You, next?",
    },
    done: { title: "What we did for them" },
    fame: {
      title: "Wall of fame",
      posters: [
        ["Antar", "antar"],
        ["Earth By Blancora", "blancora"],
        ["Cadini Italy", "cadini"],
        ["Carron Clothing", "carron"],
        ["Divine Solitaire", "divine"],
        ["Manba Finance", "manba"],
        ["M. B. Mehta & Co.", "mbmehta"],
        ["Trainiks", "trainiks"],
        ["RicRac Kids", "ricrac"],
        ["SCS Sports", "scs"],
      ].map(([name, f]) => ({ name, image: pic(`/lp/p-${f}.webp`) })),
    },
  },

  team: {
    seo: seo(
      "Team | Bombay Blokes - Digital Agency",
      "Meet our team of experts in the field of digital marketing and IT in Mumbai.",
    ),
    board: board("Team", "आमची टीम", "हमारी टीम", "dusk", "dabba", "bench"),
    train: "Careers",
    intro: { title: "The squad that turns “what if” into “what’s next”" },
    photo: pic(
      "/lp/team.webp",
      "The whole Bombay Blokes team in black and white in the studio",
    ),
    scenes: {
      title: "Behind the scenes",
      button: link("See open roles", "/join-our-team"),
      images: [
        pic(
          "/site/teams-team-page-img-1.webp",
          "Team in matching navy T-shirts in the office",
        ),
        pic(
          "/site/teams-team-page-img-4.webp",
          "Festive team photo under red lanterns",
        ),
        pic(
          "/site/teams-team-page-img-2.webp",
          "A full office during a team talk",
        ),
        pic(
          "/site/teams-team-page-img-3.webp",
          "Part of the team in yellow against a yellow wall",
        ),
      ],
    },
  },

  careers: {
    seo: seo(
      "Digital Marketing careers in Mumbai",
      "Looking for Jobs and an opportunity in the field of digital marketing? Contact us to know more.",
    ),
    board: board("Careers", "करिअर", "करियर", "night", "indicator", "bench"),
    train: "Cost estimator",
    intro: {
      title: "Ride the Mumbai spirit, grab opportunities and grow with us",
    },
    roles: {
      title: "Now boarding",
      all: "All roles",
      role: "Role",
      team: "Team",
      joining: "Joining",
      immediate: "Immediate",
      otherTeam: "Other",
      none: "No open roles today. Send your CV to {jobsEmail} and we’ll write when one opens.",
    },
    culture: {
      title: "Ideate, innovate, create",
      photos: [
        {
          caption: "Young passionate crowd",
          image: pic(
            "/site/rubberr1.webp",
            "The team in kurtas under a tricolour backdrop",
          ),
        },
        {
          caption: "Jugged masters",
          image: pic(
            "/site/rubberr2.webp",
            "Five of the team posing beside the office Christmas tree",
          ),
        },
        {
          caption: "Creative experts",
          image: pic(
            "/site/rubberr3.webp",
            "The team dressed up for Diwali in the office",
          ),
        },
        {
          caption: "Goldi cricket champs",
          image: pic(
            "/site/rubberr4.webp",
            "The team on a floodlit turf after a match",
          ),
        },
      ],
    },
  },
  jobPage: {
    back: "All open roles",
    team: "{team} team.",
    immediate: "We’re hiring immediately.",
    button: "Apply for this role",
    title: "Book your seat",
    text: "Prefer email? Write to {jobsEmail} or call {jobsPhone}.",
  },

  blogs: {
    seo: seo(
      "Blogs | Digital Agency | Bombay Blokes",
      "Bombay Blokes is a leading digital marketing company in Mumbai, our blogs are well- researched in the field of digital marketing",
    ),
    board: board("Blogs", "ब्लॉग", "ब्लॉग", "day", "bookstall", "bench"),
    train: "Cost estimator",
    intro: { title: "Something to read on the way" },
    lead: "the-untold-story-of-bombay",
    none: "Nothing published yet. Look through [our work](/work) instead.",
    back: "All posts",
  },

  contact: {
    seo: seo(
      "Contact Us | Leading Digital Agency in Mumbai",
      "Looking for digital marketing services in Mumbai? Bombay Blokes is reliable and trusted by some leading brands. Connect with us to know more",
    ),
    board: board("Contact", "संपर्क", "संपर्क", "day", "letterbox", "bench"),
    train: "Your brand",
    intro: { title: "Ready to make it happen?" },
    formTitle: "Tell us what you need",
    details: {
      write: "Write",
      call: "Call",
      visit: "Visit",
      address:
        "21 B, Madhu Estate, 1st floor, Pandurang Budhkar Marg, next to IKEA Worli City Store, Lower Parel, Mumbai 400013",
      map: link(
        "Get directions",
        "https://www.google.com/maps/search/?api=1&query=Bombay%20Blokes%2C%20Madhu%20Estate%2C%20Pandurang%20Budhkar%20Marg%2C%20Lower%20Parel%2C%20Mumbai%20400013",
      ),
      agreed: "Already agreed on a project?",
      register: link("Register as a client", "/client-registration"),
    },
  },
  registration: {
    seo: seo(
      "Connect with Us | Bombay Blokes",
      "Can’t reach us? Want to connect? Fill the form and we will reach out to you soon!",
    ),
    board: board(
      "Client registration",
      "ग्राहक नोंदणी",
      "ग्राहक पंजीकरण",
      "dusk",
      "bench",
      "letterbox",
    ),
    train: "Your brand",
    intro: { title: "Big ideas deserve bold execution" },
  },
  estimate: {
    seo: seo(
      "Estimates Calculator - Bombay Blokes",
      "Get a Quick Project Estimate Instantly calculate pricing for our services no guesswork, no delays. Just clear, quick estimates tailored to your needs. Get started now! Website Development Get a quick quote for custom, responsive websites. Get Quote SEO Estimate your cost for boosting Google rankings. Get Quote Performance Marketing Know your budget for high-ROI. Get Quote",
    ),
    board: board(
      "Cost estimator",
      "खर्चाचा अंदाज",
      "खर्च का अनुमान",
      "day",
      "indicator",
      "bench",
    ),
    train: "Contact",
    intro: { title: "Estimate your project cost in under a minute" },
    tickets: {
      title: "Where to?",
      button: "Get a quote",
      items: [
        {
          name: "SEO",
          text: "Estimate your cost for boosting Google rankings.",
          href: "/seo",
        },
        {
          name: "Website development",
          text: "Get a quick quote for custom, responsive websites.",
          href: "/website-development-services",
        },
        {
          name: "Performance marketing",
          text: "Know your budget for high-ROI ad campaigns.",
          href: "/performance-marketing-services",
        },
        {
          name: "Social media",
          text: "Get a price for content, strategy and growth.",
          href: "/social-media-management",
        },
      ],
      soon: "Estimates for design and branding, and for BB Studios, are coming soon. Until then, [ask us](/contactus).",
    },
  },
  tools: {
    seo: seo(
      "Free Online Tools | Bombay Blokes",
      "Explore powerful online tools to compress, resize, edit, and optimize images effortlessly. Fast, simple, and built to streamline your workflow with smart digital utilities.",
    ),
    board: board("Free tools", "टूल्स", "टूल्स", "day", "bench", "dabba"),
    train: "Your files",
    intro: {
      title: "Compress, resize and fix images without opening an editor",
    },
    tools: [
      [
        "Pix",
        "Bulk upload product images and match them to your Shopify SKUs.",
        "pix",
      ],
      [
        "Image compression",
        "Compress many images at once, with your own quality and size settings.",
        "compress",
      ],
      [
        "Image effects",
        "Apply filters and adjust brightness, contrast and more.",
        "effects",
      ],
      [
        "Image resizer",
        "Resize one image or many and keep the aspect ratio.",
        "resize",
      ],
      [
        "PDF to image",
        "Turn PDF pages into high-quality images.",
        "pdf-to-image",
      ],
      [
        "Metadata editor",
        "See the EXIF data in your images and strip what you don’t want.",
        "metadata",
      ],
    ].map(([name, text, path]) => ({
      name,
      text,
      href: `https://pix-swart-seven.vercel.app/${path}`,
    })),
  },
  thanks: {
    seo: seo(
      "Thank You | Bombay Blokes",
      "Thank you for reaching out to Bombay Blokes. Your submission has been received successfully and our team will get back to you shortly.",
    ),
    board: board("Thank you", "धन्यवाद", "धन्यवाद", "dusk", "stall"),
    train: "Your brand",
    intro: {
      title: "You’re officially on our radar",
      text: "We have your request. Expect to hear from our team within 24 hours. In a hurry? Call {phone} or look through [our work](/work).",
    },
  },
  notFound: {
    seo: seo("Page not found | Bombay Blokes", ""),
    board: board(
      "Wrong platform",
      "चुकीचा प्लॅटफॉर्म",
      "गलत प्लेटफ़ॉर्म",
      "night",
      "bench",
      "dabba",
    ),
    train: "Not this one",
    intro: {
      title: "No train stops here",
      text: "The page has moved or never existed. Head home, or pick a stop from the menu.",
      button: link("Go to the homepage", "/"),
    },
  },

  forms: {
    shared: {
      name: "Your name",
      company: "Company or brand",
      phone: "Phone",
      email: "Email",
      needsTitle: "What do you need?",
      needs: [
        "Branding",
        "Website",
        "Social Media",
        "Performance",
        "Video Editing",
        "Production",
        "SEO",
        "GEO",
      ],
      sending: "Sending",
      back: "Back",
      failedTitle: "This didn’t send. Your answers are still here.",
      failedText: "Try again, or",
      failedLink: "send them by email",
      failedEnd: "instead.",
    },
    errors: {
      name: "Add your name.",
      company: "Add your company or brand.",
      email: "Add your email.",
      emailWrong: "Check this email address.",
      phone: "Add your phone number.",
      phoneWrong: "Enter 10 digits, or start with + and the country code.",
      chooseOne: "Choose at least one.",
      message: "Tell us a little more, at least 10 characters.",
      industry: "Add your industry.",
      gstin: "A GSTIN has 15 characters. Check it, or leave it blank.",
      contactName: "Add a contact name.",
      address: "Add your address.",
      agree: "Agree to the terms to register.",
      cv: "Attach your CV.",
      cvBig: "This file is too big. Keep it under 3 MB.",
      cvType: "Attach a PDF or Word file.",
      start: "Tell us when you can start.",
      portfolio: "Add a link to your work.",
      about: "Add a few lines about you.",
      experience: "Choose your experience.",
      otherPlatforms: "Name the other platforms.",
      otherGoals: "Name the other objectives.",
      budget: "Choose a range.",
      project: "Add a line about the project.",
      fillIn: "Fill this in.",
      link: "Paste a link or your handle.",
    },
    contact: {
      message: "Tell us about it",
      send: "Send enquiry",
      sentTitle: "Got it, {name}",
      sentText: "We’ll reply to {to}. In a hurry? Call {phone}.",
    },
    registration: {
      steps: ["Your business", "Contact details"],
      title1: "Tell us about your business",
      title2: "Who do we talk to?",
      industry: "Industry",
      gstin: "GSTIN, if you have one",
      contactName: "Contact name",
      address: "Address",
      website: "Website, if you have one",
      agree: "I agree to the [Terms of Engagement](/terms-of-engagement)",
      next: "Next step",
      send: "Register",
      sentTitle: "{company} is on board",
      sentText:
        "We have your details and will write to {to} with what happens next.",
    },
    apply: {
      experience: "Years in performance marketing",
      experienceOptions: [
        "Fresher",
        "Less than 1 year",
        "1–3 years",
        "3–5 years",
        "5+ years",
      ],
      platforms: "Platforms you’ve worked on",
      platformOptions: ["Meta Ads", "Google Ads"],
      goals: "Campaign objectives you’ve worked on",
      goalOptions: [
        "Conversions / Sales",
        "Lead Generation",
        "Brand Awareness / Reach",
        "App Installs",
      ],
      others: "Others",
      whichOthers: "Which others?",
      budget: "Largest monthly ad budget you’ve handled",
      budgetOptions: [
        "Below ₹1 lakh",
        "₹1–5 lakh",
        "₹5–10 lakh",
        "₹10–50 lakh",
        "₹50 lakh+",
      ],
      cv: "Your CV, PDF or Word",
      start: "When can you start?",
      startOptions: ["Immediate", "0–2 Months"],
      portfolio: "Link to your work",
      portfolioHint: "Portfolio, Behance, LinkedIn",
      message: "Why should we hire you?",
      send: "Apply now",
      sentTitle: "You’re on the list",
      sentText:
        "We have your application for {job}. If it’s a fit, we’ll write to {to}.",
    },
    audit: {
      brand: "Brand, website or Instagram",
      send: "Get a free audit",
      sentTitle: "Your audit is booked",
      sentText: "We’ll write to {to} within 24 hours.",
    },
    estimator: {
      question: "Question {n}",
      questionOf: "Question {n} of {total}",
      lastStep: "Last step",
      next: "Next question",
      done: "Done",
      onRequest: "On request",
      yourEstimate: "Your estimate",
      whereTo: "Where do we send this?",
      whereToText:
        "We’ll check the details and reply with a proper quote within 24 hours.",
      linkHint: "Link or handle",
      message: "About the project",
      send: "Send my estimate",
      rough: "Rough estimate",
      empty: "Your answers print here, with what each one costs.",
      total: "Total",
    },
  },

  privacy: {
    seo: seo(
      "Privacy Policy | Bombay Blokes Digital Solutions LLP",
      "Read the Privacy Policy of Bombay Blokes Digital Solutions LLP to understand how we collect, use, store, and protect your personal information in compliance with applicable data protection laws.",
    ),
    title: "Privacy policy",
    lead: "How we protect your information.",
    sections: legal.privacy,
  },
  terms: {
    seo: seo(
      "Terms & Conditions | Bombay Blokes Digital Solutions LLP",
      "Read the Terms & Conditions of Bombay Blokes Digital Solutions LLP to understand the rules, responsibilities, and legal obligations governing the use of our services and website.",
    ),
    title: "Terms and conditions",
    lead: "Please review the rules and guidelines.",
    sections: legal.terms,
  },
  engagement: {
    seo: seo(
      "Terms of Engagement | Bombay Blokes Digital Solutions LLP",
      "The Terms of Engagement that apply to every project with Bombay Blokes Digital Solutions LLP: scope, payment, ownership, confidentiality, termination and liability.",
    ),
    title: "Terms of Engagement",
    lead: "Version 1.0, last updated August 2026. These apply to every project with Bombay Blokes Digital Solutions LLP and complement your signed proposal or scope of work. By ticking the consent box when you register, you confirm that you have read, understood and agree to them.",
    sections: legal.engagement,
  },
};
