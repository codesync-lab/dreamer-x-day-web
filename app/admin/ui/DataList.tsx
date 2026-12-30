"use client";

import React, { useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  LinearProgress,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";
import type { LoadStatus } from "../lib/firestore";
import { v } from "./tokens";

/**
 * The one list component every section uses: a table from the md breakpoint
 * (900px) up, stacked cards below it. Loading, empty and failed reads look the
 * same everywhere because they are rendered here, not per section.
 *
 * The table scrolls sideways inside its own container if it has to; the page
 * itself never does.
 */

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  align?: "left" | "right";
  /** Keep the cell on one line (ids, dates, money). */
  nowrap?: boolean;
  /** Cap the column so long text truncates in the table instead of widening it. */
  maxWidth?: number;
  /** Shown as the card's heading on narrow screens instead of as a field. */
  primary?: boolean;
  /** Leave out of the card view (e.g. duplicated in the heading). */
  hideOnCard?: boolean;
  /**
   * Opt a column into click-to-sort. Return the primitive to sort by (the
   * cell's `render` can be an arbitrary React node, so sorting needs its own
   * value). Columns without this stay un-sortable: no caret, header not
   * clickable. Null/undefined/empty values always sort to the bottom.
   */
  sortValue?: (row: T) => string | number | null | undefined;
};

type SortState = { key: string; dir: "asc" | "desc" } | null;

/** Nulls/empties last in both directions; numbers numeric, strings natural. */
function compareSortValues(
  a: string | number | null | undefined,
  b: string | number | null | undefined,
): number {
  const an = a == null || a === "";
  const bn = b == null || b === "";
  if (an && bn) return 0;
  if (an) return 1;
  if (bn) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

type Props<T> = {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string;
  status: LoadStatus;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle: string;
  emptyHint?: string;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  /** Per-row action buttons (rendered in the last column / card corner). */
  actions?: (row: T) => React.ReactNode;
  /** Optional expandable detail. Open rows use the neutral selected grey. */
  detail?: (row: T) => React.ReactNode;
  /** Shown under the list, e.g. "Showing 25 loaded users". */
  footnote?: React.ReactNode;
  /** A background query (search) is running: a thin bar, rows stay put. */
  busy?: boolean;
};

export function StateBlock({
  kind,
  title,
  hint,
  onRetry,
}: {
  kind: "loading" | "empty" | "error";
  title?: string;
  hint?: string;
  onRetry?: () => void;
}) {
  if (kind === "loading") {
    return (
      <Box sx={{ p: 2 }} aria-busy="true" data-state="loading">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} variant="rounded" height={44} sx={{ mb: 1, bgcolor: v.raised }} />
        ))}
      </Box>
    );
  }
  const Icon = kind === "error" ? ErrorOutlineIcon : InboxOutlinedIcon;
  return (
    <Stack alignItems="center" spacing={1} sx={{ py: 6, px: 2, textAlign: "center" }} data-state={kind}>
      <Icon sx={{ fontSize: 36, color: kind === "error" ? v.dangerInk : v.subtle }} />
      <Typography fontWeight={600} color={kind === "error" ? v.dangerInk : v.fg}>
        {title}
      </Typography>
      {hint && (
        <Typography variant="body2" sx={{ color: v.muted, maxWidth: 480 }}>
          {hint}
        </Typography>
      )}
      {onRetry && (
        <Button onClick={onRetry} variant="outlined" size="small" sx={{ mt: 1 }}>
          Try again
        </Button>
      )}
    </Stack>
  );
}

