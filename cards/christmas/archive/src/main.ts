import '@fontsource/caveat/latin-500.css';
import './styles/main.scss';
import logo from './assets/logo.svg?raw';
import wordmark from './assets/logo-small.svg?raw';
import { christmasConfig } from './config/christmas';
import { archiveCards } from './services/christmas';
import { archiveSection, mountArchive } from './components/archive';
import { featuredSection, mountFeatured } from './components/featured';
import { createLightbox } from './components/lightbox';
import { mountSnowfall } from './components/snowfall';
import { flourish, icons, illustration, star } from './components/ui';

document.querySelector('#app')!.innerHTML = `
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="top-stripe" aria-hidden="true"></div>
  <header class="site-header paper">
    <nav class="shell nav-layout" aria-label="Main navigation">
      <a class="nav-brand" href="#" aria-label="Mery Christmas · Back to top">${wordmark}</a>
      <div class="nav-actions">
        <a class="nav-archive eyebrow" href="#archive">The Archive ${icons.arrow}</a>
        <button class="snow-toggle" type="button" aria-label="Snowfall" aria-pressed="false">${icons.snow}</button>
      </div>
    </nav>
  </header>
  <main id="main" tabindex="-1">
    <section class="hero paper" aria-labelledby="hero-title">
      <div class="hero-botanical hero-botanical--left" aria-hidden="true">
        ${illustration('ornament', 'ornament ornament--left')}
        ${illustration('pine-branch', 'pine')}
      </div>
      <div class="hero-botanical hero-botanical--right" aria-hidden="true">
        ${illustration('ornament', 'ornament ornament--right')}
        ${illustration('pine-branch', 'pine')}
      </div>
      <div class="hero-content">
        <p class="eyebrow hero-eyebrow">A Little Christmas Tradition</p>
        <h1 id="hero-title">${logo}</h1>
        <p class="hero-note">Another year, another questionable<br>Christmas card.</p>
        ${flourish}
      </div>
    </section>
    ${featuredSection(christmasConfig.featuredYear)}
    ${archiveSection}
    <section class="closing paper" aria-labelledby="closing-title">
      <div class="closing-inner">
        <span class="closing-star closing-star--left" aria-hidden="true">${star}</span>
        ${illustration('holly', 'closing-holly')}
        <h2 class="display" id="closing-title"><em>Same friends.<br>Same joke.<br>Different Christmas.</em></h2>
        <p>Some traditions are simply too good to retire.</p>
        <span class="closing-star closing-star--right" aria-hidden="true">${star}</span>
      </div>
    </section>
  </main>
  <footer class="footer">
    ${wordmark}
    <p>Made with love, questionable humor<br>&amp; Christmas spirit.</p>
    <p class="eyebrow">North Pole Approved · Est. ${christmasConfig.establishedYear}</p>
  </footer>
  <canvas class="snowfall" aria-hidden="true" hidden></canvas>`;

const open = createLightbox();
const archived = archiveCards(christmasConfig, Date.now());
const viewerCards = () => {
  const released = releasedCard();
  return released ? [released, ...archived] : archived;
};
const releasedCard = mountFeatured(christmasConfig, open, viewerCards);
mountArchive(archived, open, viewerCards);
mountSnowfall(document.querySelector('.snow-toggle')!, document.querySelector('.snowfall')!);
