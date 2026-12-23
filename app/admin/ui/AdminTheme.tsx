"use client";

import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { THEME_KEY } from "@/app/helpers/theme";
import { ADMIN_BACKGROUND_CSS, LIGHT_FALLBACK, readTokens, type TokenName } from "./tokens";

/**
 * Theme for the admin screens (/admin and the /dashboard login).
 *
 * The site's no-flash script in app/layout.tsx deliberately skips these
 * routes, so the console applies the same rule itself: the `dark`/`light`
 * class on <html>, from the shared `dxd-theme` choice, else the system
 * preference. ADMIN_THEME_SCRIPT runs inline at the top of the admin tree, in
 * the exported HTML, before the console is painted; the effects below keep it
 * in step afterwards (system change, other tabs, the toggle, client-side
 * navigation where an inline script doesn't run).
 *
 * Storage follows the site's ThemeToggle exactly: a value is stored only when
 * it differs from the system preference and cleared when it matches.
 */

// No "/" anywhere in here: fix-paths.js rewrites every "/" in exported HTML.
const ADMIN_THEME_SCRIPT = `(function(){try{var d=document.documentElement,t=null;try{t=localStorage.getItem('${THEME_KEY}')}catch(e){}var dark=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);d.classList.toggle('dark',dark);d.classList.toggle('light',!dark);}catch(e){}})();`;

type Mode = "light" | "dark";
type ThemeCtx = { mode: Mode; toggle: () => void };
const Ctx = createContext<ThemeCtx>({ mode: "light", toggle: () => {} });
export const useAdminTheme = () => useContext(Ctx);

function preferred(): Mode {
  let t: string | null = null;
  try {
    t = localStorage.getItem(THEME_KEY);
  } catch {
    /* storage blocked: follow the system */
  }
  return t === "dark" || (t !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
}

function applyClass(mode: Mode) {
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode === "light");
}

function buildTheme(mode: Mode, t: Pick<Record<TokenName, string>, keyof typeof LIGHT_FALLBACK>) {
  return createTheme({
    palette: {
      mode,
      // Dark ink on the orange, not white: white on `primary` is 2.80:1 (below AA),
      // gray-900 on it is about 6.1:1. Admin-only; the site keeps on-primary.
      primary: { main: t.primary, dark: t.primaryHover, contrastText: "rgb(17, 24, 39)" },
      error: { main: t.danger },
      success: { main: t.success },
      background: { default: t.canvas, paper: t.surface },
      // Secondary text uses `muted`, not `subtle`: subtle on raised is below
      // AA (4.39:1) and secondary text does land on raised rows.
      text: { primary: t.fg, secondary: t.muted },
      divider: t.line,
      // Rows never change colour on hover; open/selected rows use neutral grey.
      action: { hover: "transparent", selected: t.raised },
    },
    shape: { borderRadius: 10 },
    typography: {
      fontFamily: "var(--font-poppins), system-ui, -apple-system, 'Segoe UI', sans-serif",
      button: { textTransform: "none", fontWeight: 600 },
    },
    components: {
      MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
      MuiButton: { defaultProps: { disableElevation: true } },
      MuiTableCell: {
        styleOverrides: {
          root: { borderColor: t.line },
          head: { fontWeight: 600, color: t.muted, backgroundColor: t.raised, whiteSpace: "nowrap" },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            "&.MuiTableRow-hover:hover": { backgroundColor: "transparent" },
            "&.Mui-selected, &.Mui-selected:hover": { backgroundColor: t.raised },
          },
        },
      },
      MuiTextField: { defaultProps: { size: "small" } },
      MuiSelect: { defaultProps: { size: "small" } },
    },
  });
}

export default function AdminTheme({ children }: { children: React.ReactNode }) {
  // The prerendered HTML can't know the theme, so the first render matches it
  // (light); the layout effect corrects it before the browser paints.
  const [mode, setMode] = useState<Mode>("light");
  const [tokens, setTokens] = useState<ReturnType<typeof readTokens>>(null);

  useLayoutEffect(() => {
    const m = preferred();
    applyClass(m);
    setMode(m);
    setTokens(readTokens());
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      const m = preferred();
      applyClass(m);
      setMode(m);
      setTokens(readTokens());
    };
    mq.addEventListener?.("change", sync);
    const onStorage = (e: StorageEvent) => e.key === THEME_KEY && sync();
    window.addEventListener("storage", onStorage);
    return () => {
      mq.removeEventListener?.("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const ctx = useMemo<ThemeCtx>(
    () => ({
      mode,
      toggle: () => {
        const next: Mode = mode === "dark" ? "light" : "dark";
        const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        try {
          if ((next === "dark") === systemDark) localStorage.removeItem(THEME_KEY);
          else localStorage.setItem(THEME_KEY, next);
        } catch {
          /* storage blocked: the switch still works for this page view */
        }
        applyClass(next);
        setMode(next);
        setTokens(readTokens());
      },
    }),
    [mode]
  );
  const theme = useMemo(() => buildTheme(mode, tokens ?? LIGHT_FALLBACK), [mode, tokens]);

  return (
    <Ctx.Provider value={ctx}>
      <script dangerouslySetInnerHTML={{ __html: ADMIN_THEME_SCRIPT }} />
      <style>{ADMIN_BACKGROUND_CSS}</style>
      <ThemeProvider theme={theme}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>{children}</LocalizationProvider>
      </ThemeProvider>
    </Ctx.Provider>
  );
}
