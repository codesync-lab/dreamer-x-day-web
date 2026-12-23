"use client";

import React from "react";
import { Link } from "@mui/material";
import ContentSection, { Clamp, dateCol, TitleCell, type ContentConfig } from "./ContentSection";
import { Mono, StatusChip } from "../ui/Page";
import { fmtDate, str } from "../lib/firestore";

/**
 * Configs for the content sections. Field names and Storage folders are the
 * ones the old panel wrote, because readers depend on them:
 *  - Annoucements: app lib/views/winner/annoucements_screen.dart:56-59 (orderBy date)
 *    and app/sections/AnnouncementsSection.tsx.
 *  - EventManagement: app/sections/GallerySection.tsx (UpcommingEvents feeds EventsSection.tsx).
 *  - UpcommingEvents, Sponser$Partner, BlogManagement: their public sections;
 *    app/firebase/getBlogById.tsx returns nothing for a blog without imageUrl,
 *    so the blog image is required.
 *  - ContactUs: written by app/sections/ContactSection.tsx:24-35.
 */

const announcements: ContentConfig = {
  collection: "Annoucements",
  orderField: "date",
  noun: "announcement",
  intro: "Shown in the app's Announcements screen and on the website, newest first.",
  fields: [
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "announcement", label: "Announcement", kind: "multiline", required: true },
    { name: "date", label: "Date", kind: "date", required: true },
  ],
  columns: [
    { key: "title", header: "Title", primary: true, maxWidth: 280, render: (r) => <TitleCell title={str(r.data.title)} /> },
    { key: "body", header: "Announcement", maxWidth: 420, render: (r) => <Clamp text={str(r.data.announcement)} /> },
    dateCol("date"),
  ],
  detail: (r) => [["Full text", str(r.data.announcement) || "—"]],
  deleteMessage: (r) => `Delete “${str(r.data.title) || "this announcement"}”? It disappears from the app and the website at once. This cannot be undone.`,
};

const moments: ContentConfig = {
  collection: "EventManagement",
  orderField: "date",
  noun: "moment",
  intro: "Photos and write-ups shown in the website's community gallery, newest first.",
  fields: [
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "subTitle", label: "Subtitle", kind: "text", required: true },
    { name: "location", label: "Location", kind: "text", required: true },
    { name: "date", label: "Date", kind: "date", required: true },
    { name: "description", label: "Description", kind: "multiline", required: true },
    { name: "imageUrl", label: "Photo", kind: "image", folder: "event-images" },
  ],
  columns: [
    { key: "title", header: "Moment", primary: true, maxWidth: 300, render: (r) => <TitleCell title={str(r.data.title)} sub={str(r.data.subTitle)} image={str(r.data.imageUrl)} /> },
    { key: "loc", header: "Location", maxWidth: 200, render: (r) => str(r.data.location) || "—" },
    { key: "desc", header: "Description", maxWidth: 320, render: (r) => <Clamp text={str(r.data.description)} /> },
    dateCol("date"),
  ],
  detail: (r) => [["Description", str(r.data.description) || "—"]],
  deleteMessage: (r) => `Delete “${str(r.data.title) || "this moment"}” from the website gallery? The photo file stays in Storage. This cannot be undone.`,
};

const upcoming: ContentConfig = {
  collection: "UpcommingEvents",
  orderField: "date",
  noun: "event",
  intro: "Upcoming events listed on the website, latest date first.",
  fields: [
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "type", label: "Event type", kind: "select", options: ["Conference", "Workshop", "Seminar", "Meetup", "Networking", "Other"], required: true },
    { name: "location", label: "Location", kind: "text", required: true },
    { name: "date", label: "Event date", kind: "date", required: true },
    { name: "time", label: "Event time", kind: "time", required: true },
    { name: "description", label: "Description", kind: "multiline", required: true },
  ],
  columns: [
    { key: "title", header: "Event", primary: true, maxWidth: 300, render: (r) => <TitleCell title={str(r.data.title)} sub={str(r.data.location)} /> },
    { key: "type", header: "Type", nowrap: true, render: (r) => <StatusChip label={str(r.data.type) || "—"} /> },
    { key: "when", header: "When", nowrap: true, render: (r) => `${fmtDate(r.data.date)}${r.data.time ? ` · ${new Date(str(r.data.time)).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}` : ""}` },
    { key: "desc", header: "Description", maxWidth: 320, render: (r) => <Clamp text={str(r.data.description)} /> },
  ],
  deleteMessage: (r) => `Delete the event “${str(r.data.title) || "untitled"}”? It disappears from the website at once. This cannot be undone.`,
};

