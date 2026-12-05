import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/urbanist";
import "./index.css";
import App from "./App.jsx";
import ToastProvider from "./components/UI/ToastProvider.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
