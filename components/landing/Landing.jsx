/* eslint-disable @next/next/no-img-element -- art is pre-sized webp, and the scene reads the same files */
import Link from 'next/link';
import LandingRoot from './LandingRoot';
import './landing.css';


const POSTERS = [
  ['supersox', 'Supersox', 'Kartik Aaryan crouching in bright socks on an orange poster'],
  ['cadini', 'Cadini Italy', 'Man in a dark suit holding a perfume bottle'],
  ['carron', 'Carron', 'Woman in a pink lehenga on a Navratri poster'],
  ['manba', 'Manba Finance', 'Newspaper front pages carrying Manba Finance ads'],
  ['obuka', 'Obuka', 'Boy kicking a football on a purple poster'],
  ['mbmehta', 'M. B. Mehta & Co.', 'Diamond held in tweezers above a ring'],
  ['antar', 'Antar', 'Figure meditating against a red sky'],
  ['blancora', 'Earth by Blancora', 'Woman in a white embroidered dress'],
  ['ricrac', 'RicRac Kids', 'Orange capsule opened to show a children’s wardrobe'],
  ['scs', 'SCS Sports', 'Black and red pickleball paddle'],
  ['divine', 'Divine Solitaire', 'Woman wearing a solitaire pendant'],
  ['manba2', 'Manba Finance', 'Manba Finance two-wheeler loan hoarding at dusk']
];
const NEEDS = ['Branding', 'Website', 'Social media', 'Performance', 'Video editing', 'Production'];

