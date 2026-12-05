import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AppProviders } from "./components/providers/AppProviders";

import "./i18n";
import { applyThemeMode, getThemePreference, resolveThemeMode } from "./theme/theme";

import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import "primeflex/primeflex.css";

const render = () =>
  ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>,
);

// Load the theme before the first paint so the window does not flash in the wrong colours.
applyThemeMode(resolveThemeMode(getThemePreference())).finally(render);
