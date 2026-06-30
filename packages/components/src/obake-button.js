export class ObakeButton extends HTMLElement {
  static get observedAttributes() {
    return ['disabled', 'variant', 'size'];
  }

  constructor() {
    super();
  }

  connectedCallback() {
    // Only render if we haven't already created the inner button
    if (!this.querySelector('button')) {
      this._render();
    }
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this._render();
    }
  }

  get disabled() {
    return this.hasAttribute('disabled');
  }

  set disabled(val) {
    if (val) {
      this.setAttribute('disabled', '');
    } else {
      this.removeAttribute('disabled');
    }
  }

  get variant() {
    return this.getAttribute('variant') || 'filled';
  }

  get size() {
    return this.getAttribute('size');
  }

  _render() {
    const baseClass = 'ObakeButton';
    let classes = [baseClass];

    if (this.variant !== 'filled') {
      classes.push(`${baseClass}--${this.variant}`);
    }
    
    if (this.size) {
      classes.push(`${baseClass}--${this.size}`);
    }

    if (this.disabled) {
      classes.push('is-disabled');
    }

    // Preserve existing Light DOM children
    const slotContent = this.innerHTML;
    this.innerHTML = '';

    const btn = document.createElement('button');
    btn.className = classes.join(' ');
    if (this.disabled) btn.disabled = true;

    const span = document.createElement('span');
    span.className = 'ObakeButton-label';
    span.innerHTML = slotContent;
    
    btn.appendChild(span);
    this.appendChild(btn);
  }
}

if (!customElements.get('obake-button')) {
  customElements.define('obake-button', ObakeButton);
}
