"use client";

import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "@/app/firebase/firebase";
import { str } from "./firestore";

export type FoundUser = { id: string; fullName: string; email: string };

/**
 * Finds one user by exact user ID or exact email: one or two reads, never a
 * list. Shared by every form that has to attach a document to a user (Top
 * Earners, Rewards), so they all look users up the same way.
 */
export async function findUserByIdOrEmail(raw: string): Promise<FoundUser | null> {
  const q = raw.trim();
  if (!q) return null;
  if (!q.includes("/")) {
    const s = await getDoc(doc(db, "users", q));
    if (s.exists()) return { id: s.id, fullName: str(s.data().fullName), email: str(s.data().email) };
  }
  const s = await getDocs(query(collection(db, "users"), where("email", "==", q), limit(1)));
  if (s.empty) return null;
  const d = s.docs[0];
  return { id: d.id, fullName: str(d.data().fullName), email: str(d.data().email) };
}
