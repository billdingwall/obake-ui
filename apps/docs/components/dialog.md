# Dialog

The dialog component.

**Status:** In Progress

## Examples

### Standard

<div class="demo-preview">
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

```html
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
```

