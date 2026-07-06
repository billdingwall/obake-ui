export const examples = {
  button: [
    { title: "Filled", code: `<obake-button variant="filled">Filled</obake-button>` },
    { title: "Filled Tonal", code: `<obake-button variant="tonal">Tonal</obake-button>` },
    { title: "Outlined", code: `<obake-button variant="outlined">Outlined</obake-button>` },
    { title: "Text", code: `<obake-button variant="text">Text</obake-button>` },
    { title: "Disabled", code: `<obake-button disabled>Disabled</obake-button>` }
  ],
  avatar: [
    { title: "Standard", code: `<obake-avatar initials="OU" color="primary"></obake-avatar>` }
  ],
  tooltip: [
    { title: "Standard", code: `<obake-tooltip text="This is a tooltip">Hover over me</obake-tooltip>` }
  ],
  checkbox: [
    { title: "Checked", code: `<md-checkbox checked></md-checkbox>` },
    { title: "Unchecked", code: `<md-checkbox></md-checkbox>` },
    { title: "Indeterminate", code: `<md-checkbox indeterminate></md-checkbox>` },
    { title: "Disabled", code: `<md-checkbox disabled></md-checkbox>` }
  ],
  dialog: [
    { title: "Standard", code: `<div>
  <obake-button variant="filled" onclick="this.nextElementSibling.show()">Open Dialog</obake-button>
  <md-dialog>
    <div slot="headline">Dialog Headline</div>
    <div slot="content">Dialog content goes here.</div>
    <div slot="actions">
      <obake-button variant="text" onclick="this.closest('md-dialog').close()">Cancel</obake-button>
      <obake-button variant="text" onclick="this.closest('md-dialog').close()">Ok</obake-button>
    </div>
  </md-dialog>
</div>` }
  ],
  divider: [
    { title: "Standard", code: `<md-divider></md-divider>` }
  ],
  icon: [
    { title: "Standard", code: `<md-icon>search</md-icon>` }
  ],
  "text-field": [
    { title: "Filled", code: `<md-filled-text-field label="Filled"></md-filled-text-field>` },
    { title: "Outlined", code: `<md-outlined-text-field label="Outlined"></md-outlined-text-field>` },
    { title: "Disabled", code: `<md-filled-text-field label="Disabled" disabled></md-filled-text-field>` }
  ],
  list: [
    { title: "Standard", code: `<md-list>
  <md-list-item headline="Item 1"></md-list-item>
  <md-list-item headline="Item 2"></md-list-item>
</md-list>` }
  ],
  progress: [
    { title: "Circular", code: `<md-circular-progress indeterminate></md-circular-progress>` },
    { title: "Linear", code: `<md-linear-progress indeterminate></md-linear-progress>` }
  ],
  select: [
    { title: "Filled", code: `<md-filled-select label="Options">
  <md-select-option value="1">Option 1</md-select-option>
  <md-select-option value="2">Option 2</md-select-option>
</md-filled-select>` },
    { title: "Outlined", code: `<md-outlined-select label="Options">
  <md-select-option value="1">Option 1</md-select-option>
  <md-select-option value="2">Option 2</md-select-option>
</md-outlined-select>` }
  ],
  slider: [
    { title: "Standard", code: `<md-slider></md-slider>` },
    { title: "Range", code: `<md-slider range></md-slider>` }
  ],
  switch: [
    { title: "On", code: `<md-switch selected></md-switch>` },
    { title: "Off", code: `<md-switch></md-switch>` },
    { title: "Disabled", code: `<md-switch disabled></md-switch>` }
  ],
  tabs: [
    { title: "Primary", code: `<md-tabs>
  <md-primary-tab>Tab 1</md-primary-tab>
  <md-primary-tab>Tab 2</md-primary-tab>
</md-tabs>` },
    { title: "Secondary", code: `<md-tabs>
  <md-secondary-tab>Tab 1</md-secondary-tab>
  <md-secondary-tab>Tab 2</md-secondary-tab>
</md-tabs>` }
  ],
  chips: [
    { title: "Assist", code: `<md-assist-chip label="Assist"></md-assist-chip>` },
    { title: "Filter", code: `<md-filter-chip label="Filter"></md-filter-chip>` },
    { title: "Input", code: `<md-input-chip label="Input"></md-input-chip>` },
    { title: "Suggestion", code: `<md-suggestion-chip label="Suggestion"></md-suggestion-chip>` }
  ],
  elevation: [
    { title: "Level 1", code: `<div style="position: relative; width: 100px; height: 100px; border-radius: 8px; background: var(--sys-color-surface);">
  <md-elevation></md-elevation>
</div>` }
  ],
  fab: [
    { title: "Standard", code: `<md-fab icon="edit"></md-fab>` },
    { title: "Branded", code: `<md-branded-fab icon="add"></md-branded-fab>` }
  ],
  focus: [
    { title: "Focus Ring", code: `<div style="position: relative; width: 100px; height: 40px; border: 1px solid #ccc; border-radius: 4px;" tabindex="0">
  <md-focus-ring></md-focus-ring>
  <div style="padding: 8px;">Focus Me</div>
</div>` }
  ],
  "icon-button": [
    { title: "Standard", code: `<md-icon-button icon="search"></md-icon-button>` },
    { title: "Filled", code: `<md-filled-icon-button icon="add"></md-filled-icon-button>` },
    { title: "Filled Tonal", code: `<md-filled-tonal-icon-button icon="settings"></md-filled-tonal-icon-button>` },
    { title: "Outlined", code: `<md-outlined-icon-button icon="close"></md-outlined-icon-button>` }
  ],
  menu: [
    { title: "Standard", code: `<div style="position: relative; height: 150px;">
  <md-menu open>
    <md-menu-item headline="Item 1"></md-menu-item>
    <md-menu-item headline="Item 2"></md-menu-item>
  </md-menu>
</div>` }
  ],
  radio: [
    { title: "Checked", code: `<md-radio checked></md-radio>` },
    { title: "Unchecked", code: `<md-radio></md-radio>` }
  ],
  ripple: [
    { title: "Ripple Effect", code: `<div style="position: relative; width: 150px; height: 50px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; cursor: pointer;">
  Click Me
  <md-ripple></md-ripple>
</div>` }
  ]
};
