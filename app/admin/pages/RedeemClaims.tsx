'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table as MUITable,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import {
  ColumnDef,
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import COLORS from '@/app/helpers/constants';
import {
  getAllRedeemRequests,
  rejectRedeemWithRefund,
  updateRedeemStatus,
  type RedeemRequest,
  type RedeemStatus,
} from '@/app/firebase/redeemRequests';

const columnHelper = createColumnHelper<RedeemRequest>();

const statusColor = (status: RedeemStatus) => {
  switch (status) {
    case 'paid':
      return { border: '#4caf50', color: '#4caf50' };
    case 'approved':
      return { border: '#2196f3', color: '#2196f3' };
    case 'rejected':
      return { border: '#e91e63', color: '#e91e63' };
    default:
      return { border: '#ff9800', color: '#ff9800' };
  }
};

const RedeemClaims: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const [data, setData] = useState<RedeemRequest[]>([]);
  const [filtered, setFiltered] = useState<RedeemRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selected, setSelected] = useState<RedeemRequest | null>(null);
  const [paidNote, setPaidNote] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [paidOpen, setPaidOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await getAllRedeemRequests();
      setData(rows);
    } catch (e) {
      console.error(e);
      setAlert({ type: 'error', message: 'Failed to load redeem requests.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (statusFilter === 'all') {
      setFiltered(data);
    } else {
      setFiltered(data.filter((r) => r.status === statusFilter));
    }
  }, [data, statusFilter]);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, row: RedeemRequest) => {
    setAnchorEl(event.currentTarget);
    setSelected(row);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const runApprove = async () => {
    if (!selected) return;
    setBusy(true);
    const result = await updateRedeemStatus(selected.docId, 'approved');
    setBusy(false);
    handleMenuClose();
    if (result.success) {
      setAlert({ type: 'success', message: 'Claim approved.' });
      load();
    } else {
      setAlert({ type: 'error', message: result.error || 'Approve failed.' });
    }
  };

  const confirmPaid = async () => {
    if (!selected) return;
    setBusy(true);
    const result = await updateRedeemStatus(
      selected.docId,
      'paid',
      paidNote.trim() || selected.note || 'Paid'
    );
    setBusy(false);
    setPaidOpen(false);
    setPaidNote('');
    handleMenuClose();
    if (result.success) {
      setAlert({ type: 'success', message: 'Marked as paid.' });
      load();
    } else {
      setAlert({ type: 'error', message: result.error || 'Update failed.' });
    }
  };

  const confirmReject = async () => {
    if (!selected) return;
    if (!rejectReason.trim()) {
      setAlert({ type: 'error', message: 'Rejection reason required.' });
      return;
    }
    setBusy(true);
    const result = await rejectRedeemWithRefund(selected, rejectReason.trim());
    setBusy(false);
    setRejectOpen(false);
    setRejectReason('');
    handleMenuClose();
    if (result.success) {
      setAlert({ type: 'success', message: 'Rejected and points refunded.' });
      load();
    } else {
      setAlert({ type: 'error', message: result.error || 'Reject failed.' });
    }
  };

  const columns = useMemo<ColumnDef<RedeemRequest, any>[]>(
    () => [
      columnHelper.accessor('uid', {
        header: 'User UID',
        cell: (info) => (
          <Tooltip title={info.getValue()}>
            <Typography noWrap sx={{ maxWidth: 120, fontSize: 13 }}>
              {info.getValue()}
            </Typography>
          </Tooltip>
        ),
      }),
      columnHelper.accessor('points', {
        header: 'Points',
        cell: (info) => (
          <Typography fontWeight={600}>{info.getValue().toLocaleString()}</Typography>
        ),
      }),
      columnHelper.accessor('pkrAmount', {
        header: 'PKR',
        cell: (info) => {
          const v = info.getValue();
          return `Rs. ${Number(v).toFixed(v % 1 === 0 ? 0 : 2)}`;
        },
      }),
      columnHelper.accessor('method', { header: 'Method' }),
      columnHelper.accessor('accountName', {
        header: 'Account',
        cell: (info) => (
          <Box>
            <Typography fontSize={13}>{info.getValue() || '—'}</Typography>
            <Typography fontSize={12} color="text.secondary">
              {info.row.original.accountNumber || ''}
            </Typography>
          </Box>
        ),
      }),
      columnHelper.accessor('note', {
        header: 'Note',
        cell: (info) => (
          <Typography noWrap sx={{ maxWidth: 160, fontSize: 13 }}>
            {info.getValue() || '—'}
          </Typography>
        ),
      }),
      columnHelper.accessor('cnicVerified', {
        header: 'CNIC',
        cell: (info) => (info.getValue() ? 'Yes' : 'No'),
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (info) => {
          const s = info.getValue();
          const c = statusColor(s);
          return (
            <Chip
              label={s}
              size="small"
              variant="outlined"
              sx={{ borderColor: c.border, color: c.color, fontWeight: 600, textTransform: 'capitalize' }}
            />
          );
        },
      }),
      columnHelper.accessor('createdAt', {
        header: 'Created',
        cell: (info) => {
          const d = info.getValue();
          return d ? d.toLocaleString() : '—';
        },
      }),
      columnHelper.display({
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <IconButton size="small" onClick={(e) => handleMenuOpen(e, row.original)}>
            <MoreVertIcon />
          </IconButton>
        ),
      }),
    ],
    []
  );

  const table = useReactTable({
    data: filtered,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Box component={isSmallScreen ? 'div' : Paper} sx={{ p: isSmallScreen ? 1 : 3, width: '100%' }}>
      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Stack
        direction={isSmallScreen ? 'column' : 'row'}
        justifyContent="space-between"
        alignItems={isSmallScreen ? 'stretch' : 'center'}
        spacing={2}
        mb={2}
      >
        <Typography variant="h5" fontWeight={700} color={COLORS.deepOrange}>
          Redeem Claims
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="approved">Approved</MenuItem>
              <MenuItem value="paid">Paid</MenuItem>
              <MenuItem value="rejected">Rejected</MenuItem>
            </Select>
          </FormControl>
          <IconButton onClick={load} disabled={loading}>
            <RefreshIcon />
          </IconButton>
        </Stack>
      </Stack>

      <Typography variant="body2" color="text.secondary" mb={2}>
        Mobile payouts from <code>redeemRequests</code>. Reject refunds points via ledger.
        Rate: 250 pts = Rs. 1 · Min: 5,000 pts.
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" minHeight={240} alignItems="center">
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer sx={{ maxHeight: '70vh' }}>
          <MUITable stickyHeader size={isSmallScreen ? 'small' : 'medium'}>
            <TableHead>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((h) => (
                    <TableCell key={h.id} sx={{ fontWeight: 700 }}>
                      {flexRender(h.column.columnDef.header, h.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} align="center">
                    No redeem requests found.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} hover>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </MUITable>
        </TableContainer>
      )}

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem
          disabled={!selected || selected.status !== 'pending' || busy}
          onClick={runApprove}
        >
          Approve
        </MenuItem>
        <MenuItem
          disabled={!selected || selected.status !== 'approved' || busy}
          onClick={() => {
            setPaidNote(selected?.note || '');
            setPaidOpen(true);
          }}
        >
          Mark paid…
        </MenuItem>
        <MenuItem
          disabled={
            !selected ||
            selected.status === 'rejected' ||
            selected.status === 'paid' ||
            busy
          }
          onClick={() => {
            setRejectReason('');
            setRejectOpen(true);
          }}
        >
          <Typography color="error">Reject + refund…</Typography>
        </MenuItem>
      </Menu>

      <Dialog open={paidOpen} onClose={() => setPaidOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Mark paid</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Payment reference / note"
            fullWidth
            value={paidNote}
            onChange={(e) => setPaidNote(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaidOpen(false)}>Cancel</Button>
          <Button variant="contained" disabled={busy} onClick={confirmPaid}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={rejectOpen} onClose={() => setRejectOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Reject & refund points</DialogTitle>
        <DialogContent>
          <Typography variant="body2" mb={1}>
            Refunds {selected?.points?.toLocaleString() ?? 0} pts to the user and writes a
            pointsTransactions adjust entry.
          </Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Rejection reason"
            fullWidth
            required
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" disabled={busy} onClick={confirmReject}>
            Reject
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RedeemClaims;
