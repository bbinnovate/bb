/* eslint-disable @next/next/no-img-element -- art is pre-sized webp, and the scene reads the same files */
import Link from "next/link";
import { Fragment } from "react";
import Menu from "@/components/site/menu";
import Rich from "@/components/site/rich";
import { content } from "@/lib/cms";
import { beside, plain, quiet } from "@/lib/cms/marks";
import { size } from "@/lib/content";
import { menuStops } from "@/lib/menu";
import LandingRoot from "./LandingRoot";
import "./landing.css";

// Uploads are resized on the way out; the pictures in public/lp are already the right size.
const Pic = ({ i, className, lazy = true }) => {
  const { src, width, height, alt } = size(i);
  return (
    <img
      className={className}
      src={
        src.startsWith("/")
          ? src
          : `/_next/image?url=${encodeURIComponent(src)}&w=1440&q=75`
      }
      loading={lazy ? "lazy" : undefined}
      width={width}
      height={height}
      alt={alt}
    />
  );
};
const Go = ({ l, className }) =>
  l.href.startsWith("/") ? (
    <Link className={className} href={l.href}>
      {l.label}
    </Link>
  ) : (
    <a className={className} href={l.href}>
      {l.label}
    </a>
  );
/** A text with the visitor's own brand name in it, once they paint one on the hoarding. */
const Brand = ({ text, word }) => {
  const [a, b = ""] = text.split("{brand}");
  return (
    <>
      {a}
      <span data-brand={plain(word)}>{word}</span>
      {b}
    </>
  );
};

