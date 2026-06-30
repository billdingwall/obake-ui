// Live preview markup, keyed by manifest component name.
// Rendered (via v-html) into each catalog card so the compiled component CSS
// (@obake-ui/components, loaded globally in theme/index.js) styles it for real.
//
// Components that are overlay- or JS-driven (modal, popup, tooltip on hover,
// loaders) are shown in a representative static state. Anything without an entry
// falls back to a "no preview" note in the catalog.

const AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'>" +
      "<rect width='80' height='80' fill='%2328B1CC'/>" +
      "<text x='40' y='52' font-size='34' fill='white' text-anchor='middle' " +
      "font-family='sans-serif'>OU</text></svg>"
  );

const ICON_SVG =
  '<svg class="icon" viewBox="0 0 24 24" width="28" height="28" style="font-size:1.75rem">' +
  '<path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';

export const examples = {
  article: `
    <div class="article">
      <h4>Article</h4>
      <p>Readable body copy with an <a href="#">inline link</a> set in the body typescale.</p>
    </div>`,

  avatar: `
    <span class="avatar avatar--sm"><img src="${AVATAR}" alt=""></span>
    <span class="avatar avatar--md"><img src="${AVATAR}" alt=""></span>
    <span class="avatar avatar--lg"><img src="${AVATAR}" alt=""></span>`,

  button: `
    <button class="button">Filled</button>
    <button class="button button--tonal">Tonal</button>
    <button class="button button--outlined">Outlined</button>
    <button class="button button--text">Text</button>`,

  "button-group": `
    <div class="button-group">
      <button class="button button--outlined">One</button>
      <button class="button button--outlined">Two</button>
      <button class="button button--outlined">Three</button>
    </div>`,

  checkbox: `
    <div class="checkbox">
      <input class="checkbox__input" id="ex-cb-1" type="checkbox" checked>
      <label class="checkbox__label" for="ex-cb-1">Checked</label>
    </div>
    <div class="checkbox checkbox--radio">
      <input class="checkbox__input" id="ex-cb-2" type="checkbox">
      <label class="checkbox__label" for="ex-cb-2">Radio style</label>
    </div>`,

  daypicker: `
    <div class="daypicker">
      <span class="day">M</span><span class="day">T</span><span class="day">W</span>
      <span class="day day--event">T</span><span class="day">F</span>
    </div>`,

  divider: `
    <span style="display:block;width:100%">Above</span>
    <hr class="divider">
    <span style="display:block;width:100%">Below</span>`,

  "experience-card": `
    <div class="experience-card">
      <div class="experience-card__item">
        <span class="experience-card__year">2024</span>
        <span class="experience-card__focus">Design Systems</span>
      </div>
    </div>`,

  "experience-item": `
    <div class="experience-item">
      <div class="experience-item__content">
        <span class="experience-item__role">Senior Engineer</span>
        <p class="experience-item__description">Built and shipped the design system.</p>
      </div>
    </div>`,

  feedback: `
    <div class="feedback feedback--positive">
      <div class="feedback__title">Saved successfully</div>
    </div>
    <div class="feedback feedback--negative">
      <div class="feedback__title">Something went wrong</div>
    </div>`,

  "field-group": `
    <div class="field-group">
      <input class="input" placeholder="First name">
      <input class="input" placeholder="Last name">
    </div>`,

  icon: ICON_SVG,

  input: `<input class="input" value="Editable text">`,

  "input-group": `
    <div class="input-group">
      <input class="input" placeholder="Search…">
    </div>`,

  list: `
    <ul class="list">
      <li class="list__item">First item</li>
      <li class="list__item">Second item</li>
      <li class="list__item">Third item</li>
    </ul>`,

  loader: `
    <div class="loader">
      <div class="pulse-animation">
        <span class="pulse-animation__dot"></span>
        <span class="pulse-animation__dot"></span>
        <span class="pulse-animation__dot"></span>
      </div>
    </div>`,

  modal: `
    <div class="modal" style="position:static;inset:auto;max-width:240px">
      <h4>Modal title</h4>
      <p>Static representation of the modal surface.</p>
    </div>`,

  "pagination-button": `
    <a class="paginate-item paginate-item-is-active">1</a>
    <a class="paginate-item">2</a>
    <a class="paginate-item">3</a>`,

  panel: `
    <div class="panel">
      <div class="panel__header"><span class="panel__title">Panel</span></div>
      <div class="panel__body">
        <div class="panel__row"><div class="panel__cell">Row content</div></div>
      </div>
    </div>`,

  popup: `
    <div class="popup" style="position:static;display:block;max-width:220px">
      <p>Static representation of the popup surface.</p>
    </div>`,

  "portfolio-item": `
    <div class="portfolio-item">
      <div class="portfolio-item__content">
        <h4 class="portfolio-item__title">Project title</h4>
        <p class="portfolio-item__desc">A short project description.</p>
      </div>
    </div>`,

  progress: `
    <div class="progress-bar"><div class="progress-bar__status" style="width:65%"></div></div>`,

  section: `
    <div class="section" style="padding:1rem">
      <p>Section surface content.</p>
    </div>`,

  "select-box": `
    <select class="select-box">
      <option>Choose an option</option>
      <option>Second option</option>
    </select>`,

  slider: `
    <div class="slider">
      <div class="slider__track" style="display:flex;gap:.5rem">
        <div style="flex:0 0 60%;height:60px;background:var(--sys-color-primary-container);border-radius:8px"></div>
        <div style="flex:0 0 60%;height:60px;background:var(--sys-color-primary-container);border-radius:8px"></div>
      </div>
    </div>`,

  "step-nav": `
    <div class="step-nav">
      <ol class="step-nav__steps">
        <li class="step-nav__step"><span class="step-nav__step-icon">1</span><span class="step-nav__step-title">Start</span></li>
        <li class="step-nav__step"><span class="step-nav__step-icon">2</span><span class="step-nav__step-title">Details</span></li>
        <li class="step-nav__step"><span class="step-nav__step-icon">3</span><span class="step-nav__step-title">Done</span></li>
      </ol>
    </div>`,

  "summary-list": `
    <dl class="summary-list">
      <div class="summary-list__section">
        <div class="summary-list__item">Name</div>
        <div class="summary-list__item">Obake UI</div>
      </div>
    </dl>`,

  tabs: `
    <div class="tabs">
      <div class="tabs__header">
        <div class="tabs__header-item is-active">Tab one</div>
        <div class="tabs__header-item">Tab two</div>
      </div>
      <div class="tabs__content-item is-active">Tab one content.</div>
    </div>`,

  toggle: `
    <span class="toggle">
      <input class="toggle__input" type="checkbox" checked>
      <label class="toggle__label">On</label>
    </span>`,

  tooltip: `
    <span class="tooltip tooltip--text" data-tooltip="This is the tooltip content shown on hover.">Hover for a tooltip</span>`,
};
