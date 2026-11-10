import { createRoot, hydrateRoot } from "react-dom/client";
import "./tailwind.css";
import "./index.css";
import App from "./App.jsx";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./auth/auth-provider.jsx";

const rootElement = document.getElementById("root");
const app = (
  <BrowserRouter>
    <AuthProvider>
      <App />
    </AuthProvider>
  </BrowserRouter>
);

const canHydratePrerenderedPage =
  rootElement.dataset.prerendered === "true" &&
  ["/", "/privacy"].includes(window.location.pathname);

if (canHydratePrerenderedPage) {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}