export default async function Landing() {
  const { page } = await content(),
    { home: t, site } = page,
    { nav, hero, results, services, studios, ai, clients, about, brief } = t;
  // what the 3D scene and the brief form need to say
  const copy = JSON.parse(
    plain(
      JSON.stringify({
        hoarding: t.hoarding,
        phone: site.contact.phone,
        email: site.contact.email,
        play: studios.play,
        pause: studios.pause,
        brief,
      }),
    ),
  );
  return (
    <LandingRoot copy={copy}>
      <a className="skip" href="#work">
        {nav.skip}
      </a>
      <div id="city" aria-hidden="true"></div>

      <header id="head">
        <a className="logo" href="#top" aria-label="Bombay Blokes, back to top">
          {[site.logos.dark, site.logos.light, site.logos.onGold].map(
            (l, i) => (
              <Pic key={i} i={quiet(l)} lazy={false} />
            ),
          )}
        </a>
        <nav aria-label="Main">
          {site.header.links.map((l, i) => (
            <Go key={i} l={l} />
          ))}
        </nav>
        <a className="btn small" href="#start">
          {nav.button}
        </a>
        <Menu
          stops={menuStops(page)}
          logo={quiet(size(site.logos.onGold))}
          open={site.header.menuButton}
          close={site.header.closeButton}
          contact={site.contact}
          className="menu"
        />
      </header>

      <main>
        <section className="see hero" id="top" data-tone="scene">
          <h1>{hero.title}</h1>
          <picture id="poster">
            <source media="(max-width:760px)" srcSet="/lp/poster-m.webp" />
            <img src="/lp/poster-d.webp" width={1440} height={900} alt="" />
          </picture>
          <div className="deck">
            <div className="dash">
              <div>
                <p className="offer">{hero.offer}</p>
                <p className="names">{hero.names}</p>
              </div>
              <form id="paint">
                <label htmlFor="brand">{hero.paintLabel}</label>
                <p id="up" hidden>
                  <Rich linkClass="">{hero.painted}</Rich>
                </p>
                <div>
                  <input
                    id="brand"
                    name="organization"
                    maxLength={22}
                    autoComplete="organization"
                    placeholder={hero.placeholder}
                  />
                  <button className="btn" type="submit">
                    {hero.button}
                  </button>
                </div>
              </form>
            </div>
            <a className="more" href="#work">
              {hero.scroll}
            </a>
          </div>
          <p id="painted" className="vh" role="status"></p>
        </section>

        <section
          className="see drive"
          id="work"
          data-tone="scene"
          aria-labelledby="wh"
        >
          <h2 id="wh" className="vh">
            Our work
          </h2>
          {t.work.map((w, i) => (
            <Fragment key={i}>
              {i == 3 && (
                <div className="night" data-key="sea">
                  <p>
                    <Brand text={t.night.text} word={t.night.brand} />
                  </p>
                </div>
              )}
              <article
                className={`stop ${i == 1 ? "r" : "l"}`}
                data-board={i + 1}
              >
                <Pic i={w.image} className="still" />
                <div className="card">
                  <h3>{w.name}</h3>
                  <p className="won">{w.headline}</p>
                  <p>{w.text}</p>
                  <p className="did">{w.did}</p>
                  <Go l={w.link} />
                </div>
              </article>
            </Fragment>
          ))}
        </section>

        <section
          className="proof"
          id="results"
          data-tone="dark"
          aria-labelledby="rh"
        >
          <h2 id="rh">{results.title}</h2>
          <ul className="ledger">
            {results.rows.map((r, i) => (
              <li key={i}>
                <Link href={r.href}>
                  <h3>{r.name}</h3>
                  <p className="fig">
                    {r.from && (
                      <>
                        {r.from} <i aria-hidden="true"></i>
                        <span className="vh"> to </span>{" "}
                      </>
                    )}
                    <b>{r.to}</b>
                  </p>
                  <p>{r.text}</p>
                </Link>
              </li>
            ))}
          </ul>
          <div className="tally">
            <p>{results.tally}</p>
            <div>
              <a className="btn" href="#start">
                {results.button}
              </a>
              <Go className="btn line-btn" l={results.more} />
            </div>
          </div>
        </section>

        <section
          className="see pav"
          id="services"
          data-tone="gold"
          aria-labelledby="sh"
        >
          <div className="step first">
            <div className="in">
              <h2 id="sh">{services.title}</h2>
            </div>
          </div>
          {services.steps.map((s, i) => (
            <div key={i} className="step" data-v={i}>
              <div className="in">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <p className="did">{s.did}</p>
                {i == services.steps.length - 1 && (
                  <p className="go">
                    <Go className="btn" l={services.button} />
                  </p>
                )}
              </div>
            </div>
          ))}
        </section>

        <section className="studio" id="studios" data-tone="dark">
          <div className="reel">
            <video
              id="reel"
              data-cms={beside(studios.title, "video")}
              muted
              loop
              playsInline
              preload="none"
              poster={studios.poster.src}
              src={studios.video}
              aria-label={studios.poster.alt}
            ></video>
            <button id="play" className="btn small" type="button">
              {studios.pause}
            </button>
          </div>
          <div className="pair">
            <div>
              <h2>{studios.title}</h2>
              <p>{studios.text}</p>
              <Go className="btn" l={studios.button} />
            </div>
          </div>
          <div className="ai">
            <div className="aih">
              <h2>{ai.title}</h2>
              <p>{ai.text}</p>
              <Go className="btn" l={ai.button} />
            </div>
            <div
              className="strip"
              id="strip"
              tabIndex={0}
              role="group"
              aria-label="Images made with Bomb.AI"
            >
              {ai.images.map((m, i) => (
                <img key={i} src={size(m).src} loading="lazy" alt={m.alt} />
              ))}
            </div>
            <div className="arrows">
              <button type="button" className="btn small" data-go="-1">
                {ai.previous}
              </button>
              <button type="button" className="btn small" data-go="1">
                {ai.next}
              </button>
            </div>
          </div>
        </section>

        <section
          className="wall"
          id="clients"
          data-tone="light"
          aria-labelledby="ch"
        >
          <div className="wh">
            <h2 id="ch">{clients.title}</h2>
            <p>{clients.text}</p>
            <Go className="btn" l={clients.button} />
          </div>
          <ul id="posters">
            {clients.posters.map((p, i) => (
              <li key={i}>
                <Pic i={p.image} />
                <span>{p.name}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="line"
          id="about"
          data-tone="light"
          aria-labelledby="ah"
        >
          <h2 id="ah">{about.title}</h2>
          <div className="track">
            <ol id="stations">
              {about.stops.map((s, i) => (
                <li key={i}>
                  <b>{s.plate}</b>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
              <li className="next">
                <b>{about.next.plate}</b>
                <h3>
                  <Brand text="{brand}" word={about.next.title} />
                </h3>
                <p>
                  <Rich linkClass="">{about.next.text}</Rich>
                </p>
              </li>
            </ol>
            <div id="train" aria-hidden="true">
              <svg viewBox="0 0 190 40" width="190" height="40">
                <g fill="#fff" stroke="#12100c" strokeWidth="3">
                  <path d="M2 5h86v27H2zM92 5h72q18 3 23 27H92z" />
                  <path
                    d="M2 21h86v6H2zM92 21h91l2 6H92z"
                    fill="#fab31e"
                    strokeWidth="2"
                  />
                  <path
                    d="M9 10h12v8H9zM50 10h12v8H50zM69 10h12v8H69zM99 10h12v8H99zM136 10h12v8h-12zM156 10h11l6 8h-17z"
                    fill="#12100c"
                    stroke="none"
                  />
                  <path d="M28 8h14v24H28zM116 8h14v24h-14z" />
                </g>
                <g fill="#12100c">
                  <circle cx="16" cy="35" r="4" />
                  <circle cx="72" cy="35" r="4" />
                  <circle cx="106" cy="35" r="4" />
                  <circle cx="164" cy="35" r="4" />
                </g>
              </svg>
            </div>
          </div>
          <figure>
            <Pic i={about.photo} />
            <figcaption>
              <p>{about.caption}</p>
              <Go className="btn" l={about.button} />
            </figcaption>
          </figure>
        </section>

        <section className="see last" id="contact" data-tone="dark">
          <h2 className="vh">{copy.hoarding.last}</h2>
        </section>
        <section
          className="brief"
          id="start"
          data-tone="gold"
          aria-labelledby="bh"
        >
          <div>
            <h2 id="bh">{brief.title}</h2>
            <p>
              <Rich linkClass="">{brief.projects}</Rich>
            </p>
            <p>
              <Rich linkClass="">{brief.jobs}</Rich>
            </p>
          </div>
          <form id="brief" noValidate>
            <label htmlFor="b-name">
              {brief.name}
              <input id="b-name" autoComplete="name" required />
            </label>
            <label htmlFor="b-brand">
              {brief.brand}
              <input id="b-brand" autoComplete="organization" />
            </label>
            <fieldset>
              <legend>{brief.needsTitle}</legend>
              <div id="needs">
                {brief.needs.map((n, i) => (
                  <label key={i} htmlFor={`n${i}`}>
                    <input type="checkbox" id={`n${i}`} value={plain(n)} />
                    <span>{n}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label htmlFor="b-reach">
              {brief.reach}
              <input id="b-reach" autoComplete="email" required />
            </label>
            <label htmlFor="b-note">
              {brief.note}
              <textarea id="b-note" rows={3}></textarea>
            </label>
            <p id="err" role="alert"></p>
            <button className="btn" type="submit">
              {brief.send}
            </button>
            <div id="done" hidden tabIndex={-1}>
              <h3>{brief.doneTitle}</h3>
              <p>
                <Rich linkClass="">{brief.doneText}</Rich>
              </p>
              <pre id="text"></pre>
              <p>
                <button className="btn" id="copy" type="button">
                  {brief.copy}
                </button>
                <a
                  className="btn"
                  id="mail"
                  href={`mailto:${site.contact.email}`}
                >
                  {brief.again}
                </a>
              </p>
            </div>
          </form>
        </section>
      </main>

      <footer data-tone="dark">
        <Pic i={site.logos.light} />
        <nav aria-label="Footer">
          {site.footer.links.map((l, i) => (
            <Go key={i} l={l} />
          ))}
        </nav>
        <p>{site.footer.copyright}</p>
      </footer>
    </LandingRoot>
  );
}
