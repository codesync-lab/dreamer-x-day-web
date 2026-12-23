"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Snackbar,
  Typography,
} from "@mui/material";

/**
 * Confirmations and notices for the whole console.
 *
 * Every destructive or state-flipping action awaits `confirm()` before it
 * writes. The wording rule from the earlier fixes still holds: say plainly what
 * the action does and what it does not undo. This replaces window.confirm so the
 * prompt is themed, readable on a phone and testable headlessly.
 */

export type ConfirmOptions = {
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  danger?: boolean;
};

type Notice = { severity: "success" | "error" | "info"; message: string };

type FeedbackCtx = {
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
  notify: (severity: Notice["severity"], message: string) => void;
};

const Ctx = createContext<FeedbackCtx | null>(null);

export function useFeedback(): FeedbackCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useFeedback outside <FeedbackProvider>");
  return ctx;
}

export function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((ok: boolean) => void) | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const confirm = useCallback((opts: ConfirmOptions) => {
    // A second confirm while one is open answers the first with "no".
    resolver.current?.(false);
    setPending(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const settle = (ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setPending(null);
  };

  const notify = useCallback((severity: Notice["severity"], message: string) => {
    setNotice({ severity, message });
  }, []);

  return (
    <Ctx.Provider value={{ confirm, notify }}>
      {children}
      <Dialog
        open={Boolean(pending)}
        onClose={() => settle(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="adm-confirm-title"
        data-testid="confirm-dialog"
      >
        <DialogTitle id="adm-confirm-title">{pending?.title}</DialogTitle>
        <DialogContent>
          {typeof pending?.message === "string" ? (
            <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: "pre-line" }}>
              {pending.message}
            </Typography>
          ) : (
            pending?.message
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => settle(false)} color="inherit" data-testid="confirm-cancel">
            Cancel
          </Button>
          <Button
            onClick={() => settle(true)}
            variant="contained"
            color={pending?.danger ? "error" : "primary"}
            data-testid="confirm-ok"
            autoFocus
          >
            {pending?.confirmLabel ?? "Confirm"}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={notice?.severity === "error" ? 8000 : 4000}
        onClose={(_, reason) => reason !== "clickaway" && setNotice(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        {notice ? (
          <Alert severity={notice.severity} variant="filled" onClose={() => setNotice(null)}>
            {notice.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Ctx.Provider>
  );
}
