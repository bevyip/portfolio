import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { useLocation } from "react-router-dom";
import { useLenis } from "@studio-freight/react-lenis";
import { isDefaultHomePath } from "../constants/homeRoutes";

const STORAGE_KEY = "boba_portfolio_intro_seen";

const LoaderContext = createContext({
  introPhase: "idle",
  isLoaderActive: false,
  replayCount: 0,
  setIntroPhase: () => {},
  skipIntro: () => {},
  replayIntro: () => {},
});

function shouldStartIntro(pathname) {
  if (typeof window === "undefined") return false;
  if (!isDefaultHomePath(pathname)) return false;

  // Respect prefers-reduced-motion
  if (
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }

  try {
    return window.sessionStorage.getItem(STORAGE_KEY) !== "1";
  } catch {
    return false;
  }
}

export function LoaderProvider({ children }) {
  const location = useLocation();
  const lenis = useLenis();

  const [introPhase, setIntroPhase] = useState(() =>
    shouldStartIntro(location.pathname) ? "loader" : "idle",
  );
  const [replayCount, setReplayCount] = useState(0);

  // Mark session as seen in an effect (StrictMode-safe — never mutate sessionStorage in useState initializer!)
  useEffect(() => {
    if (introPhase === "loader") {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // ignore storage errors
      }
    }
  }, [introPhase]);

  // When leaving Home, cleanly terminate any active loader and reset phase to "idle"
  // so navigating back to Work/Home replays the non-loader Boba -> Text -> Nav -> Work reveal cleanly!
  useEffect(() => {
    if (!isDefaultHomePath(location.pathname) && introPhase !== "idle") {
      setIntroPhase("idle");
    }
  }, [location.pathname, introPhase]);

  // Lock page scroll while the full-screen loader or lens transition is playing
  useEffect(() => {
    const locked = introPhase === "loader" || introPhase === "lens";
    if (!locked) {
      if (lenis) lenis.start();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    window.scrollTo(0, 0);
    if (lenis) lenis.stop();
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    return () => {
      if (lenis) lenis.start();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
    };
  }, [introPhase, lenis]);

  const skipIntro = useCallback(() => {
    setIntroPhase((prev) =>
      prev === "loader" || prev === "lens" ? "reveal" : prev,
    );
  }, []);

  const replayIntro = useCallback(() => {
    setReplayCount((c) => c + 1);
    setIntroPhase("loader");
  }, []);

  const isLoaderActive = introPhase === "loader" || introPhase === "lens";

  return (
    <LoaderContext.Provider
      value={{
        introPhase,
        isLoaderActive,
        replayCount,
        setIntroPhase,
        skipIntro,
        replayIntro,
      }}
    >
      {children}
    </LoaderContext.Provider>
  );
}

export function useLoader() {
  return useContext(LoaderContext);
}
