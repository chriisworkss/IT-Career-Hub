import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";
import App from "./app/App";
import { OfflineProvider } from "./app/offline";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <OfflineProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </OfflineProvider>
  </React.StrictMode>,
);
