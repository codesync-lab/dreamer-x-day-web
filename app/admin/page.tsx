"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress } from "@mui/material";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";
import useAdminGate from "./useAdminGate";
import AdminTheme from "./ui/AdminTheme";
import AdminShell, { type NavGroup } from "./ui/AdminShell";
import { FeedbackProvider, useFeedback } from "./ui/Feedback";
import { v } from "./ui/tokens";
import Users from "./sections/Users";
import RedeemClaims from "./sections/RedeemClaims";
import Payments from "./sections/Payments";
import CustomerSupport from "./sections/CustomerSupport";
import TopEarners from "./sections/TopEarners";
import Packages from "./sections/Packages";
import Analytics from "./sections/Analytics";
import Rewards from "./sections/Rewards";
import Referrals from "./sections/Referrals";
import AppFeedback from "./sections/AppFeedback";
import { Announcements, Blogs, CommunityMoments, ContactUs, Sponsors, UpcomingEvents } from "./sections/content";

/**
 * The admin console. No public-site header here: the console has its own
 * chrome (sidebar + top bar with title, identity, theme and Sign out).
 * The open section is kept in the URL hash so a reload stays put.
 */

const SECTIONS: Record<string, { label: string; render: () => React.ReactNode }> = {
  users: { label: "Users", render: () => <Users /> },
  redeem: { label: "Redeem Claims", render: () => <RedeemClaims /> },
  payments: { label: "IAP Payments", render: () => <Payments /> },
  support: { label: "Customer Support", render: () => <CustomerSupport /> },
  rewards: { label: "Rewards", render: () => <Rewards /> },
  referrals: { label: "Referrals", render: () => <Referrals /> },
  "top-earners": { label: "Top Earners", render: () => <TopEarners /> },
  packages: { label: "Packages", render: () => <Packages /> },
  analytics: { label: "Analytics", render: () => <Analytics /> },
  feedback: { label: "App Feedback", render: () => <AppFeedback /> },
  announcements: { label: "Announcements", render: () => <Announcements /> },
  moments: { label: "Community Moments", render: () => <CommunityMoments /> },
  events: { label: "Upcoming Events", render: () => <UpcomingEvents /> },
  sponsors: { label: "Sponsors & Partners", render: () => <Sponsors /> },
  blogs: { label: "Blogs", render: () => <Blogs /> },
  contact: { label: "Contact Us", render: () => <ContactUs /> },
};

const group = (label: string, ids: string[]): NavGroup => ({ label, items: ids.map((id) => ({ id, label: SECTIONS[id].label })) });

const NAV: NavGroup[] = [
  group("People & money", ["users", "redeem", "payments", "rewards", "referrals", "support"]),
  group("App", ["top-earners", "packages", "analytics", "feedback"]),
  group("Website", ["announcements", "moments", "events", "sponsors", "blogs", "contact"]),
];

const DEFAULT = "support";
const fromHash = () => {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  return h in SECTIONS ? h : DEFAULT;
};

function Console() {
  const router = useRouter();
  const { notify } = useFeedback();
  const [active, setActive] = useState(DEFAULT);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setActive(fromHash());
    const onHash = () => setActive(fromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = (id: string) => {
    setActive(id);
    history.replaceState(null, "", `#${id}`);
    window.scrollTo({ top: 0 });
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut(auth);
      // The sign-in page, not "/": the console runs on admin.dreamerxday.com,
      // whose "/" is the console itself.
      router.push("/dashboard");
    } catch {
      notify("error", "Failed to sign out. Please try again.");
      setSigningOut(false);
    }
  };

  const section = SECTIONS[active] ?? SECTIONS[DEFAULT];
  return (
    <AdminShell
      nav={NAV}
      active={active}
      onNavigate={navigate}
      title={section.label}
      email={auth.currentUser?.email ?? ""}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    >
      {/* key: a section's state (filters, pages) resets when you leave it. */}
      <React.Fragment key={active}>{section.render()}</React.Fragment>
    </AdminShell>
  );
}

export default function AdminPage() {
  const gate = useAdminGate();
  return (
    <AdminTheme>
      {/* Render nothing recognisable until the gate confirms an admin: no
          shell, no section, so no admin markup and no Firestore reads happen
          for a visitor who is about to be redirected. */}
      {gate !== "allowed" ? (
        <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: v.canvas }}>
          <CircularProgress aria-label="Checking access" />
        </Box>
      ) : (
        <FeedbackProvider>
          <Console />
        </FeedbackProvider>
      )}
    </AdminTheme>
  );
}