const sponsors: ContentConfig = {
  collection: "Sponser$Partner",
  noun: "sponsor or partner",
  intro: "Logos shown in the website's Sponsors & Partners section.",
  fields: [
    { name: "title", label: "Name", kind: "text", required: true },
    // The website groups on a case-insensitive "spons"/"partner" match (SponsorsSection.tsx:76-81).
    { name: "category", label: "Type", kind: "select", options: ["Sponsor", "Partner"], required: true },
    { name: "imageUrl", label: "Logo", kind: "image", folder: "sponser-images" },
  ],
  columns: [
    { key: "title", header: "Name", primary: true, maxWidth: 320, render: (r) => <TitleCell title={str(r.data.title)} image={str(r.data.imageUrl)} /> },
    { key: "cat", header: "Type", nowrap: true, render: (r) => <StatusChip label={str(r.data.category) || "—"} tone={str(r.data.category).toLowerCase().includes("partner") ? "info" : "primary"} /> },
  ],
  deleteMessage: (r) => `Remove ${str(r.data.title) || "this logo"} from the website's Sponsors & Partners section? This cannot be undone.`,
};

const blogs: ContentConfig = {
  collection: "BlogManagement",
  orderField: "date",
  noun: "blog post",
  editable: true,
  intro: "Posts on the website's blog, newest first.",
  fields: [
    { name: "title", label: "Title", kind: "text", required: true },
    { name: "date", label: "Date", kind: "date", required: true },
    { name: "description", label: "Body", kind: "multiline", required: true },
    { name: "imageUrl", label: "Cover image (the post page needs one)", kind: "image", folder: "blog-images", required: true },
  ],
  columns: [
    { key: "title", header: "Post", primary: true, maxWidth: 340, render: (r) => <TitleCell title={str(r.data.title)} image={str(r.data.imageUrl)} /> },
    { key: "body", header: "Body", maxWidth: 380, render: (r) => <Clamp text={str(r.data.description)} /> },
    dateCol("date"),
  ],
  deleteMessage: (r) => `Delete the post “${str(r.data.title) || "untitled"}”? Its page on the website stops working at once. This cannot be undone.`,
};

const contact: ContentConfig = {
  collection: "ContactUs",
  orderField: "createdAt",
  noun: "message",
  intro: "Messages sent from the website's contact form, newest first. Reply by email; this list is read-only apart from delete.",
  columns: [
    { key: "who", header: "From", primary: true, maxWidth: 260, render: (r) => <TitleCell title={str(r.data.name)} sub={str(r.data.email)} /> },
    { key: "subj", header: "Subject", maxWidth: 240, render: (r) => str(r.data.subject) || "—" },
    { key: "msg", header: "Message", maxWidth: 360, render: (r) => <Clamp text={str(r.data.message)} /> },
    dateCol("createdAt", "Sent", true),
  ],
  detail: (r) => [
    ["Message", str(r.data.message) || "—"],
    ["Email", r.data.email ? <Link key="e" href={`mailto:${str(r.data.email)}`}>{str(r.data.email)}</Link> : "—"],
    ["Message ID", <Mono key="id" value={r.id} />],
  ],
  deleteMessage: (r) => `Delete the message from ${str(r.data.name) || str(r.data.email) || "this sender"}? This cannot be undone.`,
};

export const Announcements = () => <ContentSection config={announcements} />;
export const CommunityMoments = () => <ContentSection config={moments} />;
export const UpcomingEvents = () => <ContentSection config={upcoming} />;
export const Sponsors = () => <ContentSection config={sponsors} />;
export const Blogs = () => <ContentSection config={blogs} />;
export const ContactUs = () => <ContentSection config={contact} />;
