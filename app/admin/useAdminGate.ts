"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/firebase";

export type AdminGateStatus = "checking" | "allowed" | "denied";

/**
 * Gate for /admin. Mirrors the check /dashboard already performs:
 * signed in AND users/{uid}.isAdmin === true, otherwise bounce to /dashboard.
 *
 * Starts in "checking" and never returns "allowed" until Firestore has
 * confirmed the flag, so the caller can render nothing until then and the
 * console shell is never painted for an anonymous or non-admin visitor.
 *
 * NOTE: this site is a static export, so there is no server to enforce
 * anything. This only hides the UI. The authoritative control is Firestore
 * security rules on the admin collections.
 */
export default function useAdminGate(): AdminGateStatus {
  const router = useRouter();
  const [status, setStatus] = useState<AdminGateStatus>("checking");

  useEffect(() => {
    let cancelled = false;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        if (!cancelled) {
          setStatus("denied");
          router.replace("/dashboard");
        }
        return;
      }

      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        const isAdmin = snap.exists() && snap.data()?.isAdmin === true;

        if (cancelled) return;

        if (isAdmin) {
          setStatus("allowed");
        } else {
          setStatus("denied");
          router.replace("/dashboard");
        }
      } catch {
        // Rules rejection or network failure must fail closed, not open.
        if (cancelled) return;
        setStatus("denied");
        router.replace("/dashboard");
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [router]);

  return status;
}