export default function DataList<T>({
  rows,
  columns,
  rowKey,
  status,
  error,
  onRetry,
  emptyTitle,
  emptyHint,
  hasMore,
  loadingMore,
  onLoadMore,
  actions,
  detail,
  footnote,
  busy,
}: Props<T>) {
  const theme = useTheme();
  const narrow = useMediaQuery(theme.breakpoints.down("md"));
  const [open, setOpen] = useState<string | null>(null);
  const [sort, setSort] = useState<SortState>(null);

  // Clicking a sortable header cycles ascending -> descending -> none.
  const onSort = (key: string) =>
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return null;
    });

  const sortCol = sort ? columns.find((c) => c.key === sort.key && c.sortValue) : undefined;
  const sortedRows = React.useMemo(() => {
    if (!sort || !sortCol?.sortValue) return rows;
    const get = sortCol.sortValue;
    const dir = sort.dir === "asc" ? 1 : -1;
    // Decorate with the original index so equal/null rows keep their order.
    return rows
      .map((row, i) => [row, i] as const)
      .sort((a, b) => {
        const av = get(a[0]);
        const bv = get(b[0]);
        const an = av == null || av === "";
        const bn = bv == null || bv === "";
        if (an || bn) return an && bn ? a[1] - b[1] : an ? 1 : -1; // nulls always last
        const cmp = compareSortValues(av, bv) * dir;
        return cmp !== 0 ? cmp : a[1] - b[1];
      })
      .map(([row]) => row);
  }, [rows, sort, sortCol]);

  let body: React.ReactNode;
  if (status === "loading") body = <StateBlock kind="loading" />;
  else if (status === "error")
    body = (
      <StateBlock
        kind="error"
        title="Couldn't load this list"
        hint={error ?? undefined}
        onRetry={onRetry}
      />
    );
  else if (rows.length === 0) body = <StateBlock kind="empty" title={emptyTitle} hint={emptyHint} />;
  else if (narrow) body = <Cards {...{ rows: sortedRows, columns, rowKey, actions, detail, open, setOpen }} />;
  else body = <Rows {...{ rows: sortedRows, columns, rowKey, actions, detail, open, setOpen, sort, onSort }} />;

  return (
    <Box sx={{ position: "relative" }}>
      {/* Overlaid, not inserted, so the list doesn't jump when it appears. */}
      {busy && <LinearProgress aria-label="Searching" sx={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, zIndex: 1 }} />}
      {body}
      {status === "ready" && rows.length > 0 && (hasMore || footnote) && (
        <Stack
          direction={{ xs: "column", sm: "row" }}
          alignItems="center"
          justifyContent="space-between"
          spacing={1}
          sx={{ px: 2, py: 1.5, borderTop: `1px solid ${v.line}` }}
        >
          <Typography variant="body2" sx={{ color: v.muted }}>
            {footnote}
          </Typography>
          {hasMore && onLoadMore && (
            <Button
              onClick={onLoadMore}
              disabled={loadingMore}
              variant="outlined"
              size="small"
              data-testid="load-more"
              startIcon={loadingMore ? <CircularProgress size={14} /> : undefined}
            >
              {loadingMore ? "Loading…" : "Load more"}
            </Button>
          )}
        </Stack>
      )}
    </Box>
  );
}

type InnerProps<T> = Pick<Props<T>, "rows" | "columns" | "rowKey" | "actions" | "detail"> & {
  open: string | null;
  setOpen: (k: string | null) => void;
  sort?: SortState;
  onSort?: (key: string) => void;
};

