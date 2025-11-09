import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css"; // optional - create or keep an empty file

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
