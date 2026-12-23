"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  LinearProgress,
  Menu,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import {
  collection,
  deleteDoc,
  doc,
  endAt,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAt,
  updateDoc,
  where,
  type DocumentData,
} from "firebase/firestore";
import { auth, db } from "@/app/firebase/firebase";
import { adjustUserPoints } from "@/app/firebase/redeemRequests";
import { getPointsTransactionsByUid, type PointsTxn } from "@/app/firebase/pointsTransactions";
import { storeSafePackageName } from "@/app/helpers/packageDisplay";
import { PAYMENT_STATUS_LABEL, readPaymentStatus } from "@/app/helpers/paymentStatus";
import DataList, { StateBlock, type Column } from "../ui/DataList";
import { Facts, Mono, Muted, Note, RefreshButton, Section, StatusChip } from "../ui/Page";
import { useFeedback } from "../ui/Feedback";
import { v } from "../ui/tokens";
import { describeError, fmtDate, num, SEARCH_DEBOUNCE_MS, SEARCH_MIN_CHARS, shortId, str, usePagedQuery, type LoadStatus } from "../lib/firestore";
import { accountIsActive, ADJUST_CONFIRM_ABOVE, ADJUST_HARD_CAP, pkr } from "../lib/appConstants";
import { CnicBlock, DailyBonusBlock, readDailyBonus, type DailyBonus } from "./UserDetail";

/**
 * Users. Field names follow the app's UserModel (lib/models/user_model.dart:24-118):
 * createdAt/lastLoginAt are epoch millis, points an int, paymentAccount a map
 * of bankName/accountNumber/accountHolderName (account_screen.dart:568-570).
 */
type AdProgress = { key: string; packageName: string; adsWatched: number; totalAds: number; isCompleted: boolean; lastUpdated: unknown };

export type UserRow = {
  id: string;
  fullName: string;
  email: string;
  username: string;
  country: string;
  isActive: boolean;
  isAdmin: boolean;
  points: number;
  createdAt: unknown;
  lastLoginAt: unknown;
  deletedAt: unknown;
  bankName: string;
  accountNumber: string;
  accountHolderName: string;
  cnicFront: string;
  cnicBack: string;
  cnicVerified: boolean;
  totalAdsWatched: number;
  adProgress: AdProgress[];
  dailyBonus: DailyBonus | null;
  referralCode: string;
  referredBy: string;
  referralBonusGranted: boolean;
};

export function mapUser(id: string, d: DocumentData): UserRow {
  const pa = (d.paymentAccount ?? {}) as Record<string, unknown>;
  const ap = (d.adProgress ?? {}) as Record<string, Record<string, unknown>>;
  return {
    id,
    fullName: str(d.fullName),
    email: str(d.email),
    username: str(d.username),
    country: str(d.country),
    // Same rule as the app's accountIsActive (user_model.dart:17-22).
    isActive: accountIsActive(d.isActive),
    isAdmin: d.isAdmin === true,
    points: num(d.points),
    createdAt: d.createdAt,
    lastLoginAt: d.lastLoginAt,
    deletedAt: d.deletedAt,
    bankName: str(pa.bankName ?? pa.method),
    accountNumber: str(pa.accountNumber),
    accountHolderName: str(pa.accountHolderName ?? pa.accountName),
    cnicFront: str(d.cnicFrontImageUrl),
    cnicBack: str(d.cnicBackImageUrl),
    cnicVerified: d.cnicVerified === true,
    totalAdsWatched: num(d.totalAdsWatched),
    adProgress: Object.entries(ap).map(([key, p]) => ({
      key,
      packageName: storeSafePackageName(str(p?.packageName)),
      adsWatched: num(p?.adsWatched),
      totalAds: num(p?.totalAds),
      isCompleted: p?.isCompleted === true,
      lastUpdated: p?.lastUpdated,
    })),
    dailyBonus: readDailyBonus(d.dailyBonus),
    // Referral fields: referralCode (firebase_provider.dart:552, :1751),
    // referredBy = the code typed at sign-up (:1505-1506, register.dart:150-151),
    // referralBonusGranted set on this (referred) user's doc once the
    // referrer was credited (:3000-3018).
    referralCode: str(d.referralCode),
    referredBy: str(d.referredBy).trim(),
    referralBonusGranted: d.referralBonusGranted === true,
  };
}

