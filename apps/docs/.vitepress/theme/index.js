import DefaultTheme from "vitepress/theme";
import "./custom.css";

// Load the design system's runtime layer so live previews are styled:
// - variables: custom properties (--ref/--sys) + @font-face — harmless globally.
// - components: class-scoped (.button etc.) — won't touch VitePress chrome.
// NOTE: we intentionally do NOT globally import @obake-ui/utilities/styles —
// its CSS reset + base element typography (body, h1, *) would restyle the
// VitePress site itself. Preview utilities in isolation instead.
import "@obake-ui/variables/styles";
import "@obake-ui/components/styles";

if (typeof window !== 'undefined') {
  import("@obake-ui/components");
  import("@material/web/all.js");
}

export default {
  extends: DefaultTheme,
};