function Rows<T>({ rows, columns, rowKey, actions, detail, open, setOpen, sort, onSort }: InnerProps<T>) {
  const span = columns.length + (actions || detail ? 1 : 0);
  return (
    <Box sx={{ overflowX: "auto" }} data-scroll="table">
      <Table size="small" sx={{ minWidth: 640 }}>
        <TableHead>
          <TableRow>
            {columns.map((c) => {
              const sortable = !!c.sortValue && !!onSort;
              const active = sortable && sort?.key === c.key;
              return (
                <TableCell key={c.key} align={c.align} sortDirection={active ? sort!.dir : false}>
                  {sortable ? (
                    <TableSortLabel
                      active={!!active}
                      direction={active ? sort!.dir : "asc"}
                      onClick={() => onSort!(c.key)}
                    >
                      {c.header}
                    </TableSortLabel>
                  ) : (
                    c.header
                  )}
                </TableCell>
              );
            })}
            {(actions || detail) && <TableCell align="right" aria-label="Actions" />}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const k = rowKey(row);
            const isOpen = open === k;
            return (
              <React.Fragment key={k}>
                <TableRow selected={isOpen} sx={isOpen ? { "& > td": { borderBottom: 0 } } : undefined}>
                  {columns.map((c) => (
                    <TableCell
                      key={c.key}
                      align={c.align}
                      sx={{
                        py: 1.25,
                        whiteSpace: c.nowrap ? "nowrap" : undefined,
                        maxWidth: c.maxWidth,
                        overflow: c.maxWidth ? "hidden" : undefined,
                        textOverflow: c.maxWidth ? "ellipsis" : undefined,
                        color: v.fg,
                      }}
                    >
                      {c.render(row)}
                    </TableCell>
                  ))}
                  {(actions || detail) && (
                    <TableCell align="right" sx={{ whiteSpace: "nowrap", py: 0.5 }}>
                      {actions?.(row)}
                      {detail && (
                        <IconButton
                          size="small"
                          aria-label={isOpen ? "Collapse" : "Expand"}
                          aria-expanded={isOpen}
                          onClick={() => setOpen(isOpen ? null : k)}
                        >
                          <ExpandMoreIcon
                            fontSize="small"
                            sx={{ transform: isOpen ? "rotate(180deg)" : undefined, transition: "transform .15s" }}
                          />
                        </IconButton>
                      )}
                    </TableCell>
                  )}
                </TableRow>
                {detail && isOpen && (
                  <TableRow selected>
                    <TableCell colSpan={span} sx={{ pt: 0, pb: 2 }}>
                      {detail(row)}
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
}

function Cards<T>({ rows, columns, rowKey, actions, detail, open, setOpen }: InnerProps<T>) {
  const heading = columns.filter((c) => c.primary);
  const fields = columns.filter((c) => !c.primary && !c.hideOnCard);
  return (
    <Stack spacing={1.25} sx={{ p: 1.5 }}>
      {rows.map((row) => {
        const k = rowKey(row);
        const isOpen = open === k;
        return (
          <Box
            key={k}
            data-card
            sx={{
              border: `1px solid ${v.line}`,
              borderRadius: 2,
              bgcolor: isOpen ? v.selected : v.surface,
              p: 1.5,
              minWidth: 0,
            }}
          >
            <Stack direction="row" alignItems="flex-start" spacing={1}>
              <Box sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere", color: v.fg }}>
                {heading.map((c) => (
                  <Box key={c.key}>{c.render(row)}</Box>
                ))}
              </Box>
              <Box sx={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
                {actions?.(row)}
                {detail && (
                  <IconButton
                    size="small"
                    aria-label={isOpen ? "Collapse" : "Expand"}
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : k)}
                  >
                    <ExpandMoreIcon
                      fontSize="small"
                      sx={{ transform: isOpen ? "rotate(180deg)" : undefined }}
                    />
                  </IconButton>
                )}
              </Box>
            </Stack>
            <Box
              component="dl"
              sx={{
                display: "grid",
                gridTemplateColumns: "minmax(88px, auto) minmax(0, 1fr)",
                columnGap: 1.5,
                rowGap: 0.75,
                m: 0,
                mt: 1,
              }}
            >
              {fields.map((c) => (
                <React.Fragment key={c.key}>
                  <Typography component="dt" variant="caption" sx={{ color: v.muted, pt: "2px" }}>
                    {c.header}
                  </Typography>
                  <Box component="dd" sx={{ m: 0, minWidth: 0, overflowWrap: "anywhere", fontSize: 14, color: v.fg }}>
                    {c.render(row)}
                  </Box>
                </React.Fragment>
              ))}
            </Box>
            {detail && isOpen && <Box sx={{ mt: 1.5 }}>{detail(row)}</Box>}
          </Box>
        );
      })}
    </Stack>
  );
}