type Role = "all" | "blocked" | "admin";

export default function Users() {
  const { confirm, notify } = useFeedback();
  const [role, setRole] = useState<Role>("all");
  const users = collection(db, "users");

  // Newest first. Admins and blocked accounts are few, so those filters need
  // no order (an equality filter + orderBy on another field would need a
  // composite index). "Blocked" is isActive == false, which also matches
  // accounts the user deleted in the app (firebase_provider.dart:1635-1637);
  // their chip says so. A hand-typed string "false" (blocked to the app) is
  // not matched by this query but is shown as Blocked wherever it loads.
  const paged = usePagedQuery(
    `users|${role}`,
    () =>
      role === "admin"
        ? query(users, where("isAdmin", "==", true))
        : role === "blocked"
          ? query(users, where("isActive", "==", false))
          : query(users, orderBy("createdAt", "desc")),
    (s) => mapUser(s.id, s.data())
  );

  // ---- search as you type ----
  // Two layers. (1) Rows already loaded are filtered on every keystroke,
  // case-insensitively and anywhere in name/email/username/ID: zero reads.
  // (2) SEARCH_DEBOUNCE_MS after typing stops, and only for SEARCH_MIN_CHARS+
  // characters, a few Firestore queries find users not loaded yet. Firestore
  // can't do substring search, so that layer is:
  //   email     prefix, lowercased      (orderBy email + startAt/endAt)
  //   username  prefix, case-sensitive
  //   full name prefix, case-sensitive  ("ali" won't find "Ali Khan"; "Ali" will)
  //   user ID   exact, when the term looks like one (20+ letters/digits)
  // Enter runs it immediately. Stale answers are dropped with a request counter.
  const [term, setTerm] = useState("");
  const q = term.trim();
  const [remote, setRemote] = useState<{ term: string; status: "idle" | "loading" | "ready" | "error"; rows: UserRow[]; error?: string }>({
    term: "",
    status: "idle",
    rows: [],
  });
  const seq = useRef(0);
  const asked = useRef<string | null>(null);

  const runRemote = useCallback(async (t: string) => {
    if (t.length < SEARCH_MIN_CHARS || asked.current === t) return;
    asked.current = t;
    const id = ++seq.current;
    setRemote((r) => ({ ...r, term: t, status: "loading" })); // keep showing the previous rows
    try {
      const found = new Map<string, UserRow>();
      const add = (docId: string, d: DocumentData) => found.set(docId, mapUser(docId, d));
      const lower = t.toLowerCase();
      const prefix = (field: string, value: string) =>
        getDocs(query(users, orderBy(field), startAt(value), endAt(value + "\uf8ff"), limit(10)));
      const [byId, byEmail, byUsername, byName] = await Promise.all([
        /^[A-Za-z0-9]{20,}$/.test(t) ? getDoc(doc(db, "users", t)) : null,
        prefix("email", lower),
        prefix("username", t),
        prefix("fullName", t),
      ]);
      if (id !== seq.current) return; // a newer search has started
      if (byId?.exists()) add(byId.id, byId.data());
      for (const snap of [byEmail, byUsername, byName]) snap.docs.forEach((d) => add(d.id, d.data()));
      setRemote({ term: t, status: "ready", rows: [...found.values()] });
    } catch (e) {
      if (id !== seq.current) return;
      asked.current = null;
      setRemote({ term: t, status: "error", rows: [], error: describeError(e) });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!q) {
      seq.current++; // drop anything in flight
      asked.current = null;
      setRemote({ term: "", status: "idle", rows: [] });
      return;
    }
    const h = setTimeout(() => runRemote(q), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(h);
  }, [q, runRemote]);

  const matches = (u: UserRow, t: string) => {
    const x = t.toLowerCase();
    return [u.fullName, u.email, u.username, u.id].some((f) => f.toLowerCase().includes(x));
  };

  const clearSearch = () => setTerm("");

  const patch = (id: string, fn: (u: UserRow) => UserRow | null) => {
    const apply = (rows: UserRow[]) => rows.flatMap((r) => (r.id === id ? (fn(r) ? [fn(r)!] : []) : [r]));
    paged.update(apply);
    setRemote((r) => ({ ...r, rows: apply(r.rows) }));
  };

  // ---- actions ----
  const [menu, setMenu] = useState<{ el: HTMLElement; user: UserRow } | null>(null);
  const [adjustFor, setAdjustFor] = useState<UserRow | null>(null);
  const [historyFor, setHistoryFor] = useState<UserRow | null>(null);
  const me = auth.currentUser?.uid;
  const who = (u: UserRow) => u.email || u.fullName || u.id;

  // Blocking = users/{uid}.isActive false. Since app commit 36aef33 the app
  // honours it: sign-in no longer writes isActive (firebase_provider.dart:284-286,
  // :560-561), a blocked session is ended with the "suspended" message
  // (:789-830, app_config.dart:12), and earning and payout writes are refused
  // (:1911). It is enforced by the app, not by Firestore rules.
  const setActive = async (u: UserRow, isActive: boolean) => {
    if (!isActive && u.id === me) return notify("error", "You cannot block your own account.");
    const ok = await confirm({
      title: isActive ? "Unblock this account?" : "Block this account?",
      message: isActive
        ? `Unblock ${who(u)}? They can sign in to the app, earn points and request payouts again.`
        : `Block ${who(u)}?\n\nThe app signs them out the next time it reads their profile and shows “This account has been suspended”. They can't sign back in, earn points or request a payout until you unblock them. Their balance, claims and history are kept.\n\nThis is enforced by the app. Someone calling Firestore directly is only stopped once Firestore security rules check isActive too.`,
      confirmLabel: isActive ? "Unblock" : "Block",
      danger: !isActive,
    });
    if (!ok) return;
    try {
      await updateDoc(doc(db, "users", u.id), { isActive });
      patch(u.id, (r) => (role === "blocked" && isActive ? null : { ...r, isActive }));
      notify("success", `${who(u)} ${isActive ? "unblocked" : "blocked"}.`);
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const setAdmin = async (u: UserRow, isAdmin: boolean) => {
    // Demoting yourself locks you out of this panel on the next gate check,
    // and nothing in the panel can undo it. Refuse rather than ask.
    if (!isAdmin && u.id === me) return notify("error", "You cannot remove your own admin access.");
    const ok = await confirm({
      title: isAdmin ? "Give admin access?" : "Remove admin access?",
      message: isAdmin ? `Give ${who(u)} full admin access to this panel?` : `Remove admin access from ${who(u)}?`,
      confirmLabel: isAdmin ? "Make admin" : "Remove admin",
      danger: !isAdmin,
    });
    if (!ok) return;
    try {
      await updateDoc(doc(db, "users", u.id), { isAdmin });
      patch(u.id, (r) => (role === "admin" && !isAdmin ? null : { ...r, isAdmin }));
      notify("success", isAdmin ? `${who(u)} is now an admin.` : `${who(u)} is no longer an admin.`);
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const remove = async (u: UserRow) => {
    if (u.id === me) return notify("error", "You cannot delete your own account here.");
    const ok = await confirm({
      title: "Delete this user's profile?",
      message:
        `This deletes the Firestore profile users/${u.id} (${who(u)}), including its ${u.points.toLocaleString()} point balance.\n\n` +
        "It does NOT delete their sign-in account (Firebase Auth), their subcollections (package progress, game usage), " +
        "their payments, redeem claims or point history.\n\n" +
        "The app expects a profile to exist: if this person opens the app or signs in again, loading their profile fails and the app can break for them. " +
        "This cannot be undone.",
      confirmLabel: "Delete profile",
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteDoc(doc(db, "users", u.id));
      patch(u.id, () => null);
      notify("success", `Profile for ${who(u)} deleted.`);
    } catch (e) {
      notify("error", describeError(e));
    }
  };

  const columns: Column<UserRow>[] = [
    {
      key: "user",
      header: "User",
      primary: true,
      maxWidth: 260,
      render: (u) => (
        <Box sx={{ minWidth: 0 }}>
          <Typography fontWeight={600} fontSize={14} noWrap title={u.fullName}>
            {u.fullName || "—"}
          </Typography>
          <Typography fontSize={13} sx={{ color: v.muted }} noWrap title={u.email}>
            {u.email || u.username || u.id}
          </Typography>
        </Box>
      ),
    },
    {
      key: "status",
      header: "Status",
      nowrap: true,
      render: (u) => (
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
          {u.deletedAt ? (
            <StatusChip label="Deleted in app" tone="neutral" />
          ) : (
            <StatusChip label={u.isActive ? "Active" : "Blocked"} tone={u.isActive ? "success" : "danger"} />
          )}
          {u.isAdmin && <StatusChip label="Admin" tone="primary" />}
        </Stack>
      ),
    },
    {
      key: "points",
      header: "Points",
      align: "right",
      nowrap: true,
      render: (u) => (
        <Box>
          <Typography fontSize={14} fontWeight={600}>
            {u.points.toLocaleString()}
          </Typography>
          <Muted>≈ {pkr(u.points)}</Muted>
        </Box>
      ),
    },
    {
      key: "payout",
      header: "Payout account",
      maxWidth: 220,
      render: (u) =>
        u.accountNumber ? (
          <Box sx={{ minWidth: 0 }}>
            <Typography fontSize={13} noWrap>
              {u.bankName || "—"} · {u.accountNumber}
            </Typography>
            <Muted>{u.accountHolderName || "—"}</Muted>
          </Box>
        ) : (
          <Muted>Not set</Muted>
        ),
    },
    {
      // Status only. The images are sensitive and appear only in the detail view.
      key: "cnic",
      header: "CNIC",
      nowrap: true,
      render: (u) =>
        u.cnicVerified ? (
          <StatusChip label="Verified" tone="success" />
        ) : u.cnicFront || u.cnicBack ? (
          <StatusChip label="To review" tone="warning" />
        ) : (
          <Muted>—</Muted>
        ),
    },
    { key: "joined", header: "Joined", nowrap: true, render: (u) => fmtDate(u.createdAt) },
  ];

  // While searching: loaded rows that match, plus Firestore hits (older
  // hits are kept only if they still match, so the list doesn't flash).
  const searching = Boolean(q);
  const rows = searching
    ? [...new Map([...paged.rows.filter((u) => matches(u, q)), ...remote.rows.filter((u) => matches(u, q))].map((u) => [u.id, u])).values()]
    : paged.rows;
  const remoteBusy = searching && remote.status === "loading";

  return (
    <Section
      intro="Everyone with an app profile, newest first. Search updates as you type."
      actions={<RefreshButton onClick={paged.reload} busy={paged.status === "loading"} />}
      notes={
        <Note title="What blocking does">
          A blocked user is signed out of the app the next time it reads their profile, and can't sign back in, earn points or request a payout
          until unblocked. This is enforced by the app; full protection against direct Firestore access also needs security rules that check{" "}
          <code>isActive</code>.
        </Note>
      }
      toolbar={
        <>
          <TextField
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && runRemote(q)}
            placeholder="Search name, email, username or user ID"
            sx={{ flex: 1, minWidth: 0 }}
            inputProps={{ "aria-label": "Search users" }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: term ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={clearSearch} aria-label="Clear search">
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            }}
          />
          <ToggleButtonGroup
            size="small"
            exclusive
            value={role}
            onChange={(_, r: Role | null) => r && (setRole(r), clearSearch())}
            aria-label="Role"
          >
            <ToggleButton value="all">All users</ToggleButton>
            <ToggleButton value="blocked">Blocked</ToggleButton>
            <ToggleButton value="admin">Admins</ToggleButton>
          </ToggleButtonGroup>
        </>
      }
    >
      <DataList
        rows={rows}
        columns={columns}
        rowKey={(u) => u.id}
        status={paged.status}
        error={paged.error}
        onRetry={paged.reload}
        busy={remoteBusy}
        emptyTitle={searching ? (remoteBusy || q.length >= SEARCH_MIN_CHARS && remote.term !== q ? "Searching…" : `No user matches “${q}”`) : role === "admin" ? "No admins" : role === "blocked" ? "No blocked accounts" : "No users yet"}
        emptyHint={
          searching
            ? remote.status === "error"
              ? `Search failed: ${remote.error}`
              : "Loaded users match anywhere in the name, email, username or ID. Beyond those, search finds the start of an email or username, the start of a full name (case-sensitive) or an exact user ID."
            : undefined
        }
        hasMore={!searching && paged.hasMore}
        loadingMore={paged.loadingMore}
        onLoadMore={paged.loadMore}
        footnote={
          searching
            ? `${rows.length} match${rows.length === 1 ? "" : "es"}${q.length < SEARCH_MIN_CHARS ? " among loaded users (type 2+ characters to search everyone)" : ""}${remote.status === "error" ? " · search failed, showing loaded matches" : ""}`
            : `${rows.length} loaded`
        }
        actions={(u) => (
          <IconButton size="small" aria-label={`Actions for ${who(u)}`} onClick={(e) => setMenu({ el: e.currentTarget, user: u })}>
            <MoreVertIcon fontSize="small" />
          </IconButton>
        )}
        detail={(u) => (
          <Stack spacing={1.5}>
            <Facts
              items={[
                ["User ID", <Mono key="id" value={u.id} />],
                ["Username", u.username || "—"],
                ["Country", u.country || "—"],
                ["Ads watched", u.totalAdsWatched.toLocaleString()],
                ["Last sign-in", fmtDate(u.lastLoginAt, true)],
                ["Account holder", u.accountHolderName || "—"],
                ["Referral code", u.referralCode ? <Mono key="rc" value={u.referralCode} /> : "—"],
                [
                  "Referred by code",
                  u.referredBy ? (
                    <span key="rb">
                      <Mono value={u.referredBy} /> · {u.referralBonusGranted ? "referrer credited" : "referrer not credited yet"}
                    </span>
                  ) : (
                    "—"
                  ),
                ],
              ]}
            />
            <Box sx={{ display: "grid", gap: 1.5, gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "minmax(0, 1fr) minmax(0, 1fr)" } }}>
              <DailyBonusBlock bonus={u.dailyBonus} />
              <CnicBlock
                uid={u.id}
                name={who(u)}
                front={u.cnicFront}
                back={u.cnicBack}
                verified={u.cnicVerified}
                onChange={(cnicVerified) => patch(u.id, (r) => ({ ...r, cnicVerified }))}
              />
            </Box>
            <Box>
              <Button size="small" variant="outlined" onClick={() => setHistoryFor(u)}>
                Payments, points and ad progress
              </Button>
            </Box>
          </Stack>
        )}
      />

      <Menu anchorEl={menu?.el} open={Boolean(menu)} onClose={() => setMenu(null)}>
        {menu && [
          <MenuItem key="hist" onClick={() => (setHistoryFor(menu.user), setMenu(null))}>
            History…
          </MenuItem>,
          <MenuItem key="adj" onClick={() => (setAdjustFor(menu.user), setMenu(null))}>
            Adjust points…
          </MenuItem>,
          menu.user.isActive ? (
            <MenuItem key="act" disabled={menu.user.id === me} onClick={() => (setActive(menu.user, false), setMenu(null))} sx={{ color: v.dangerInk }}>
              Block account…
            </MenuItem>
          ) : (
            <MenuItem key="act" onClick={() => (setActive(menu.user, true), setMenu(null))}>
              Unblock account…
            </MenuItem>
          ),
          menu.user.isAdmin ? (
            <MenuItem key="adm" disabled={menu.user.id === me} onClick={() => (setAdmin(menu.user, false), setMenu(null))}>
              Remove admin access
            </MenuItem>
          ) : (
            <MenuItem key="adm" onClick={() => (setAdmin(menu.user, true), setMenu(null))}>
              Make admin
            </MenuItem>
          ),
          <MenuItem
            key="del"
            disabled={menu.user.id === me}
            onClick={() => (remove(menu.user), setMenu(null))}
            sx={{ color: v.dangerInk }}
          >
            Delete profile…
          </MenuItem>,
        ]}
      </Menu>

      {adjustFor && (
        <AdjustPoints
          user={adjustFor}
          onClose={() => setAdjustFor(null)}
          onDone={(balance) => {
            patch(adjustFor.id, (r) => ({ ...r, points: balance }));
            setAdjustFor(null);
          }}
        />
      )}
      {historyFor && <UserHistory user={historyFor} onClose={() => setHistoryFor(null)} />}
    </Section>
  );
}

function AdjustPoints({ user, onClose, onDone }: { user: UserRow; onClose: () => void; onDone: (balance: number) => void }) {
  const { confirm, notify } = useFeedback();
  const [delta, setDelta] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const n = Number(delta);
  const error =
    delta === ""
      ? ""
      : !Number.isInteger(n) || n === 0
        ? "Enter a whole number other than 0."
        : Math.abs(n) > ADJUST_HARD_CAP
          ? `One adjustment can't exceed ${ADJUST_HARD_CAP.toLocaleString()} points (${pkr(ADJUST_HARD_CAP)}).`
          : user.points + n < 0
            ? "That would make the balance negative."
            : "";

  const apply = async () => {
    if (error || !delta || !reason.trim()) return;
    if (Math.abs(n) > ADJUST_CONFIRM_ABOVE) {
      const ok = await confirm({
        title: "Large adjustment",
        message: `${n > 0 ? "Add" : "Remove"} ${Math.abs(n).toLocaleString()} points (${pkr(Math.abs(n))}) ${n > 0 ? "to" : "from"} ${user.email || user.fullName}? That is more than ${ADJUST_CONFIRM_ABOVE.toLocaleString()} points.`,
        confirmLabel: "Apply adjustment",
      });
      if (!ok) return;
    }
    setBusy(true);
    const result = await adjustUserPoints(user.id, n, reason.trim());
    setBusy(false);
    if (result.success) {
      notify("success", `Points updated. New balance ${result.balanceAfter?.toLocaleString()}.`);
      onDone(result.balanceAfter ?? user.points + n);
    } else notify("error", result.error || "Adjustment failed.");
  };

  return (
    <Dialog open onClose={busy ? undefined : onClose} fullWidth maxWidth="xs">
      <DialogTitle>Adjust points</DialogTitle>
      <DialogContent>
        <Typography variant="body2" sx={{ color: v.muted, mb: 2 }}>
          {user.fullName || user.email}: {user.points.toLocaleString()} points now (≈ {pkr(user.points)}). Writes the balance and an audit entry in{" "}
          <code>pointsTransactions</code> together.
        </Typography>
        <Stack spacing={2}>
          <TextField
            label="Change (e.g. 1000 or -500)"
            type="number"
            value={delta}
            onChange={(e) => setDelta(e.target.value)}
            error={Boolean(error)}
            helperText={error || `Up to ±${ADJUST_HARD_CAP.toLocaleString()}; above ${ADJUST_CONFIRM_ABOVE.toLocaleString()} asks again.`}
            autoFocus
          />
          <TextField label="Reason (saved in the audit entry)" value={reason} onChange={(e) => setReason(e.target.value)} required />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={busy} color="inherit">
          Cancel
        </Button>
        <Button variant="contained" onClick={apply} disabled={busy || Boolean(error) || !delta || !reason.trim()}>
          Apply
        </Button>
      </DialogActions>
    </Dialog>
  );
}

type PaymentLite = { id: string; packageName: string; amount: string; status: string; startDate: unknown };

function UserHistory({ user, onClose }: { user: UserRow; onClose: () => void }) {
  const [tab, setTab] = useState(0);
  const [payments, setPayments] = useState<{ status: LoadStatus; rows: PaymentLite[]; error?: string }>({ status: "loading", rows: [] });
  const [ledger, setLedger] = useState<{ status: LoadStatus; rows: PointsTxn[]; error?: string }>({ status: "loading", rows: [] });

  // Each tab reads only this user's documents, once, when the dialog opens.
  React.useEffect(() => {
    getDocs(query(collection(db, "Payments"), where("uId", "==", user.id), limit(50)))
      .then((snap) =>
        setPayments({
          status: "ready",
          rows: snap.docs
            .map((d) => {
              const x = d.data();
              return {
                id: d.id,
                packageName: storeSafePackageName(str(x.packageName)),
                amount: str(x.amount),
                status: PAYMENT_STATUS_LABEL[readPaymentStatus(x.status)],
                startDate: x.startDate,
              };
            })
            .sort((a, b) => str(b.startDate).localeCompare(str(a.startDate))),
        })
      )
      .catch((e) => setPayments({ status: "error", rows: [], error: describeError(e) }));
    getPointsTransactionsByUid(user.id)
      .then((rows) => setLedger({ status: "ready", rows: rows.slice(0, 100) }))
      .catch((e) => setLedger({ status: "error", rows: [], error: describeError(e) }));
  }, [user.id]);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ pb: 0 }}>
        {user.fullName || user.email}
        <Typography variant="body2" sx={{ color: v.muted }}>
          <Mono value={shortId(user.id)} full={user.id} /> · {user.points.toLocaleString()} points
        </Typography>
      </DialogTitle>
      <Tabs value={tab} onChange={(_, t) => setTab(t)} sx={{ px: 2, borderBottom: `1px solid ${v.line}` }} variant="scrollable">
        <Tab label="Payments" />
        <Tab label="Point history" />
        <Tab label="Ad progress" />
      </Tabs>
      <DialogContent sx={{ minHeight: 280 }}>
        {tab === 0 && (
          <DataList
            rows={payments.rows}
            status={payments.status}
            error={payments.error}
            rowKey={(p) => p.id}
            emptyTitle="No payments for this user"
            columns={[
              { key: "pkg", header: "Package", primary: true, render: (p) => <Typography fontWeight={600} fontSize={14}>{p.packageName || "—"}</Typography> },
              { key: "amt", header: "Amount", nowrap: true, render: (p) => p.amount || "—" },
              { key: "st", header: "Status", nowrap: true, render: (p) => p.status },
              { key: "dt", header: "Date", nowrap: true, render: (p) => fmtDate(p.startDate, true) },
            ]}
          />
        )}
        {tab === 1 && (
          <DataList
            rows={ledger.rows}
            status={ledger.status}
            error={ledger.error}
            rowKey={(t) => t.docId}
            emptyTitle="No point history"
            footnote={ledger.rows.length === 100 ? "Showing the latest 100 entries" : undefined}
            columns={[
              { key: "title", header: "Entry", primary: true, render: (t) => <Typography fontWeight={600} fontSize={14}>{t.title || t.type || "—"}</Typography> },
              { key: "amt", header: "Change", align: "right", nowrap: true, render: (t) => (t.amount > 0 ? `+${t.amount.toLocaleString()}` : t.amount.toLocaleString()) },
              { key: "bal", header: "Balance after", align: "right", nowrap: true, render: (t) => t.balanceAfter.toLocaleString() },
              { key: "note", header: "Note", maxWidth: 220, render: (t) => t.note || "—" },
              { key: "when", header: "When", nowrap: true, render: (t) => fmtDate(t.createdAt, true) },
            ]}
          />
        )}
        {tab === 2 &&
          (user.adProgress.length === 0 ? (
            <StateBlock kind="empty" title="No ad progress recorded" />
          ) : (
            <Stack spacing={1.5}>
              {user.adProgress.map((p) => {
                const pct = p.totalAds ? Math.min(100, Math.round((p.adsWatched / p.totalAds) * 100)) : 0;
                return (
                  <Box key={p.key} sx={{ border: `1px solid ${v.line}`, borderRadius: 2, p: 1.5 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                      <Typography fontWeight={600} fontSize={14}>
                        {p.packageName || `Package ${p.key}`}
                      </Typography>
                      <StatusChip label={p.isCompleted ? "Completed" : "In progress"} tone={p.isCompleted ? "success" : "neutral"} />
                    </Stack>
                    <LinearProgress variant="determinate" value={pct} sx={{ my: 1, height: 6, borderRadius: 3, bgcolor: v.raised }} />
                    <Typography variant="body2" sx={{ color: v.muted }}>
                      {p.adsWatched.toLocaleString()} of {p.totalAds.toLocaleString()} ads ({pct}%) · updated {fmtDate(p.lastUpdated, true)}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          ))}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}
