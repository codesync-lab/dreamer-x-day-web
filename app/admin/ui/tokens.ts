/**
 * Colours for the admin console: the public site's token layer, with the
 * console's own original backgrounds in light mode.
 *
 * The site tokens live once in app/globals.css as RGB channels (light on
 * :root, dark on html.dark). `v.fg` is `rgb(var(--c-fg))`, so anything styled
 * with these follows the <html> theme class with no JS and no flash. The
 * console styles through MUI `sx`, which is why these are CSS values rather
 * than the Tailwind classes (`text-fg`) the site uses; they are the same
 * variables.
 *
 * Backgrounds are the exception. In light mode the console keeps the
 * backgrounds it always had (from the pre-rework app/admin/page.tsx and
 * app/helpers/constants.tsx):
 *   page/canvas  #f5f5f5  COLORS.lightGrey (admin/page.tsx main area + wrapper)
 *   sidebar      #FFD8C7  COLORS.ligthOrange (admin/page.tsx Sidebar)
 *   panels/cards #ffffff  MUI Paper default (every old section was a Paper)
 * In dark mode they are the site's dark surfaces. Those three live in
 * `--adm-*` variables published by ADMIN_BACKGROUND_CSS; everything that sits
 * on them uses the site tokens.
 *
 * Two roles have no site token and are mapped, not invented:
 *  - selected (open row / active nav item): `raised`, the neutral grey fill.
 *  - warning: `warm` fill with `primary-ink-strong` text (amber family).
 */

const TOKEN = {
  section: "section",
  surfaceAlt: "surface-alt",
  raised: "raised",
  raised2: "raised-2",
  field: "field",
  selected: "raised",
  fg: "fg",
  fgSoft: "fg-soft",
  muted: "muted",
  subtle: "subtle",
  lineSoft: "line-soft",
  line: "line",
  lineStrong: "line-strong",
  fieldLine: "field-line",
  primary: "primary",
  primaryHover: "primary-hover",
  onPrimary: "on-primary",
  primaryInk: "primary-ink",
  primaryInkStrong: "primary-ink-strong",
  primarySoft: "primary-soft",
  danger: "danger",
  dangerInk: "danger-ink",
  dangerSoft: "danger-soft",
  success: "success",
  successInk: "success-ink",
  successSoft: "success-soft",
  warningInk: "primary-ink-strong",
  warningSoft: "warm",
  infoInk: "info-ink",
  infoSoft: "info-soft",
} as const;

/** The original light backgrounds; dark mode uses the site's dark surfaces. */
export const ORIGINAL_LIGHT_BACKGROUNDS = { canvas: "#f5f5f5", sidebar: "#FFD8C7", surface: "#ffffff" } as const;

export const ADMIN_BACKGROUND_CSS =
  `html:not(.dark){--adm-canvas:${ORIGINAL_LIGHT_BACKGROUNDS.canvas};--adm-sidebar:${ORIGINAL_LIGHT_BACKGROUNDS.sidebar};--adm-surface:${ORIGINAL_LIGHT_BACKGROUNDS.surface};}` +
  `html.dark{--adm-canvas:rgb(var(--c-canvas));--adm-sidebar:rgb(var(--c-surface));--adm-surface:rgb(var(--c-surface));}` +
  // The root layout paints <body> with the site canvas; behind the console
  // (overscroll, short pages) it should be the console's canvas.
  `:root body{background:var(--adm-canvas);}`;

type SiteToken = keyof typeof TOKEN;
export type TokenName = SiteToken | "canvas" | "sidebar" | "surface";

/** Use these in `sx`, never raw hex. */
export const v = {
  ...(Object.fromEntries(Object.entries(TOKEN).map(([k, css]) => [k, `rgb(var(--c-${css}))`])) as Record<SiteToken, string>),
  canvas: "var(--adm-canvas)",
  sidebar: "var(--adm-sidebar)",
  surface: "var(--adm-surface)",
} as Record<TokenName, string>;

/**
 * Concrete colours for MUI's palette, which does contrast/alpha maths and so
 * can't take a var(). Read from the live CSS variables, so the stylesheet is
 * still the only source. Returns null where there is no document (the static
 * export's prerender); the theme then uses LIGHT_FALLBACK.
 */
export function readTokens(): Record<TokenName, string> | null {
  if (typeof document === "undefined") return null;
  const cs = getComputedStyle(document.documentElement);
  const out = {} as Record<TokenName, string>;
  for (const [k, css] of Object.entries(TOKEN)) {
    const raw = cs.getPropertyValue(`--c-${css}`).trim();
    if (!raw) return null;
    out[k as SiteToken] = `rgb(${raw.split(/\s+/).join(", ")})`;
  }
  const dark = document.documentElement.classList.contains("dark");
  const site = (n: string) => `rgb(${cs.getPropertyValue(`--c-${n}`).trim().split(/\s+/).join(", ")})`;
  out.canvas = dark ? site("canvas") : ORIGINAL_LIGHT_BACKGROUNDS.canvas;
  out.sidebar = dark ? site("surface") : ORIGINAL_LIGHT_BACKGROUNDS.sidebar;
  out.surface = dark ? site("surface") : ORIGINAL_LIGHT_BACKGROUNDS.surface;
  return out;
}

/** Prerender-only fallback (light values from app/globals.css :root and the original backgrounds). */
export const LIGHT_FALLBACK: Pick<Record<TokenName, string>, "canvas" | "surface" | "raised" | "fg" | "muted" | "line" | "primary" | "primaryHover" | "danger" | "success"> = {
  canvas: ORIGINAL_LIGHT_BACKGROUNDS.canvas,
  surface: ORIGINAL_LIGHT_BACKGROUNDS.surface,
  raised: "rgb(243, 244, 246)",
  fg: "rgb(17, 24, 39)",
  muted: "rgb(75, 85, 99)",
  line: "rgb(229, 231, 235)",
  primary: "rgb(249, 115, 22)",
  primaryHover: "rgb(234, 88, 12)",
  danger: "rgb(239, 68, 68)",
  success: "rgb(34, 197, 94)",
};
