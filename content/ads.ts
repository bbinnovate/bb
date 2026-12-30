// Every word and picture on the two ad landing pages. Edited in /admin like the rest of the site.
// {number} and {year} in a text are filled in on the page. `icon` is a name from legacy/ads/icons.tsx.
import type { Img, Link } from "@/lib/cms/types";

const pic = (src: string, alt = ""): Img => ({ src, alt });
const link = (label: string, href: string): Link => ({ label, href });
const seo = () => ({
  title: "Mumbai’s leading Digital Marketing Agency | Bombay Blokes",
  description:
    "Looking for a Digital Marketing agency in Mumbai? Want a partner that's dedicated to your success? Choose Bombay Blokes for customized and result-driven Digital Solutions. Visit us now!",
  image: pic("/lp/poster-d.webp"),
});
const logo = (n: number) => pic(`/images/lp-logos/logo-lp(${n}).png`);

export const ADS = {
  /** /paid-marketing */
  adsPaid: {
    seo: seo(),
    header: {
      links: [
        link("Services", "#services"),
        link("Case Studies", "#case-studies"),
        link("Process", "#process"),
        link("Results", "#results"),
        link("FAQs", "#faq"),
      ],
      button: link("Get Free Audit", "#audit"),
    },
    hero: {
      eyebrow: "Mumbai · Google & Meta Ads specialists",
      title: "The performance marketing agency in Mumbai that",
      titleHighlight: "engineers revenue",
      titleEnd: ", not just reach.",
      text: "₹20Cr+ ad spend managed, 4X average ROAS",
      items: [
        "Free account audit in 48 hours",
        "Google Ads and Meta Ads experts",
        "Creative + media under one roof",
        "No lock-in, monthly rolling",
      ],
      rating: "4.8",
      ratingText: "from 250+ clients",
      projects: "1000+",
      projectsText: "projects delivered",
      badges: [
        pic("/images/Google-Ads-Certified.png", "Google Ads Certified Partner"),
        pic("/images/meta-partner.webp", "Meta Business Partner"),
      ],
      button: link("Get free audit", "#audit"),
    },
    form: {
      title: "Get your free ads audit in 48 hrs",
      badge: "Free",
      nameLabel: "Full name",
      namePlaceholder: "Your name",
      phoneLabel: "Phone / WhatsApp",
      phonePlaceholder: "+91 98XXXXXXXX",
      emailLabel: "Work email",
      emailPlaceholder: "you@company.com",
      brandLabel: "Brand name, website or Instagram link",
      brandPlaceholder: "Your brand, website or @instagram",
      adsBeforeLabel: "Have you done ADS before?",
      adsBeforePlaceholder: "Select option",
      adsBeforeYes: "Yes",
      adsBeforeNo: "No",
      spendLabel: "What's your last 3 months spend?",
      spendPlaceholder: "e.g. ₹50,000 / ₹2 Lakhs",
      budgetLabel: "Monthly ad budget",
      budgetPlaceholder: "Select budget",
      budgetOptions: [
        "Above ₹1 lakh",
        "₹1 lakh – ₹3 lakh",
        "₹3 lakh – ₹5 lakh",
        "₹5 lakh – ₹15 lakh",
        "₹15 lakh+",
      ],
      challengeLabel: "Biggest marketing challenge",
      challengePlaceholder: "Select challenge",
      challengeOptions: [
        "Not getting enough leads",
        "High cost per lead",
        "Low ROAS",
        "Scaling campaigns",
        "Not sure where to start",
      ],
      goalsLabel: "Anything about your growth goals (optional)",
      goalsPlaceholder: "Tell us about your business and targets…",
      button: "Get my free audit",
      buttonSending: "Sending…",
      note: "We reply within 48 working hours. Your details stay private.",
      messages: {
        errorTitle: "Could not send your request",
        errorText: "Unable to send your request.",
        errorUnknown: "Please try again shortly.",
      },
    },
    whyUs: {
      eyebrow: "Why Bombay Blokes",
      title: "We engineer revenue, not just reach.",
      text: "Performance-driven Meta and Google Ads campaigns focused on ROAS, conversions and real business growth.",
      stats: [
        { icon: "barChart", value: "₹200Cr+", label: "Revenue delivered" },
        { icon: "rupee", value: "₹50Cr+", label: "Managed ad spend" },
        { icon: "people", value: "250+", label: "Happy clients" },
        { icon: "bolt", value: "4X", label: "Average ROAS" },
      ],
      button: link("Get free audit", "#audit"),
      image: pic(
        "/ads/team.webp",
        "Bombay Blokes performance marketing team reviewing campaign dashboards in Mumbai",
      ),
    },
    caseStudies: {
      eyebrow: "Case studies",
      title: "Proof of delivery, not a portfolio wall.",
      text: "Three accounts, three different problems, one method. Scroll through the numbers.",
      items: [
        {
          tag: "Sports · E-commerce",
          title: "Scale Revenue While Improving ROAS",
          text: "Scaled monthly revenue from ₹20L to ₹45L+ while improving ROAS across high-AOV products.",
          image: pic(
            "/ads/pmads5.png",
            "Sports e-commerce performance dashboard",
          ),
          metrics: [
            { value: "₹20L - ₹1cr+", label: "Scaled Monthly Revenue" },
            { value: "6.8x - 10.2x", label: "ROAS" },
            { value: "18.88%", label: "Returning Customer Rate" },
          ],
        },
        {
          tag: "Textile & Apparel",
          title: "Scale to 7,000+ Orders Without Increasing CAC",
          text: "2-model strategy combining prospecting and retargeting to scale orders while improving ROAS and maintaining efficient acquisition.",
          image: pic(
            "/ads/pmads2.png",
            "Textile and apparel e-commerce performance dashboard",
          ),
          metrics: [
            { value: "+101%", label: "Scaled Monthly Revenue" },
            { value: "1.5x - 3.2x", label: "ROAS" },
            { value: "3,000 - 7,000+", label: "Orders" },
          ],
        },
        {
          tag: "Kids & Stationery",
          title: "Scale Quarterly Revenue While Maintaining ROAS",
          text: "Optimized the checkout and product experience while shifting creative and audience strategy towards high-intent, gifting-led customers.",
          image: pic(
            "/ads/pmads3.png",
            "Kids and stationery e-commerce performance dashboard",
          ),
          metrics: [
            { value: "+91% - ₹1.51 Cr", label: "Scaled Monthly Revenue" },
            { value: "2x - 4.5x", label: "ROAS" },
            { value: "+42%", label: "Orders" },
          ],
        },
        {
          tag: "Diamond Course",
          title: "Increase Conversions While Reducing CPL",
          text: "Built demand through YouTube awareness and refined Search campaigns through keyword and audience testing to improve lead quality and conversion efficiency.",
          image: pic(
            "/ads/pmads4.png",
            "Diamond course marketing performance dashboard",
          ),
          metrics: [
            { value: "+36%", label: "Conversions" },
            { value: "-30%", label: "CAC" },
            { value: "-25%", label: "Junk Leads" },
          ],
        },
      ],
      button: link("Get a plan like this", "#audit"),
    },
    problems: {
      title: "What Happens When Ads Are",
      titleHighlight: "Managed Incorrectly?",
      badTitle: "WHAT WE WON’T DO",
      bad: [
        "Require you to spend hours on audience, ideas and copywriting. Instead you focus on building your business.",
        "Leave you unsure about your true return on investment and whether your paid spend is moving the needle.",
        "Aimlessly test with no proven system, like other agencies or freelancers.",
        "Leave you questioning what the next month will bring: growth or downturn.",
        "Provide false promises on results that can be achieved without any data analysis.",
      ],
      goodTitle: "WHAT WE WILL DO",
      good: [
        "Go through data and tell you the projected ROAS for your brand and what we can do to scale.",
        "Leave you feeling confident that every dollar of advertising spend is being maximized",
        "Generate clear benchmarks and KPIs with in-depth, easy-to-digest reporting in real time.",
        "Allow you to focus on what really matters: your product and your customers.",
      ],
    },
    creativeApproach: {
      title: "Creative",
      titleHighlight: "Approach",
      badTitle: "WHAT WE DON’T DO",
      bad: [
        "Just create better-looking creatives without strategy",
        "Add AI-generated copy with no brand voice or context",
        "Ignore the consumer journey and message relevance",
        "Skip funnel mapping: top, mid, and bottom of funnel",
        "Run ads without clear objectives or performance KPIs",
        "Treat all audiences the same with generic messaging",
        "Neglect A/B testing and creative iteration cycles",
      ],
      goodTitle: "WHAT WE DO",
      good: [
        "Build strategy-first creatives rooted in consumer insight",
        "Craft brand-consistent copy that speaks to real audience needs",
        "Map messaging to the consumer journey, from awareness to conversion",
        "Design full-funnel strategies: top, mid, and bottom of funnel",
        "Set clear objectives and track performance KPIs from day one",
        "Segment audiences and tailor creative to each persona",
        "Run structured A/B tests and iterate based on data",
      ],
    },
    services: {
      eyebrow: "What we do",
      title: "What's included",
      subtitle: "One engagement. Four parts. One number.",
      text: "Media can't fix ROAS on its own. Neither can creative, or a faster site. So they come together.",
      items: [
        {
          icon: "lineChart",
          title: "1. Media buying: Google and Meta",
          points: [
            "Google: Search, Shopping and Performance Max structured by service line or product category. Max Clicks to build signal, Max Conversions once it holds. Negative keywords scrubbed weekly.",
            "Meta: awareness video to build the retargeting pool, prospecting on premium buyer signals, Advantage+ catalogue for ecommerce.",
            "Lead gen: OTP-verified instant forms with conditional logic. Budget and locality get asked before the lead reaches your sales team.",
            "Daily bid and budget adjustments against live ROAS or cost per qualified lead.",
          ],
        },
        {
          icon: "sparkles",
          title: "2. Creative production",
          points: [
            "Three angles per sprint: UGC-style walkthroughs, founder stories, result demos. Plus keyword-led statics that pair one headline with one hard proof point.",
            "Written, shot and edited in-house. The brief doesn't leave the building.",
            "Monthly refresh, timed to frequency numbers rather than the calendar.",
          ],
        },
        {
          icon: "globe",
          title: "3. Landing pages and CRO",
          points: [
            "The page your click lands on sets half your cost per lead. We treat it as media.",
            "Speed and mobile fixes first. Then one-decision pages for lead gen, Shopify or custom builds for ecommerce.",
            "Teardown before launch. Tests after.",
          ],
        },
        {
          icon: "search",
          title: "4. Tracking and reporting",
          points: [
            "Pixel, CAPI, GA4, conversion actions and deduplication set up in week one, before spend.",
            "Qualified leads fire the conversion. Junk doesn't. The algorithm learns who you actually want.",
            "A live dashboard you can open at 11pm. Nothing waits for Friday.",
          ],
        },
      ],
    },
    process: {
      eyebrow: "HOW WE WORK",
      title: "From Onboarding To Results, In Seven Steps.",
      text: "Trusted by ambitious brands to drive customer acquisition, revenue growth and industry leading marketing performance.",
      steps: [
        {
          title: "Business analysis",
          text: "Auditing your current funnel bottlenecks and where spend leaks.",
        },
        {
          title: "Competitor intel",
          text: "Reverse-engineering rival ad libraries, offers and landing pages.",
        },
        {
          title: "Audience matrix",
          text: "Deep-dive demographic and intent targeting per service line.",
        },
        {
          title: "Campaign setup",
          text: "Structuring Pixel, CAPI, conversion goals and tracking tags.",
        },
        {
          title: "Creative testing",
          text: "Deploying hook-driven, organic-style ads in weekly sprints.",
        },
        {
          title: "Optimisation",
          text: "Daily bid adjustment based on live ROAS and lead quality.",
        },
        {
          title: "Scaling",
          text: "Unlocking vertical scaling constraints once CPA holds.",
        },
      ],
      button: link("Start with a free audit", "#audit"),
    },
    testimonials: {
      eyebrow: "Social proof",
      title: "What our clients say",
      rating: "5.0",
      items: [
        {
          quote:
            "From day one, it felt like they were as invested in our success as we were. Great communication, great results, highly recommend.",
          name: "Super Sox",
          role: "Client",
        },
        {
          quote:
            "Had a great experience working with Bombay Blokes. The team was professional, supportive, and easy to work with throughout the process. Their understanding of our requirements and approach to marketing made the overall experience smooth and effective. Would definitely recommend working with them.",
          name: "Beco",
          role: "Client",
        },
        {
          quote:
            "We've been working with this team for quite some time now, and they've always catered to all our needs on time. They're a solid team and they handle our marketing for us. Always cooperative and genuinely in tune with what's trending. Hoping to go a long way with them!",
          name: "Pavitra Gandhi",
          role: "Ekatra",
        },
        {
          quote:
            "It's been a pleasure being associated with Bombay Blokes. Their marketing work for our brand has been outstanding, and their creativity combined with prompt execution really sets them apart. We also share an easy, collaborative relationship with their team. Communication has never been a hassle. Highly recommend working with them.",
          name: "Gaurav Bagaria",
          role: "Chatterbox Labels",
        },
        {
          quote:
            "As a brand owner, what I look for in an agency is honesty and results, not just promises. Bombay Blokes delivered both. They understood our business, communicated clearly, and the growth we've seen has been real and consistent.",
          name: "Pranav Bhimbat",
          role: "Firstedge",
        },
      ],
      previousButton: "Previous testimonial",
      nextButton: "Next testimonial",
      dotButton: "Go to testimonial {number}",
    },
    faq: {
      eyebrow: "FAQs",
      title: "Straight answers before you spend.",
      text: "Still unsure? Send us your ad account and we will point at the leak for free.",
      items: [
        {
          question: "What's the minimum spend?",
          answer:
            "₹3L a month on one platform. ₹5L total for multiple. Under that, the data moves too slowly to learn anything inside 30 days, and you'd be paying us to wait. Our fee sits on top, so if you are spending anything lower, you are better off with a one-person freelancer.",
        },
        {
          question: "Who owns the ad accounts?",
          answer:
            "You do. We work inside your accounts with admin access. Your pixel, your audiences, your history. If we part ways, you remove a user and everything stays exactly where it was. An agency that insists on running your ads from its own account is keeping your data. Ask them why.",
        },
        {
          question: "Who will I actually be talking to?",
          answer:
            "The senior strategist running your account day to day. You'll know him by more than just his name in week one. We're 40 people in one office in Mumbai. There's nowhere to hide a junior.",
        },
        {
          question: "How fast can we go live?",
          answer:
            "Audit in 48 hours. Tracking fixed and KPI agreed in week one. First campaign live inside ten working days. Faster is possible. Faster on broken tracking just means you find out you were wrong at a higher spend.",
        },
        {
          question: "What happens if it doesn't work?",
          answer:
            "You hear it from us in week four, not month four. The KPI is agreed in writing before launch, so \"working\" isn't a matter of opinion. If the number isn't moving, we tell you what we're changing. If it still doesn't move, you leave. Month to month, no minimum term, no exit fee. The work has to earn next month. Every month.",
        },
      ],
    },
    finalCta: {
      eyebrow: "Next step",
      title: "Get a free account audit and the number we think we can move.",
      text: "No decks, no jargon. One call with a Google Ads and Meta ads expert who has already looked at your account.",
      button: link("Get free audit", "#audit"),
      phoneButton: link("Talk to a strategist", "tel:+919833037816"),
    },
    /** The small order pop-ups in the corner. `amount` is added to the counter in the header, `amountText` is what is shown. */
    orderPopup: {
      source: "Shopify",
      textStart: "has a new order for",
      itemOne: "item",
      itemMany: "items",
      textMiddle: "totaling",
      textEnd: "from Online Store.",
      textOnPhones: "order for",
      closeButton: "Close notification",
      openButton: "Show Shopify notification",
      items: [
        {
          brand: "HoH Fashion",
          itemsCount: 2,
          amount: 25000,
          amountText: "₹25,000",
          time: "Just now",
        },
        {
          brand: "Urban Kicks",
          itemsCount: 1,
          amount: 35000,
          amountText: "₹35,000",
          time: "1m ago",
        },
        {
          brand: "Silk & Stitch",
          itemsCount: 3,
          amount: 75000,
          amountText: "₹75,000",
          time: "2m ago",
        },
        {
          brand: "Glow Essentials",
          itemsCount: 1,
          amount: 50000,
          amountText: "₹50,000",
          time: "Just now",
        },
        {
          brand: "Aura Jewelers",
          itemsCount: 2,
          amount: 40000,
          amountText: "₹40,000",
          time: "3m ago",
        },
        {
          brand: "Apex Performance",
          itemsCount: 4,
          amount: 60000,
          amountText: "₹60,000",
          time: "Just now",
        },
      ],
    },
  },
  /** /social-media-marketing */
  adsSocial: {
    seo: seo(),
    header: {
      links: [
        link("Services", "#services"),
        link("Work", "#work"),
        link("Case Studies", "#case-studies"),
        link("Process", "#process"),
        link("FAQ", "#faq"),
      ],
      button: link("Get Free Audit", "#audit"),
    },
    hero: {
      eyebrow: "Social media marketing agency in Mumbai",
      title: "We build social media presence brands are actually",
      titleHighlight: "remembered",
      titleEnd: "for.",
      items: [
        "Strategy, content & community",
        "In-house creative studio",
        "Reporting you can read",
      ],
      stats: [
        { value: "150+", label: "Brands partnered" },
        { value: "40M+", label: "Organic views" },
        { value: "4.9", label: "Average rating" },
      ],
    },
    form: {
      title: "Your Social Deserves A Closer Look",
      badge: "Free",
      nameLabel: "Your name",
      namePlaceholder: "Aarav Mehta",
      emailLabel: "Work email",
      emailPlaceholder: "you@brand.com",
      phoneLabel: "Phone",
      phonePlaceholder: "+91 98200 00000",
      profileLabel: "Instagram handle or website",
      profilePlaceholder: "@yourbrand or yourbrand.com",
      helpLabel: "What do you need help with?",
      helpOptions: [
        "Social media management",
        "Content & creative production",
        "Influencer & UGC",
        "Brand strategy",
        "Paid social (supporting)",
      ],
      requirementsLabel: "Message or requirements",
      requirementsPlaceholder: "Tell us what you need help with.",
      button: "Request my free audit",
      buttonSending: "Sending…",
      note: "We reply within 48 working hours. Your details stay private.",
      messages: {
        checkTitle: "Please check the form",
        nameMissing: "Please enter your name.",
        emailMissing: "Please enter your work email.",
        emailInvalid: "Please enter a valid email address.",
        phoneMissing: "Please enter your phone number.",
        phoneInvalid: "Please enter a valid phone number.",
        profileMissing: "Please enter your Instagram handle or website.",
        helpMissing: "Please select the service you need help with.",
        requirementsMissing: "Please tell us about your requirements.",
        successTitle: "Audit request received",
        successText:
          "A strategist will review your profiles and reply within one business day.",
        successUnderForm:
          "Thanks your audit request is in. A strategist will be in touch within one business day.",
        errorTitle: "Could not send your request",
        errorText: "Unable to send your audit request. Please try again.",
      },
    },
    services: {
      eyebrow: "What we do",
      title:
        "Social Media Services Built Around One Outcome: A Brand Worth Following.",
      text: "Everything from strategy to the last frame of the reel sits with one team keeping your brand consistent, recognisable and moving month after month.",
      items: [
        {
          icon: "compass",
          title: "Social Media Strategy",
          text: "Positioning, content pillars, tone of voice and platform strategy built around your audience, category and goals.",
          tags: ["Audit", "Content Strategy", "Channel Plan"],
        },
        {
          icon: "camera",
          title: "Content & Creative Production",
          text: "From concepts to shoots, reels and design. Everything is created in-house to give your brand a distinct visual language.",
          tags: ["Concepts", "Production", "Reels", "Design"],
        },
        {
          icon: "calendar",
          title: "Social Media Management",
          text: "Content calendars, publishing, optimisation and reporting that keep your social presence consistent and your content moving.",
          tags: ["Calendars", "Publishing", "Reporting"],
        },
        {
          icon: "messages",
          title: "Community & Engagement",
          text: "We manage the conversations around your brand, from comments and DMs to everyday community interactions.",
          tags: ["Community Management", "Moderation", "Response SLA"],
        },
        {
          icon: "people",
          title: "Influencer & UGC",
          text: "From creator discovery and briefs to content and rights, we build a steady stream of creator-led content for your brand.",
          tags: ["Creator Sourcing", "UGC", "Rights Management"],
        },
        {
          icon: "megaphone",
          title: "Paid Social Amplification",
          text: "We put paid behind content that already works. It extends its reach, finds new audiences and drives stronger results.",
          tags: ["Boosting", "Retargeting", "Audience Growth"],
        },
      ],
    },
    creativeWall: {
      eyebrow: "The work",
      title: "Scroll the feed, not the pitch deck.",
      text: "A slice of the content we plan, shoot and publish every week for brands across beauty, fashion, food, home and fitness.",
      reels: [
        { video: "/video/reel-1.mp4" },
        { video: "/video/reel-2.mp4" },
        { video: "/video/reel-17.mp4" },
        { video: "/video/reel-4.mp4" },
        { video: "/video/reel-5.mp4" },
        { video: "/video/reel-6.mp4" },
        { video: "/video/reel-7.mp4" },
        { video: "/video/reel-8.mp4" },
        { video: "/video/reel-16.mp4" },
        { video: "/video/reel-15.mp4" },
      ],
      previousButton: "Previous reel",
      nextButton: "Next reel",
      dotButton: "Go to slide {number}",
    },
    caseStudies: {
      eyebrow: "Case studies",
      title: "Proof of delivery, not a portfolio wall.",
      text: "Three accounts, three different problems, one method. Scroll through the numbers.",
      items: [
        {
          tag: "Carron Clothing",
          title: "Product Stories That Turned Store Content Into 90K+ Views.",
          text: "Product-led short-form storytelling has worked particularly well for in-store content, showcasing product ideas and the store experience in an engaging way. This approach helped generate 90K+ views in a single month, demonstrating the impact of concise, product-focused storytelling.",
          image: pic("/ads/carron.png", "Carron Clothing case study"),
          metrics: [
            { value: "90K+", label: "Views" },
            { value: "90", label: "Engagement" },
            { value: "160", label: "Profile visits" },
          ],
        },
        {
          tag: "Manba Finance",
          title: "From Loans to Life’s Next Big Move.",
          text: "A storytelling-led social strategy helped Manba Finance transform financial communication into relatable conversations around mobility, ambition and everyday progress. It made the brand more relevant to the people it aims to empower.",
          image: pic("/ads/manbaa.png", "Manba Finance case study"),
          metrics: [
            { value: "37%", label: "Views growth" },
            { value: "20%", label: "Profile visits" },
          ],
        },
        {
          tag: "Supersox",
          title: "From Functional Socks to a Brand People Want to Wear.",
          text: "A content-first social strategy built around culture, storytelling and everyday relevance helped Supersox move beyond product-led communication and made performance socks more relevant, relatable and worth talking about.",
          image: pic("/ads/supersox.png", "Supersox case study"),
          metrics: [
            { value: "42,992", label: "Interactions" },
            { value: "12.5%", label: "Monthly follower growth" },
          ],
        },
      ],
      button: link("Get a plan like this", "#audit"),
    },
    whyUs: {
      eyebrow: "Why Bombay Blokes",
      title: "A social media agency that behaves like your in-house team.",
      text: "Most brands don't have a content problem they have a consistency problem. We take ownership of the whole social presence so the brand shows up the same way every single week.",
      image: pic(
        "/ads/team.webp",
        "The Bombay Blokes social media team reviewing a content grid in their Mumbai studio",
      ),
      items: [
        "One team for strategy, content, design and community: no hand-offs, no tone drift.",
        "An in-house studio in Mumbai, so shoots happen on schedule and creative stays on brand.",
        "A visible content calendar and a monthly report written in plain language.",
        "Paid social used only to amplify what's already working organically.",
      ],
      button: link("Get your free social audit", "#audit"),
    },
    process: {
      eyebrow: "How we work",
      title: "From A Feed That Exists To A Feed That Matters.",
      steps: [
        {
          title: "Audit",
          text: "We review your social presence, content history and competitors to understand what’s working, what’s missing and where there’s room to grow.",
        },
        {
          title: "Strategy",
          text: "We define your positioning, content pillars, formats and platform strategy, all built around your audience and goals.",
        },
        {
          title: "Creative Direction",
          text: "We build the visual language, content formats and creative direction that make your brand recognisable.",
        },
        {
          title: "Production",
          text: "We turn the strategy into content. Shoots, reels, motion and design are all produced in-house.",
        },
        {
          title: "Publish & Engage",
          text: "We manage calendars, publishing and community, so your content stays consistent and your audience stays engaged.",
        },
        {
          title: "Report & Optimise",
          text: "We track what’s working, learn from the data and continuously refine the content, strategy and distribution.",
        },
      ],
    },
    testimonials: {
      eyebrow: "Client words",
      items: [
        {
          quote:
            "Working with Bombay Blokes has been seamless from day one. Their understanding of content and their ability to execute consistently has completely changed how our brand shows up on social.",
          name: "Kaushik Shah",
          role: "Founder, D2C beauty brand",
        },
        {
          quote:
            "They took over strategy, shoots and community management and gave us back our week. The feed finally has a personality and our DMs are full of real buyers.",
          name: "Alex Kriplani",
          role: "Marketing Head, home & living",
        },
        {
          quote:
            "From social media marketing to creative direction, they consistently deliver work we're proud to publish. Genuinely one of the best social media agencies in Mumbai.",
          name: "Tilika Vispute",
          role: "Co-founder, fashion label",
        },
        {
          quote:
            "The team understood our brand from the start and brought a clear strategy to our social presence. The content feels sharper, more consistent and much more aligned with the business.",
          name: "Rohan Mehta",
          role: "Founder, consumer brand",
        },
        {
          quote:
            "What stood out was how hands-on and consistent the team was. From creative ideas to execution and reporting, everything felt organised and purposeful.",
          name: "Ananya Kapoor",
          role: "Brand Manager, lifestyle brand",
        },
      ],
      previousButton: "Previous testimonial",
      nextButton: "Next testimonial",
      dotButton: "Go to testimonial {number}",
    },
    faq: {
      eyebrow: "FAQ",
      title: "Straight answers before you spend.",
      text: "Still unsure? Send us your handle and we'll tell you honestly whether you need an agency yet.",
      items: [
        {
          question: "What does a social media marketing agency actually do?",
          answer:
            "We own your social presence end to end: strategy and content pillars, creative direction, photo and reel production, publishing, community management and monthly reporting. You approve, we ship.",
        },
        {
          question: "How much does social media management cost in Mumbai?",
          answer:
            "Retainers typically start around ₹60,000 a month for a single-platform content and management scope, and scale with shoot volume, platforms and creator work. We quote after the free audit so the number matches the actual output.",
        },
        {
          question: "Is this organic social or paid social?",
          answer:
            "The core of what we do is organic: strategy, content, storytelling and engagement. Paid social is a supporting layer we use to amplify posts that already perform, never a replacement for a real content system.",
        },
        {
          question: "Which platforms do you manage?",
          answer:
            "Instagram, YouTube Shorts, LinkedIn, Facebook and Pinterest are the usual mix. We recommend platforms based on where your buyers actually spend time rather than covering all of them thinly.",
        },
        {
          question: "Do you produce the content or do we send it?",
          answer:
            "We produce it. Shoots, reels, motion graphics and design happen in-house at our Mumbai studio, with a monthly batch shoot plus reactive content through the month.",
        },
        {
          question: "How quickly will we see results?",
          answer:
            "Expect a visibly better grid within the first month, meaningful reach and engagement movement by month two to three, and compounding growth from there as the content library builds.",
        },
      ],
    },
    finalCta: {
      title: "Let's make your brand worth following.",
      text: "Free social audit: your profiles, your content, three competitors and the first three things we'd change.",
      button: link("Get my free audit", "#audit"),
      phoneButton: link("Talk to a strategist", "tel:+919833037816"),
    },
  },
  /** Parts both pages show */
  adsShared: {
    header: {
      logo: pic("/lp/logo-ink.svg", "Bombay Blokes Logo"),
      revenueLabel: "Revenue:",
      revenueStart: 1000,
      menuButton: "Toggle menu",
    },
    logos: {
      title: "Brands That Trust Our Work",
      firstRow: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(logo),
      secondRow: [11, 12, 13, 14, 15, 16, 17, 18, 19, 20].map(logo),
    },
    footer: {
      logo: pic("/lp/logo-ink.svg", "Bombay Blokes Logo"),
      instagram: link("Instagram", "https://www.instagram.com/bombay_blokes"),
      linkedin: link(
        "LinkedIn",
        "https://in.linkedin.com/company/bombay-blokes-digital-solutions-llp",
      ),
      copyright: "Copyright ©{year} Bombay Blokes. All rights reserved.",
    },
    /** The bar at the bottom of phones */
    mobileBar: {
      text: "Ready to grow?",
      button: link("Get free audit", "#audit"),
    },
    popup: {
      eyebrow: "Ready to grow?",
      title: "Let's build a strategy that works for your brand.",
      text: "Get a clear view of what's working, what's missing and where your next growth opportunity is.",
      button: "Get Your Free Audit",
      closeButton: "Close popup",
    },
  },
};
