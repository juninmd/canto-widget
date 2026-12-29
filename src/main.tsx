import React from "react";
import ReactDOM from "react-dom/client";
import WindowBoundary from "./shell/WindowBoundary";
import { applySkin, loadSkin, followsSystem, followSystem } from "./lib/theme";
import { applyDensity, loadDensity } from "./lib/density";
import { LANGUAGE } from "./i18n";
import { IS_MOBILE } from "./lib/platform";
import { syncPrefs } from "./lib/prefsMirror";
import { RTL_LANGUAGES } from "./i18n/languages";
import { loadWindowRoot, windowKind } from "./shell/windowRoot";
import { followChoices } from "./lib/followChoices";
import { followUnderlines } from "./lib/slideUnderline";
import { followWallpaper } from "./lib/glass/backdrop";
import { subscribeWindowShown, windowShown } from "./lib/windowShown";
import "./styles.css";
import "./sonido.css";

document.documentElement.lang = LANGUAGE;
// Styles keyed on this reach the page behind the safe areas, which no component owns.
if (IS_MOBILE) document.documentElement.dataset.mobile = "";
document.documentElement.dir = RTL_LANGUAGES.includes(LANGUAGE) ? "rtl" : "ltr";
// WebView2 keeps the page "visible" after `hide()`, so the shell flag is what stops the endless CSS animations.
const paintMotion = () => {
  if (windowShown()) delete document.documentElement.dataset.windowHidden;
  else document.documentElement.dataset.windowHidden = "";
};
paintMotion();
subscribeWindowShown(paintMotion);
applySkin(loadSkin());
applyDensity(loadDensity());
// Stays at boot, not in the picker: the system theme can change with Settings closed.
followSystem(() => {
  if (followsSystem(loadSkin())) applySkin(loadSkin());
});

followChoices();
followUnderlines();
if (!IS_MOBILE && windowKind(location.search) === "main") followWallpaper();

// The tab choices are read once while rendering, so a copy restored from the file has to land first; the window's
// own code downloads meanwhile instead of after.
void Promise.all([loadWindowRoot(windowKind(location.search)), syncPrefs()]).then(([Root]) =>
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <WindowBoundary>
        <Root />
      </WindowBoundary>
    </React.StrictMode>,
  ),
);
