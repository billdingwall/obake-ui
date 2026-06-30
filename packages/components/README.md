# @obake-ui/components

Obake UI component CSS (Material 3 aligned, unprefixed BEM) plus the component
mixins. Depends on `@obake-ui/variables`.

## Install

```sh
npm install @obake-ui/variables @obake-ui/components
```

## Use the compiled CSS

```css
@import "@obake-ui/variables/styles";    /* tokens + themes first */
@import "@obake-ui/components/styles";    /* dist/components.css */
```

```html
<button class="button button--outlined button--small">Cancel</button>
```

## Use the Sass source (emits CSS; mixin API available via @forward)

```scss
@use "pkg:@obake-ui/components";          // emits all component CSS
@use "pkg:@obake-ui/components" as c;     // also exposes mixins (clear, ss-pika…)
```

Component tokens (`--comp-*`) point at `--sys-*`, so components follow the active
theme. `_Button.scss` is the canonical comp-token reference.
