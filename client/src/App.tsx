import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Redirect, Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Checkout from "./pages/Checkout";
import Admin from "./pages/Admin";
import DiagnosticoExtensao from "./pages/DiagnosticoExtensao";
import Privacy from "./pages/Privacy";
import { SupportWidget } from "./components/SupportWidget";
import { ServiceWorkerRegistration } from "./components/ServiceWorkerRegistration";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/checkout"} component={Checkout} />
      <Route path={"/validar"}><Redirect to="/" /></Route>
      <Route path={"/admin"} component={Admin} />
      <Route path={"/diagnostico-extensao"} component={DiagnosticoExtensao} />
      <Route path={"/privacy"} component={Privacy} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function PublicInspectionGuard() {
  useEffect(() => {
    const isAdminPath = () => /^\/admin(\/|$)/i.test(window.location.pathname);

    const onContextMenu = (event: MouseEvent) => {
      if (isAdminPath()) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      event.preventDefault();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isAdminPath()) return;
      const key = String(event.key || "").toLowerCase();
      const ctrlOrMeta = event.ctrlKey || event.metaKey;
      const blocked =
        key === "f12" ||
        (ctrlOrMeta && event.shiftKey && (key === "i" || key === "j" || key === "c")) ||
        (event.metaKey && event.altKey && (key === "i" || key === "j" || key === "c")) ||
        (ctrlOrMeta && key === "u");
      if (blocked) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, []);

  return null;
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <PublicInspectionGuard />
          <Toaster />
          <Router />
          <SupportWidget />
          <ServiceWorkerRegistration />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
