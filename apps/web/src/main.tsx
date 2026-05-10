import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { applyCachedTheme } from "./components/ThemeProvider";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("#root not found");

applyCachedTheme();

const skipLink = document.createElement("a");
skipLink.href = "#main-content";
skipLink.className = "skip-link";
skipLink.textContent = "Saltar al contenido principal";
document.body.insertBefore(skipLink, document.body.firstChild);

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
