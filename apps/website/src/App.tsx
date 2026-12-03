import { useEffect, useRef, useState } from "react";
import { copy, type Language } from "./copy";
import { Flower, Fold, Sun } from "./Illustrations";

function initialLanguage(): Language {
  try {
    return localStorage.getItem("kartichkata-language") === "en" ? "en" : "bg";
  } catch {
    return "bg";
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [opened, setOpened] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const t = copy[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", t.description);
    for (const property of ["og:title", "twitter:title"])
      document
        .querySelector(`meta[property="${property}"], meta[name="${property}"]`)
        ?.setAttribute("content", t.title);
    for (const property of ["og:description", "twitter:description"])
      document
        .querySelector(`meta[property="${property}"], meta[name="${property}"]`)
        ?.setAttribute("content", t.description);
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute("content", language === "bg" ? "bg_BG" : "en_GB");
    document
      .querySelector('meta[name="twitter:image:alt"]')
      ?.setAttribute(
        "content",
        language === "bg"
          ? "kartichkata. — Лични истории, сгънати в картичка."
          : "kartichkata. — Personal stories, folded into a card.",
      );
    document
      .querySelector('meta[property="og:image:alt"]')
      ?.setAttribute(
        "content",
        language === "bg"
          ? "kartichkata. — Лични истории, сгънати в картичка."
          : "kartichkata. — Personal stories, folded into a card.",
      );
    try {
      localStorage.setItem("kartichkata-language", language);
    } catch {
      /* The page also works without storage. */
    }
  }, [language, t]);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    root.current
      ?.querySelectorAll("[data-reveal]")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className="site-shell">
      <a className="skip-link" href="#main">
        {t.skip}
      </a>
      <header className="header wrap">
        <a className="brand" href="#" aria-label="kartichkata">
          <img
            src="/brand/logo-dark.svg"
            width="224"
            height="46"
            alt="kartichkata."
          />
        </a>
        <div className="language-switch" role="group" aria-label={t.language}>
          <button
            type="button"
            lang="bg"
            aria-label="Български"
            aria-pressed={language === "bg"}
            onClick={() => setLanguage("bg")}
          >
            БГ
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            lang="en"
            aria-label="English"
            aria-pressed={language === "en"}
            onClick={() => setLanguage("en")}
          >
            EN
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section className="hero wrap" aria-labelledby="hero-title">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="tiny-star" aria-hidden="true">
                ✳
              </span>
              {t.label}
            </p>
            <h1 id="hero-title">
              {t.hero.map((line, i) => (
                <span key={i} className={i === 2 ? "italic" : ""}>
                  {line}
                </span>
              ))}
            </h1>
            <p className="hero-intro">{t.intro}</p>
          </div>
          <div className="paper-scene" aria-hidden="true">
            <span className="scene-coordinate">K — 001</span>
            <div className="back-paper">
              <span className="address-lines" />
              <span className="postmark">
                kartichkata
                <br />
                {language === "bg" ? "ОТ СЪРЦЕ" : "WITH CARE"}
                <br />♡
              </span>
            </div>
            <div className="hero-card">
              <div className="card-topline">
                <span>kartichkata.</span>
                <span>01 — ∞</span>
              </div>
              <Sun className="sun" />
              <p>{t.card}</p>
              <span className="card-foot">{t.cardSmall}</span>
            </div>
            <div className="folded-corner" />
            <div className="hand-note">
              {t.note}
              <svg viewBox="0 0 130 65" fill="none">
                <path
                  d="M7 8q108-5 103 43m-12-8 12 9 10-13"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </div>
            <span className="scene-spark spark-one">✧</span>
            <span className="scene-spark spark-two">✦</span>
          </div>
          <div className="hero-bottom">
            <a href="#about">
              <span className="down-arrow" aria-hidden="true">
                ↓
              </span>
              {t.scroll}
            </a>
            <span>{t.digital}</span>
          </div>
        </section>
        <section
          id="about"
          className="about wrap section-space"
          aria-labelledby="about-title"
        >
          <div data-reveal>
            <p className="eyebrow">{t.aboutLabel}</p>
            <h2 id="about-title">
              {t.aboutTitle.map((line, i) => (
                <span key={i} className={i === 0 ? "italic" : ""}>
                  {line}
                </span>
              ))}
            </h2>
            <div className="botanical-note">
              <Flower />
              <span aria-hidden="true">{t.note}</span>
            </div>
          </div>
          <div className="about-prose" data-reveal>
            <Fold className="prose-fold" />
            {t.about.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <p className="about-end">{t.aboutEnd}</p>
            <div className="signature" aria-hidden="true">
              kartichkata.
            </div>
          </div>
        </section>
        <section
          className="occasions section-space"
          aria-labelledby="occasions-title"
        >
          <div className="wrap">
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">{t.occasionsLabel}</p>
                <h2 id="occasions-title">
                  {t.occasionsTitle[0]}
                  <br />
                  <em>{t.occasionsTitle[1]}</em>
                </h2>
              </div>
              <p>{t.occasionsIntro}</p>
            </div>
            <div className="occasion-list">
              {t.occasions.map(([title, detail], i) => (
                <div className="occasion-row" key={i} data-reveal>
                  <span className="occasion-index">0{i + 1}</span>
                  <h3>{title}</h3>
                  <span className="occasion-flourish" aria-hidden="true">
                    {["☼", "✳", "↗", "✧", "✴", "∞"][i]}
                  </span>
                  <p>{detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section
          className="process section-space"
          aria-labelledby="process-title"
        >
          <div className="wrap">
            <div className="process-top" data-reveal>
              <div>
                <p className="eyebrow">{t.processLabel}</p>
                <h2 id="process-title">
                  {t.processTitle[0]}
                  <br />
                  <em>{t.processTitle[1]}</em>
                </h2>
              </div>
              <div className="process-aside">
                <Fold />
                <p>{t.processIntro}</p>
              </div>
            </div>
            <div className="process-notes">
              {t.process.map(([title, text], i) => (
                <article key={i} data-reveal>
                  <span className="process-number">
                    0{i + 1}
                    <span aria-hidden="true"> /</span>
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <div className="process-thread" aria-hidden="true">
              <svg viewBox="0 0 1000 80" preserveAspectRatio="none">
                <path d="M0 50C150 0 190 90 340 30S500 90 660 30 850 90 1000 20" />
              </svg>
              <span>✦</span>
            </div>
          </div>
        </section>
        <section
          className="closing wrap section-space"
          aria-labelledby="closing-title"
          data-reveal
        >
          <p className="eyebrow">{t.closingLabel}</p>
          <h2 id="closing-title">
            {t.closing.map((line, i) => (
              <span key={i} className={i === 1 ? "italic" : ""}>
                {line}
              </span>
            ))}
          </h2>
          <button
            className={`envelope-button ${opened ? "is-open" : ""}`}
            type="button"
            onClick={() => setOpened((value) => !value)}
            aria-expanded={opened}
            aria-controls="little-message"
            aria-label={opened ? t.close : t.open}
          >
            <span className="envelope-back" />
            <span
              id="little-message"
              className="little-message"
              aria-hidden={!opened}
            >
              {t.surprise}
            </span>
            <span className="envelope-front" />
            <span className="envelope-flap" />
            <span className="envelope-seal" aria-hidden="true">
              k.
            </span>
          </button>
          <span className="sr-only" role="status">
            {opened ? t.surprise : ""}
          </span>
          <p className="envelope-caption">
            {opened ? t.close : t.open}
            <span aria-hidden="true"> ↗</span>
          </p>
          <p className="closing-note">{t.endNote}</p>
        </section>
      </main>
      <footer className="footer wrap">
        <div>
          <img
            src="/brand/logo-dark.svg"
            width="190"
            height="39"
            alt="kartichkata."
          />
          <p>{t.footer}</p>
        </div>
        <p className="footer-note">{t.footerNote}</p>
        <span className="copyright">
          © {new Date().getFullYear()} kartichkata
        </span>
      </footer>
    </div>
  );
}
