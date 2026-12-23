"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  getDocs,
  limit,
  query,
  startAfter,
  type DocumentData,
  type Query,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

/**
 * Paged reads for every admin list.
 *
 * Firestore bills per document read, and the console used to read whole
 * collections (all of `users` three times per visit). Every list now reads one
 * page at a time and asks for the next only when the admin presses
 * "Load more". The cursor is the last document snapshot, so this works with or
 * without an orderBy, which matters: an equality filter plus orderBy on another
 * field needs a composite index this project doesn't have, so filtered lists
 * drop the orderBy and sort the loaded rows on the client instead.
 */

export const PAGE_SIZE = 25;

/**
 * Search-as-you-type: wait this long after the last keystroke before asking
 * Firestore, and never for fewer than SEARCH_MIN_CHARS characters (prefix
 * queries on one letter match half the collection). Shorter or quicker input
 * is answered from rows already loaded, at no cost.
 */
export const SEARCH_DEBOUNCE_MS = 300;
export const SEARCH_MIN_CHARS = 2;

export type LoadStatus = "loading" | "ready" | "error";

export type Paged<T> = {
  rows: T[];
  status: LoadStatus;
  error: string | null;
  hasMore: boolean;
  loadingMore: boolean;
  loadMore: () => void;
  reload: () => void;
  /** Patch loaded rows after a write, so a change doesn't re-read every page. */
  update: (fn: (rows: T[]) => T[]) => void;
};

export function usePagedQuery<T>(
  /** Changes to this string restart from page one. */
  key: string,
  build: () => Query<DocumentData>,
  map: (snap: QueryDocumentSnapshot<DocumentData>) => T,
  pageSize = PAGE_SIZE
): Paged<T> {
  const [rows, setRows] = useState<T[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nonce, setNonce] = useState(0);
  const cursor = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  // Latest build/map without making them effect dependencies (callers pass
  // inline functions; the key is what decides when to refetch).
  const buildRef = useRef(build);
  const mapRef = useRef(map);
  buildRef.current = build;
  mapRef.current = map;
  const generation = useRef(0);
  // Pages already read in this visit, per key. Going back to a key (clearing
  // a search or filter) restores it instead of reading it again; Reload
  // always reads fresh.
  const cache = useRef(new Map<string, { rows: T[]; hasMore: boolean; cursor: QueryDocumentSnapshot<DocumentData> | null }>());
  const lastNonce = useRef(nonce);
  // Which key the rows on screen belong to (null while a page is loading), so
  // the cache is never written with the previous key's rows.
  const loadedKey = useRef<string | null>(null);

  useEffect(() => {
    const gen = ++generation.current;
    const forced = lastNonce.current !== nonce;
    lastNonce.current = nonce;
    const hit = forced ? undefined : cache.current.get(key);
    if (hit) {
      loadedKey.current = key;
      cursor.current = hit.cursor;
      setRows(hit.rows);
      setHasMore(hit.hasMore);
      setError(null);
      setStatus("ready");
      return;
    }
    loadedKey.current = null;
    setStatus("loading");
    setError(null);
    cursor.current = null;
    getDocs(query(buildRef.current(), limit(pageSize)))
      .then((snap) => {
        if (gen !== generation.current) return;
        cursor.current = snap.docs[snap.docs.length - 1] ?? null;
        loadedKey.current = key;
        setRows(snap.docs.map((d) => mapRef.current(d)));
        setHasMore(snap.docs.length === pageSize);
        setStatus("ready");
      })
      .catch((e: unknown) => {
        if (gen !== generation.current) return;
        setRows([]);
        setHasMore(false);
        setError(describeError(e));
        setStatus("error");
      });
  }, [key, nonce, pageSize]);

  const loadMore = useCallback(() => {
    if (!cursor.current || loadingMore) return;
    const gen = generation.current;
    setLoadingMore(true);
    getDocs(query(buildRef.current(), startAfter(cursor.current), limit(pageSize)))
      .then((snap) => {
        if (gen !== generation.current) return;
        cursor.current = snap.docs[snap.docs.length - 1] ?? cursor.current;
        setRows((prev) => [...prev, ...snap.docs.map((d) => mapRef.current(d))]);
        setHasMore(snap.docs.length === pageSize);
      })
      .catch((e: unknown) => {
        if (gen === generation.current) setError(describeError(e));
      })
      .finally(() => {
        if (gen === generation.current) setLoadingMore(false);
      });
  }, [loadingMore, pageSize]);

  // Keep the cache in step with what's on screen (loads, load-more, patches).
  useEffect(() => {
    if (status === "ready" && loadedKey.current === key) cache.current.set(key, { rows, hasMore, cursor: cursor.current });
  }, [key, rows, hasMore, status]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const update = useCallback((fn: (rows: T[]) => T[]) => setRows(fn), []);

  return { rows, status, error, hasMore, loadingMore, loadMore, reload, update };
}

export function describeError(e: unknown): string {
  if (e && typeof e === "object" && "code" in e) {
    const code = String((e as { code: unknown }).code);
    if (code.includes("permission-denied")) return "Firestore refused the read (permission denied).";
    if (code.includes("unavailable")) return "Firestore is unreachable. Check the connection and retry.";
    if (code.includes("failed-precondition")) return "This query needs a Firestore index that doesn't exist.";
  }
  return e instanceof Error && e.message ? e.message : "Something went wrong.";
}

/** Timestamps arrive as Firestore Timestamps, epoch millis or ISO strings depending on the writer. */
export function toDate(value: unknown): Date | null {
  if (value == null || value === "") return null;
  if (typeof value === "object") {
    const o = value as { toDate?: () => Date; seconds?: number };
    if (typeof o.toDate === "function") return o.toDate();
    if (typeof o.seconds === "number") return new Date(o.seconds * 1000);
    if (value instanceof Date) return value;
    return null;
  }
  const d = new Date(value as string | number);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function fmtDate(value: unknown, withTime = false): string {
  const d = toDate(value);
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export const shortId = (id: string | undefined | null) => (id ? String(id).slice(0, 8) : "—");

export function str(value: unknown): string {
  return value == null ? "" : String(value);
}

export function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}
