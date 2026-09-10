import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./styles/arcade.css";
document.documentElement.classList.add("pixel-theme");

const root = createRoot(document.getElementById("root")!);

// A development-only art board for reviewing the deck without an account.
if (import.meta.env.DEV && window.location.pathname === "/card-preview") {
  import("./components/CardPreview").then(({ default: CardPreview }) => {
    root.render(<CardPreview />);
  });
} else if (import.meta.env.DEV && window.location.pathname === "/ui-preview") {
  import("./components/UIPreview").then(({ default: UIPreview }) => root.render(<UIPreview />));
} else {
  root.render(<App />);
}
