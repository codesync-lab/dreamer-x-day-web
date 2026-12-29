"use client";

import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import { useAdminTheme } from "./AdminTheme";
import { v } from "./tokens";

export type NavGroup = { label: string; items: { id: string; label: string }[] };

const SIDEBAR = 248;

/** DreamerxDay mark + wordmark; links back to the public site, which is another
 *  host than the console (admin.dreamerxday.com). */
export function Brand({ caption }: { caption?: string }) {
  return (
    <a href="https://dreamerxday.com/" style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 10 }} aria-label="DreamerxDay home">
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimiser */}
      <img src="/assets/logo.svg" alt="" width={36} height={36} style={{ display: "block" }} />
      <Box component="span" sx={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
        <Box component="span" sx={{ fontWeight: 700, fontSize: 17, color: v.fg }}>
          DreamerxDay
        </Box>
        {caption && (
          <Box component="span" sx={{ fontSize: 12, color: v.muted }}>
            {caption}
          </Box>
        )}
      </Box>
    </a>
  );
}

/** Admin-only theme switch (the site has its own ThemeToggle); same stored choice. */
export function AdminThemeToggle() {
  const { mode, toggle } = useAdminTheme();
  const next = mode === "dark" ? "light" : "dark";
  return (
    <Tooltip title={`Switch console to ${next} theme`}>
      <IconButton onClick={toggle} aria-label={`Switch console to ${next} theme`} sx={{ color: v.muted }} data-testid="admin-theme-toggle">
        {mode === "dark" ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
}

export default function AdminShell({
  nav,
  active,
  onNavigate,
  title,
  email,
  signingOut,
  onSignOut,
  children,
}: {
  nav: NavGroup[];
  active: string;
  onNavigate: (id: string) => void;
  title: string;
  email: string;
  signingOut: boolean;
  onSignOut: () => void;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  const desktop = useMediaQuery(theme.breakpoints.up("lg"), { noSsr: true });
  const [drawer, setDrawer] = useState(false);

  const navList = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={{ px: 2.5, pt: "calc(env(safe-area-inset-top, 0px) + 18px)", pb: 2 }}>
        <Brand caption="Admin console" />
      </Box>
      <Box component="nav" aria-label="Console sections" sx={{ flex: 1, overflowY: "auto", pb: 2 }}>
        {nav.map((g) => (
          <List
            key={g.label}
            dense
            disablePadding
            subheader={
              <ListSubheader disableSticky sx={{ bgcolor: "transparent", color: v.muted, fontSize: 12, fontWeight: 600, lineHeight: "32px", px: 2.5, mt: 1 }}>
                {g.label}
              </ListSubheader>
            }
          >
            {g.items.map((it) => {
              const on = it.id === active;
              return (
                <ListItemButton
                  key={it.id}
                  selected={on}
                  aria-current={on ? "page" : undefined}
                  onClick={() => {
                    onNavigate(it.id);
                    setDrawer(false);
                  }}
                  sx={{
                    mx: 1.25,
                    borderRadius: 2,
                    py: 0.75,
                    color: on ? v.fg : v.fgSoft,
                    // Active = neutral grey fill, never an accent tint or a side bar.
                    "&.Mui-selected, &.Mui-selected:hover": { bgcolor: v.selected },
                    "&:hover": { bgcolor: on ? v.selected : "transparent" },
                  }}
                >
                  <ListItemText primary={it.label} primaryTypographyProps={{ fontSize: 14, fontWeight: on ? 600 : 500 }} />
                </ListItemButton>
              );
            })}
          </List>
        ))}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: v.canvas, color: v.fg }} data-admin-shell>
      {desktop ? (
        <Box
          component="aside"
          sx={{
            position: "fixed",
            inset: "0 auto 0 0",
            width: SIDEBAR,
            // Original sidebar background in light mode (COLORS.ligthOrange).
            bgcolor: v.sidebar,
            borderRight: `1px solid ${v.line}`,
            zIndex: 2,
          }}
        >
          {navList}
        </Box>
      ) : (
        <Drawer
          open={drawer}
          onClose={() => setDrawer(false)}
          PaperProps={{ sx: { width: SIDEBAR, maxWidth: "85vw", bgcolor: v.sidebar, backgroundImage: "none" } }}
        >
          {navList}
        </Drawer>
      )}

      <Box sx={{ ml: desktop ? `${SIDEBAR}px` : 0, minWidth: 0 }}>
        <Box
          component="header"
          sx={{
            position: "sticky",
            top: 0,
            zIndex: 3,
            bgcolor: v.surface,
            borderBottom: `1px solid ${v.line}`,
            pt: "env(safe-area-inset-top, 0px)",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1} sx={{ height: 56, px: { xs: 1, sm: 2, lg: 3 } }}>
            {!desktop && (
              <IconButton
                onClick={() => setDrawer(true)}
                aria-label="Open navigation"
                data-testid="nav-toggle"
                sx={{ color: v.fg }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Typography component="h1" sx={{ fontSize: 18, fontWeight: 600, flex: 1, minWidth: 0 }} noWrap>
              {title}
            </Typography>
            <AdminThemeToggle />
            <Tooltip title={email || "Signed in"}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ minWidth: 0 }} data-testid="identity">
                <Avatar sx={{ width: 30, height: 30, fontSize: 14, bgcolor: v.primarySoft, color: v.primaryInk }}>
                  {(email || "A").slice(0, 1).toUpperCase()}
                </Avatar>
                <Typography
                  fontSize={13}
                  sx={{ color: v.muted, display: { xs: "none", md: "block" }, maxWidth: 220 }}
                  noWrap
                >
                  {email}
                </Typography>
              </Stack>
            </Tooltip>
            <Button
              onClick={onSignOut}
              disabled={signingOut}
              color="inherit"
              startIcon={<LogoutIcon fontSize="small" />}
              sx={{ color: v.fgSoft, flexShrink: 0, minWidth: 0, "& .MuiButton-startIcon": { mr: { xs: 0, sm: 1 } } }}
              aria-label="Sign out"
              data-testid="sign-out"
            >
              <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                {signingOut ? "Signing out…" : "Sign out"}
              </Box>
            </Button>
          </Stack>
        </Box>
        <Box
          component="main"
          sx={{
            px: { xs: 2, sm: 3 },
            py: { xs: 2, sm: 3 },
            pb: "calc(env(safe-area-inset-bottom, 0px) + 32px)",
            // No max width: this is a data tool, and the tables are what use
            // the space. Prose (page descriptions, empty states) caps its own
            // measure in Page.tsx and DataList.tsx, so lines stay readable.
            minWidth: 0,
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