export default function Landing() {
  return (
    <LandingRoot>
      <a className="skip" href="#work">Skip to our work</a>
      <div id="city" aria-hidden="true"></div>

      <header id="head">
        <a className="logo" href="#top" aria-label="Bombay Blokes, back to top"><img src="/lp/logo-ink.webp" width={1000} height={149} alt="" /><img src="/lp/logo-paper.webp" width={1000} height={149} alt="" /><img src="/lp/logo-gold.webp" width={1000} height={149} alt="" /></a>
        <nav aria-label="Main">
          <a href="#work">Work</a><a href="#services">Services</a><a href="#studios">Studios</a><a href="#clients">Clients</a><a href="#about">About</a>
        </nav>
        <a className="btn small" href="#start">Start a project</a>
        <button id="menu" className="menu" type="button" aria-expanded="false" aria-controls="sheet">Menu</button>
      </header>

      <dialog id="sheet" data-lenis-prevent aria-label="Menu">
        <button type="button" className="menu" id="shut">Close</button>
        <ul>
          <li><Link href="/aboutus">About</Link></li><li><Link href="/services">Services</Link></li>
          <li><Link href="/work">Case studies</Link></li><li><Link href="/clients">Clients</Link></li>
          <li><Link href="/teams">Team</Link></li><li><a href="https://bbstudios.bombayblokes.com">BB Studios</a></li>
          <li><a href="https://bbstudios.bombayblokes.com/bomb.ai">Bomb.AI</a></li><li><Link href="/join-our-team">Careers</Link></li>
          <li><Link href="/investment-estimate-guide">Cost estimator</Link></li><li><Link href="/contactus">Contact</Link></li>
        </ul>
      </dialog>

      <main>
      <section className="see hero" id="top" data-tone="scene">
        <h1>Turning ideas into impact</h1>
        <picture id="poster"><source media="(max-width:760px)" srcSet="/lp/poster-m.webp" /><img src="/lp/poster-d.webp" width={1440} height={900} alt="" /></picture>
        <div className="dash">
          <div><p className="offer">Bombay Blokes is a digital agency in Mumbai. We do branding, websites, performance marketing and production.</p>
          <p className="names">Clients include JioHotstar, Parle Agro, Supersox and Manba Finance.</p></div>
          <form id="paint">
            <label htmlFor="brand">Put your brand on the hoarding</label><p id="up" hidden>Looks good up there. <a href="#start">Start the project</a></p>
            <div><input id="brand" name="organization" maxLength={22} autoComplete="organization" placeholder="Your brand name" /><button className="btn" type="submit">Paint it</button></div>
          </form>
        </div>
        <p id="painted" className="vh" role="status"></p>
      </section>

      <section className="see drive" id="work" data-tone="scene" aria-labelledby="wh">
        <h2 id="wh" className="vh">Our work</h2>
        <article className="stop l" data-board="1">
          <img className="still" src="/lp/case-scs.webp" loading="lazy" width={1600} height={600} alt="SCS Sports Instagram feed on a phone" />
          <div className="card"><h3>SCS Sports</h3><p className="won">₹0 to ₹40L+ a month online</p><p>37 years in sports retail and nothing sold online. Eight months later, this. Return on ad spend reached 12x.</p><p className="did">Meta ads, social media, SEO</p><Link href="/work/performance-marketing/scssports">Read the SCS Sports case study</Link></div>
        </article>
        <article className="stop r" data-board="2">
          <img className="still" src="/lp/case-mrblox.webp" loading="lazy" width={1600} height={600} alt="Mr Blox online store on a desktop screen" />
          <div className="card"><h3>Mr Blox</h3><p className="won">A toy shop led by a panda</p><p>For kids over three, and the parents who pay. The mascot runs through a clutter-free store that loads fast.</p><p className="did">UI/UX, Shopify</p><Link href="/work/website-development/mrblox">Read the Mr Blox case study</Link></div>
        </article>
        <article className="stop l" data-board="3">
          <img className="still" src="/lp/case-mst.webp" loading="lazy" width={1600} height={600} alt="My Suit Tailor website on a desktop screen" />
          <div className="card"><h3>My Suit Tailor</h3><p className="won">A bespoke suit, designed on screen</p><p>Customers design the suit in a real-time builder, then a step-by-step guide helps them measure themselves.</p><p className="did">UI/UX, Shopify, SEO</p><Link href="/work/website-development/mysuittailor">Read the My Suit Tailor case study</Link></div>
        </article>
        <div className="night" data-key="sea"><p>Mumbai doesn’t sleep. Nor will <span data-brand>your brand</span>.</p></div>
        <article className="stop l" data-board="4">
          <img className="still" src="/lp/case-supersox.webp" loading="lazy" width={1600} height={600} alt="Supersox Instagram feed on a phone" />
          <div className="card"><h3>Supersox</h3><p className="won">From retail brand to online success</p><p>Big in offline retail, dusty online. Reels, bold visuals and tested ads turned scrollers into shoppers.</p><p className="did">Social media, Meta ads, Shopify</p><Link href="/work/social-media-marketing/supersox">Read the Supersox case study</Link></div>
        </article>
      </section>

      <section className="proof" id="results" data-tone="dark" aria-labelledby="rh">
        <h2 id="rh">ROI is our finish line, not likes</h2>
        <ul className="ledger">
          <li><Link href="/work/performance-marketing/scssports"><h3>SCS Sports</h3><p className="fig">₹0 <i aria-hidden="true"></i><span className="vh"> to </span> <b>₹40L+</b></p><p>Online sales a month, in 8 months. Return on ad spend reached 12x.</p></Link></li>
          <li><Link href="/work/performance-marketing/chatterboxlabels"><h3>Chatterbox Labels</h3><p className="fig">₹12L <i aria-hidden="true"></i><span className="vh"> to </span> <b>₹30L+</b></p><p>Sales a month. Return on ad spend held above 3x while spend went up.</p></Link></li>
          <li><Link href="/work/performance-marketing/dancingleaf"><h3>Dancing Leaf</h3><p className="fig">₹5L <i aria-hidden="true"></i><span className="vh"> to </span> <b>₹10L+</b></p><p>Sales a month, in under 6 months. Return on ad spend steady at 3x+.</p></Link></li>
          <li><Link href="/work/performance-marketing/jkdiamondsinstitute"><h3>J.K. Diamonds Institute</h3><p className="fig"><b>+30%</b></p><p>High-quality leads, with no extra budget.</p></Link></li>
        </ul>
        <div className="tally"><p>150+ projects since 2015. 98% client retention. A team of 40.</p><div><a className="btn" href="#start">Start a project</a><Link className="btn line-btn" href="/work">See all case studies</Link></div></div>
      </section>

      <section className="see pav" id="services" data-tone="gold" aria-labelledby="sh">
        <div className="step first"><div className="in"><h2 id="sh">Our services, explained with a vada pav</h2></div></div>
        <div className="step" data-v="0"><div className="in"><h3>Branding is the thecha</h3><p>It adds the flavour and personality. Everything else you make is built on it.</p><p className="did">Brand strategy, logos, identity, visuals</p></div></div>
        <div className="step" data-v="1"><div className="in"><h3>UI/UX is the first bite</h3><p>It decides the whole experience. The first visit should be easy, enjoyable and hard to forget.</p><p className="did">User journeys, wireframes, clickable mockups</p></div></div>
        <div className="step" data-v="2"><div className="in"><h3>Web development is the aftertaste</h3><p>It’s what lingers. A site that loads fast and works properly is the impression people leave with.</p><p className="did">Shopify, Next.js, WordPress, Framer</p></div></div>
        <div className="step" data-v="3"><div className="in"><h3>Digital marketing is the aroma</h3><p>It travels down the street and brings people to the stall.</p><p className="did">Performance marketing, social media, SEO, GEO</p><p className="go"><Link className="btn" href="/investment-estimate-guide">Estimate your project cost</Link></p></div></div>
      </section>

      <section className="studio" id="studios" data-tone="dark">
        <div className="reel">
          <video id="reel" muted loop playsInline preload="none" poster="/lp/studio.jpg" src="/lp/studio.mp4" aria-label="BB Studios showreel: product, fashion, jewellery and industrial films"></video>
          <button id="play" className="btn small" type="button">Pause reel</button>
        </div>
        <div className="pair">
          <div><h2>Light. Camera. Action.</h2><p>BB Studios is our in-house production arm. Shoots, lighting, VFX and motion graphics, all campaign-ready.</p><a className="btn" href="https://bbstudios.bombayblokes.com">Visit BB Studios</a></div>
        </div>
        <div className="ai">
          <div className="aih"><h2>No camera. Bomb.AI.</h2><p>When a shoot can’t get there, we generate it. AI stills, AI motion and prompt engineering, at the speed of culture.</p><a className="btn" href="https://bbstudios.bombayblokes.com/bomb.ai">Open Bomb.AI</a></div>
          <div className="strip" id="strip" tabIndex={0} role="group" aria-label="Images made with Bomb.AI">
            <img src="/lp/ai-5.webp" loading="lazy" alt="White running shoes frozen inside a block of ice on a mountain lake" /><img src="/lp/ai-3.webp" loading="lazy" alt="Pale blue running shoe on blue plinths" /><img src="/lp/ai-4.webp" loading="lazy" alt="Man in sunglasses peeling a mango in low sun" /><img src="/lp/ai-6.webp" loading="lazy" alt="Hands spraying a bottle of Cadini perfume" /><img src="/lp/ai-2.webp" loading="lazy" alt="Orange letter R luggage tag on a cream suitcase" /><img src="/lp/ai-1.webp" loading="lazy" alt="Cadini perfume bottle with a tulip and a slice of lime" />
          </div>
          <div className="arrows"><button type="button" className="btn small" data-go="-1">Previous</button><button type="button" className="btn small" data-go="1">Next</button></div>
        </div>
      </section>

      <section className="wall" id="clients" data-tone="light" aria-labelledby="ch">
        <div className="wh"><h2 id="ch">Stick no bills. Except these.</h2><p>Work we’ve pasted up for clients. JioHotstar, Parle Agro, Ambassador Hotels and Jade Designs are on the roster too.</p><Link className="btn" href="/clients">See all clients</Link></div>
        <ul id="posters">
          {POSTERS.map(([f, name, alt]) => <li key={f}><img src={`/lp/p-${f}.webp`} loading="lazy" width={600} height={750} alt={alt} /><span>{name}</span></li>)}
        </ul>
      </section>

      <section className="line" id="about" data-tone="light" aria-labelledby="ah">
        <h2 id="ah">We got on at Opera House in 2015</h2>
        <div className="track"><ol id="stations">
          <li><b>2015</b><h3>Opera House</h3><p>Two of us in a small office.</p></li>
          <li><b>2018</b><h3>Full cricket team</h3><p>Enough people for an eleven, and 15 active clients.</p></li>
          <li><b>2019</b><h3>Bigger office</h3><p>Parle Agro, Ambassador Hotels and Jade Designs come aboard.</p></li>
          <li><b>2022</b><h3>Team of 30</h3><p>Our biggest office yet, with UI/UX as a core skill.</p></li>
          <li><b>2023</b><h3>BB Studios</h3><p>A full-scale production house opens.</p></li>
          <li><b>2025</b><h3>JioHotstar</h3><p>They become a client. We become 40.</p></li>
          <li className="next"><b>Next</b><h3><span data-brand>Your brand</span></h3><p><a href="#start">Get on here</a></p></li>
        </ol>
        <div id="train" aria-hidden="true"><svg viewBox="0 0 190 40" width="190" height="40"><g fill="#fff" stroke="#12100c" strokeWidth="3"><path d="M2 5h86v27H2zM92 5h72q18 3 23 27H92z"/><path d="M2 21h86v6H2zM92 21h91l2 6H92z" fill="#fab31e" strokeWidth="2"/><path d="M9 10h12v8H9zM50 10h12v8H50zM69 10h12v8H69zM99 10h12v8H99zM136 10h12v8h-12zM156 10h11l6 8h-17z" fill="#12100c" stroke="none"/><path d="M28 8h14v24H28zM116 8h14v24h-14z"/></g><g fill="#12100c"><circle cx="16" cy="35" r="4"/><circle cx="72" cy="35" r="4"/><circle cx="106" cy="35" r="4"/><circle cx="164" cy="35" r="4"/></g></svg></div>
        </div>
        <figure><img src="/lp/team.webp" loading="lazy" width={2200} height={1238} alt="The Bombay Blokes team in black and white clothes in the studio" /><figcaption><p>The squad that turns “what if” into “what’s next”.</p><Link className="btn" href="/join-our-team">Join the team</Link></figcaption></figure>
      </section>

      <section className="see last" id="contact" data-tone="dark"><h2 className="vh">This space is yours</h2></section>
      <section className="brief" id="start" data-tone="gold" aria-labelledby="bh">
        <div>
          <h2 id="bh">For projects and gossip</h2>
          <p>Write to <a href="mailto:hello@bombayblokes.com">hello@bombayblokes.com</a> or call <a href="tel:+919833037816">98330 37816</a>.</p>
          <p>Looking for a job? <a href="mailto:careers@bombayblokes.com">careers@bombayblokes.com</a> or <a href="tel:+917738551454">77385 51454</a>.</p>
        </div>
        <form id="brief" noValidate>
          <label htmlFor="b-name">Your name<input id="b-name" autoComplete="name" required /></label>
          <label htmlFor="b-brand">Your brand<input id="b-brand" autoComplete="organization" /></label>
          <fieldset><legend>What do you need?</legend><div id="needs">{NEEDS.map((n, i) => <label key={n} htmlFor={`n${i}`}><input type="checkbox" id={`n${i}`} value={n} /><span>{n}</span></label>)}</div></fieldset>
          <label htmlFor="b-reach">Email or phone<input id="b-reach" autoComplete="email" required /></label>
          <label htmlFor="b-note">Tell us about it<textarea id="b-note" rows={3}></textarea></label>
          <p id="err" role="alert"></p>
          <button className="btn" type="submit">Email my brief</button>
          <div id="done" hidden tabIndex={-1}><h3>One last step: press send</h3><p>Your brief should now be open in your email app. Nothing there? Copy it and send it to hello@bombayblokes.com.</p><pre id="text"></pre><p><button className="btn" id="copy" type="button">Copy brief</button><a className="btn" id="mail" href="mailto:hello@bombayblokes.com">Open email again</a></p></div>
        </form>
      </section>
      </main>

      <footer data-tone="dark">
        <img src="/lp/logo-paper.webp" width={1000} height={149} loading="lazy" alt="Bombay Blokes" />
        <nav aria-label="Footer"><a href="https://www.instagram.com/bombay_blokes">Instagram</a><a href="https://in.linkedin.com/company/bombay-blokes-digital-solutions-llp">LinkedIn</a><Link href="/blogs">Blogs</Link><Link href="/client-registration">Client registration</Link><Link href="/privacy">Privacy policy</Link><Link href="/terms">Terms and conditions</Link></nav>
        <p>© 2026 Bombay Blokes. All rights reserved.</p>
      </footer>
    </LandingRoot>
  );
}
