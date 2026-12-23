"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Box } from "@mui/material";
import COLORS from "../helpers/constants";

import CustomerSupport from "./pages/CustomerSupport";
import AnnouncementsForm from "./pages/Annoucements";
import Analytics from "./pages/Analytics";
import EventManagement from "./pages/Eventmanagement";
import Winner from "./pages/Winner";
import SponserPartner from "./pages/SponserPartner";
import UpcommingEvents from "./pages/UpcommingEvents";
import Header from "../components/Header";

import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";
import Users from "./pages/Users";
import ContactUsForm from "./pages/ContactUs";

import Payments from "./pages/Payments";
import RedeemClaims from "./pages/RedeemClaims";
import PackagesAdmin from "./pages/Packages";
import BlogManagement from "./pages/BlogManagement";
import useAdminGate from "./useAdminGate";

interface SidebarProps {
  menuItems: string[];
  onMenuClick: (item: string) => void;
  activePage: string;
  isSigningOut: boolean;
  isMobile: boolean;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  menuItems,
  onMenuClick,
  activePage,
  isSigningOut,
  isMobile,
  isSidebarOpen,
  toggleSidebar,
}) => {
  const sidebarStyles = {
    backgroundColor: COLORS.ligthOrange,
    height: "100vh",
    width: isMobile ? (isSidebarOpen ? "250px" : "0") : "250px",
    position: isMobile ? "fixed" : "relative",
    top: 0,
    left: 0,
    transition: "all 0.3s ease",
    overflowX: "hidden" as const,
    paddingTop: "70px",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "flex-start" as const,
    zIndex: 999,
  };

  return (
    <>
      {isMobile && (
        <button
          onClick={toggleSidebar}
          style={{
            position: "fixed",
            top: 10,
            left: 10,
            zIndex: 1000,
            backgroundColor: COLORS.deepOrange,
            border: "none",
            padding: "10px",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          ☰
        </button>
      )}

      <div style={sidebarStyles as React.CSSProperties}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-start",
            alignItems: "center",
            marginBottom: "20px",
            paddingLeft: "20px",
            width: "100%",
          }}
        >
          <Image
            src="/assets/logo.svg"
            alt="DreamerxDay logo"
            width={50}
            height={50}
            style={{ marginRight: "10px" }}
            priority
          />
          <span
            style={{
              fontSize: "1.2rem",
              fontWeight: "bold",
              color: "white",
            }}
          >
            DreamerxDay
          </span>
        </Box>

        <ul style={{ listStyle: "none", width: "100%", padding: 0, margin: 0 }}>
          {menuItems.map((item) => (
            <li
              key={item}
              onClick={() => {
                if (isMobile) toggleSidebar();
                onMenuClick(item);
              }}
              style={{
                width: "100%",
                padding: "15px 20px",
                textAlign: "left",
                cursor: "pointer",
                backgroundColor:
                  activePage === item ? COLORS.deepOrange : "transparent",
                color: activePage === item ? "white" : "black",
                fontSize: "1rem",
                transition: "background 0.3s",
                borderBottom: "1px solid #ccc",
              }}
            >
              {item === "Logout" && isSigningOut ? "Signing out..." : item}
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

const AdminPage = () => {
  const router = useRouter();
  const gate = useAdminGate();
  const [activePage, setActivePage] = useState("Customer Support");
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const menuItems = [
    "Users",
    "Redeem Claims",
    "Packages",
    "IAP Payments",
    "Customer Support",
    "Top Earners",
    "Analytics",
    "Announcements",
    "Community Moments",
    "Upcoming Events",
    "Sponsors & Partners",
    "Contact Us",
    "Blogs Management",
    "Logout",
  ];

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleSignOut = async () => {
    if (isSigningOut) return;

    setIsSigningOut(true);
    try {
      await signOut(auth);
      router.push("/");
    } catch (error) {
      console.error("Error signing out: ", error);
      alert("Failed to sign out. Please try again.");
      setIsSigningOut(false);
    }
  };

  const handleMenuClick = (menu: string) => {
    if (menu === "Logout") {
      handleSignOut();
    } else {
      setActivePage(menu);
    }
  };

  const renderContent = () => {
    switch (activePage) {
      case "Users":
        return <Users />;
      case "Customer Support":
        return <CustomerSupport />;
      case "Top Earners":
        return <Winner />;
      case "Analytics":
        return <Analytics packages={[]} />;
      case "Announcements":
        return <AnnouncementsForm />;
      case "Community Moments":
        return <EventManagement />;
      case "Upcoming Events":
        return <UpcommingEvents />;
      case "Sponsors & Partners":
        return <SponserPartner />;
      case "Redeem Claims":
        return <RedeemClaims />;
      case "Packages":
        return <PackagesAdmin />;
      case "IAP Payments":
      case "Payments":
        return <Payments />;
      case "Blogs Management":
        return <BlogManagement />;
      case "Contact Us":
        return <ContactUsForm />;
      default:
        return <div>Select a menu item</div>;
    }
  };

  // Render nothing recognisable until the gate confirms an admin: no sidebar,
  // no section component, so no admin markup and no Firestore reads happen
  // for a visitor who is about to be redirected.
  if (gate !== "allowed") {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          backgroundColor: COLORS.lightGrey,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            border: `3px solid ${COLORS.ligthOrange}`,
            borderBottomColor: COLORS.deepOrange,
            animation: "dxd-gate-spin 0.8s linear infinite",
          }}
        />
        <style>{`@keyframes dxd-gate-spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: COLORS.lightGrey, minHeight: "100vh" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "flex-start",
          height: "100vh",
          overflow: "hidden",
        }}
      >
        <Sidebar
          menuItems={menuItems}
          onMenuClick={handleMenuClick}
          activePage={activePage}
          isSigningOut={isSigningOut}
          isMobile={isMobile}
          isSidebarOpen={isSidebarOpen}
          toggleSidebar={() => setSidebarOpen(!isSidebarOpen)}
        />

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: "20px",
            overflowY: "auto",
            background: COLORS.lightGrey,
            justifyContent: "flex-start",
            alignItems: "start",
            fontFamily: "'Roboto', sans-serif",
            height: "100vh",
          }}
        >
          <div style={{ marginLeft: "80px" }}>
            <Header />
          </div>
          <Box height={80}></Box>
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AdminPage;