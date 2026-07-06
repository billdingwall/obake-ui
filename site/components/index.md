# Component Catalog

Overview of all available components in Obake UI.

<div class="catalog-grid">
<a href="/components/avatar" class="catalog-card">
<div class="catalog-card__preview">
<obake-avatar initials="OU" color="primary"></obake-avatar>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Avatar</h3>
<p class="catalog-card__desc">The avatar component.</p>
</div>
</a>
<a href="/components/button" class="catalog-card">
<div class="catalog-card__preview">
<obake-button variant="filled">Filled</obake-button>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Button</h3>
<p class="catalog-card__desc">The button component.</p>
</div>
</a>
<a href="/components/checkbox" class="catalog-card">
<div class="catalog-card__preview">
<md-checkbox checked></md-checkbox>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Checkbox</h3>
<p class="catalog-card__desc">The checkbox component.</p>
</div>
</a>
<a href="/components/chips" class="catalog-card">
<div class="catalog-card__preview">
<md-assist-chip label="Assist"></md-assist-chip>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Chips</h3>
<p class="catalog-card__desc">The chips component.</p>
</div>
</a>
<a href="/components/dialog" class="catalog-card">
<div class="catalog-card__preview">
<div>
  <obake-button variant="filled" onclick="this.nextElementSibling.show()">Open Dialog</obake-button>
  <md-dialog>
    <div slot="headline">Dialog Headline</div>
    <div slot="content">Dialog content goes here.</div>
    <div slot="actions">
      <obake-button variant="text" onclick="this.closest('md-dialog').close()">Cancel</obake-button>
      <obake-button variant="text" onclick="this.closest('md-dialog').close()">Ok</obake-button>
    </div>
  </md-dialog>
</div>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Dialog</h3>
<p class="catalog-card__desc">The dialog component.</p>
</div>
</a>
<a href="/components/divider" class="catalog-card">
<div class="catalog-card__preview">
<md-divider></md-divider>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Divider</h3>
<p class="catalog-card__desc">The divider component.</p>
</div>
</a>
<a href="/components/elevation" class="catalog-card">
<div class="catalog-card__preview">
<div style="position: relative; width: 100px; height: 100px; border-radius: 8px; background: var(--sys-color-surface);">
  <md-elevation></md-elevation>
</div>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Elevation</h3>
<p class="catalog-card__desc">The elevation component.</p>
</div>
</a>
<a href="/components/fab" class="catalog-card">
<div class="catalog-card__preview">
<md-fab icon="edit"></md-fab>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Fab</h3>
<p class="catalog-card__desc">The fab component.</p>
</div>
</a>
<a href="/components/focus" class="catalog-card">
<div class="catalog-card__preview">
<div style="position: relative; width: 100px; height: 40px; border: 1px solid #ccc; border-radius: 4px;" tabindex="0">
  <md-focus-ring></md-focus-ring>
  <div style="padding: 8px;">Focus Me</div>
</div>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Focus</h3>
<p class="catalog-card__desc">The focus component.</p>
</div>
</a>
<a href="/components/icon" class="catalog-card">
<div class="catalog-card__preview">
<md-icon>search</md-icon>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Icon</h3>
<p class="catalog-card__desc">The icon component.</p>
</div>
</a>
<a href="/components/icon-button" class="catalog-card">
<div class="catalog-card__preview">
<md-icon-button icon="search"></md-icon-button>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Icon-button</h3>
<p class="catalog-card__desc">The icon-button component.</p>
</div>
</a>
<a href="/components/list" class="catalog-card">
<div class="catalog-card__preview">
<md-list>
  <md-list-item headline="Item 1"></md-list-item>
  <md-list-item headline="Item 2"></md-list-item>
</md-list>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">List</h3>
<p class="catalog-card__desc">The list component.</p>
</div>
</a>
<a href="/components/menu" class="catalog-card">
<div class="catalog-card__preview">
<div style="position: relative; height: 150px;">
  <md-menu open>
    <md-menu-item headline="Item 1"></md-menu-item>
    <md-menu-item headline="Item 2"></md-menu-item>
  </md-menu>
</div>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Menu</h3>
<p class="catalog-card__desc">The menu component.</p>
</div>
</a>
<a href="/components/progress" class="catalog-card">
<div class="catalog-card__preview">
<md-circular-progress indeterminate></md-circular-progress>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Progress</h3>
<p class="catalog-card__desc">The progress component.</p>
</div>
</a>
<a href="/components/radio" class="catalog-card">
<div class="catalog-card__preview">
<md-radio checked></md-radio>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Radio</h3>
<p class="catalog-card__desc">The radio component.</p>
</div>
</a>
<a href="/components/ripple" class="catalog-card">
<div class="catalog-card__preview">
<div style="position: relative; width: 150px; height: 50px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; cursor: pointer;">
  Click Me
  <md-ripple></md-ripple>
</div>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Ripple</h3>
<p class="catalog-card__desc">The ripple component.</p>
</div>
</a>
<a href="/components/select" class="catalog-card">
<div class="catalog-card__preview">
<md-filled-select label="Options">
  <md-select-option value="1">Option 1</md-select-option>
  <md-select-option value="2">Option 2</md-select-option>
</md-filled-select>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Select</h3>
<p class="catalog-card__desc">The select component.</p>
</div>
</a>
<a href="/components/slider" class="catalog-card">
<div class="catalog-card__preview">
<md-slider></md-slider>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Slider</h3>
<p class="catalog-card__desc">The slider component.</p>
</div>
</a>
<a href="/components/switch" class="catalog-card">
<div class="catalog-card__preview">
<md-switch selected></md-switch>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Switch</h3>
<p class="catalog-card__desc">The switch component.</p>
</div>
</a>
<a href="/components/tabs" class="catalog-card">
<div class="catalog-card__preview">
<md-tabs>
  <md-primary-tab>Tab 1</md-primary-tab>
  <md-primary-tab>Tab 2</md-primary-tab>
</md-tabs>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Tabs</h3>
<p class="catalog-card__desc">The tabs component.</p>
</div>
</a>
<a href="/components/text-field" class="catalog-card">
<div class="catalog-card__preview">
<md-filled-text-field label="Filled"></md-filled-text-field>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Text-field</h3>
<p class="catalog-card__desc">The text-field component.</p>
</div>
</a>
<a href="/components/tooltip" class="catalog-card">
<div class="catalog-card__preview">
<obake-tooltip text="This is a tooltip">Hover over me</obake-tooltip>
</div>
<div class="catalog-card__info">
<h3 class="catalog-card__title">Tooltip</h3>
<p class="catalog-card__desc">The tooltip component.</p>
</div>
</a>
</div>
