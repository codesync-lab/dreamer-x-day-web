"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from 'next/image';
import { MenuItem, Box } from "@mui/material";
import Header from "../components/Header";
import COLORS from "../helpers/constants";

import CustomerSupport from "./pages/CustomerSupport";
import AnnouncementsForm from "./pages/Annoucements";
import Analytics from "./pages/Analytics";
import EventManagement from "./pages/Eventmanagement";
import Winner from "./pages/Winner";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase"; // Make sure this path is correct
import SponserPartner from "./pages/SponserPartner";
import UpcommingEvents from "./pages/UpcommingEvents";

const Sidebar = ({ 
  menuItems, 
  onMenuClick, 
  activePage,
  isSigningOut 
}: { 
  menuItems: string[]; 
  onMenuClick: (menu: string) => void; 
  activePage: string;
  isSigningOut: boolean;
}) => {
  return (
    <div
      className="sidebar"
      style={{
        backgroundColor: COLORS.ligthOrange,
        mixBlendMode: "multiply",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "20px",
        color: "black",
        fontFamily: "'Roboto', sans-serif",
      }}
    >
      <Box
        component={"div"}
        sx={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "center"
        }}>
        <Image
          src="/assets/logo.svg"
          alt="DreamerX Logo"
          width={50}
          height={50}
          className="mr-2"
          style={{ marginLeft: '5px', marginRight: '0px', marginTop: "70px" }}
          priority
        />
        <span className="text-lg xs:text-xl font-bold transition-colors text-white" 
          style={{ marginLeft: '20px', marginRight: '20px', marginTop: "70px" }}>
          DreamerX
        </span>
      </Box>

      <ul style={{ listStyle: "none", padding: "", marginTop: "30px" }}>
        {menuItems.map((item) => (
          <li
            key={item}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "start",
              width: "250px",
              height: "45px",
              marginLeft: "30px",
              marginRight: "30px",
              padding: "15px",
              gap: "10px",
              cursor: "pointer",
              backgroundColor: activePage === item ? COLORS.deepOrange : "transparent",
              borderRadius: "5px",
              transition: "background 0.3s",
              color: activePage === item ? "white" : "black",
              opacity: (item === "Logout" && isSigningOut) ? 0.5 : 1
            }}
            onClick={() => !(item === "Logout" && isSigningOut) && onMenuClick(item)}
            onMouseEnter={(e) => !isSigningOut && (e.currentTarget.style.backgroundColor = COLORS.deepOrange)}
            onMouseLeave={(e) => !isSigningOut && (e.currentTarget.style.backgroundColor = 
              activePage === item ? COLORS.deepOrange : "transparent")}
          >
            {item === "Logout" && isSigningOut ? "Signing out..." : item}
          </li>
        ))}
      </ul>
    </div>
  );
};

const AdminPage = () => {
  const router = useRouter();
  const [activePage, setActivePage] = useState("Customer Support");
  const [isSigningOut, setIsSigningOut] = useState(false);

  const menuItems = [
    "Customer Support", 
    "Winners", 
    "Analytics", 
    "Anoucements", 
    "Events Moments", 
    "Upcoming Events",
    "Sponser & Partners",
    "Logout"
  ];

  const handleSignOut = async () => {
    if (isSigningOut) return;
    
    setIsSigningOut(true);
    try {
      await signOut(auth);
      console.log("User signed out successfully");
      router.push("/");
    } catch (error) {
      console.error("Error signing out: ", error);
      setIsSigningOut(false);
      // Optionally show error to user
      alert("Failed to sign out. Please try again.");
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
      case "Customer Support":
        return <CustomerSupport />;
      case "Winners":
        return <Winner />; 
      case "Analytics":
        return <Analytics packages={[]} />;
      case "Anoucements":
        return <AnnouncementsForm />;
      case "Events Moments":
        return <EventManagement />;
      case "Upcoming Events":
        return <UpcommingEvents />;
      case "Sponser & Partners":
        return <SponserPartner />;

      default:
        return <div>Select a menu item</div>;
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh", transition: "all 0.3s ease" }}>
      <Sidebar 
        menuItems={menuItems} 
        onMenuClick={handleMenuClick} 
        activePage={activePage}
        isSigningOut={isSigningOut}
      />
      <div
        style={{
          flex: 1,
          display: "flex",
          padding: "20px",
          justifyContent: "center",
          overflow: "hidden",
          background: COLORS.lightGrey,
          color: "black",
          fontFamily: "'Roboto', sans-serif",
        }}
      >
        {renderContent()}
      </div>
    </div>
  );
};

export default AdminPage;