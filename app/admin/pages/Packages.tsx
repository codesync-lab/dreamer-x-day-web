'use client';

import React, { useCallback, useEffect, useState } from 'react';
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
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import COLORS from '@/app/helpers/constants';
import {
  isLegacyPackageName,
  storeSafePackageName,
} from '@/app/helpers/packageDisplay';
import {
  getAllPackages,
  REFRESH_SCHEDULES,
  updatePackage,
  type PackagePatch,
  type RewardPackage,
} from '@/app/firebase/packages';

const emptyPatch = (row: RewardPackage): PackagePatch => ({
  name: storeSafePackageName(row.name) || row.name,
  description: row.description,
  hasAds: row.hasAds,
  hasSubscription: row.hasSubscription,
  totalAds: row.totalAds,
  pointsPerAd: row.pointsPerAd,
  subscriptionPoints: row.subscriptionPoints,
  amount: row.amount,
  isEnabled: row.isEnabled,
  refreshSchedule: row.refreshSchedule || 'none',
});

const PackagesAdmin: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  const [rows, setRows] = useState<RewardPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [editing, setEditing] = useState<RewardPackage | null>(null);
  const [form, setForm] = useState<PackagePatch | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await getAllPackages());
    } catch (error) {
      console.error(error);
      setAlert({ type: 'error', message: 'Failed to load packages.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openEdit = (row: RewardPackage) => {
    setEditing(row);
    setForm(emptyPatch(row));
  };

  const save = async () => {
    if (!editing || !form) return;
    setBusy(true);
    const result = await updatePackage(editing.docId, form);
    setBusy(false);
    if (result.success) {
      setAlert({ type: 'success', message: 'Package saved.' });
      setEditing(null);
      setForm(null);
      load();
    } else {
      setAlert({ type: 'error', message: result.error || 'Save failed.' });
    }
  };

  const scheduleOptions = form
    ? Array.from(new Set([...REFRESH_SCHEDULES, form.refreshSchedule].filter(Boolean)))
    : [...REFRESH_SCHEDULES];

  return (
    <Box component={isSmallScreen ? 'div' : Paper} sx={{ p: isSmallScreen ? 1 : 3, width: '100%' }}>
      {alert && (
        <Alert severity={alert.type} onClose={() => setAlert(null)} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5" fontWeight={700} color={COLORS.deepOrange}>
          Packages
        </Typography>
        <IconButton onClick={load} disabled={loading}>
          <RefreshIcon />
        </IconButton>
      </Stack>

      <Typography variant="body2" color="text.secondary" mb={2}>
        Mobile task config from <code>packages</code>. Legacy names such as LOTTERY save as store-safe labels.
      </Typography>

      {loading ? (
        <Box display="flex" justifyContent="center" minHeight={240} alignItems="center">
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer sx={{ maxHeight: '70vh' }}>
          <Table stickyHeader size={isSmallScreen ? 'small' : 'medium'}>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Enabled</TableCell>
                <TableCell>Ads</TableCell>
                <TableCell>Pts / ad</TableCell>
                <TableCell>Refresh</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Sub pts</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center">
                    No packages in Firestore.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row) => (
                  <TableRow key={row.docId} hover>
                    <TableCell>{row.id || row.docId}</TableCell>
                    <TableCell>
                      <Typography fontWeight={600}>{storeSafePackageName(row.name)}</Typography>
                      {isLegacyPackageName(row.name) && (
                        <Typography variant="caption" color="warning.main">
                          Stored as {row.name}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={row.isEnabled ? 'On' : 'Off'}
                        color={row.isEnabled ? 'success' : 'default'}
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{row.totalAds}</TableCell>
                    <TableCell>{row.pointsPerAd}</TableCell>
                    <TableCell>{row.refreshSchedule || '—'}</TableCell>
                    <TableCell>{row.amount}</TableCell>
                    <TableCell>{row.subscriptionPoints}</TableCell>
                    <TableCell>
                      <Button size="small" onClick={() => openEdit(row)}>
                        Edit
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Dialog
        open={Boolean(editing && form)}
        onClose={() => {
          if (!busy) {
            setEditing(null);
            setForm(null);
          }
        }}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Edit package {editing?.id || editing?.docId}</DialogTitle>
        <DialogContent>
          {form && (
            <Stack spacing={1.5} mt={1}>
              <TextField
                label="Name"
                fullWidth
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                helperText={
                  isLegacyPackageName(form.name)
                    ? `Saves as ${storeSafePackageName(form.name)}`
                    : 'Store-safe task name'
                }
              />
              <TextField
                label="Description"
                fullWidth
                multiline
                minRows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <Stack direction="row" spacing={2}>
                <TextField
                  label="Total ads"
                  type="number"
                  fullWidth
                  value={form.totalAds}
                  onChange={(e) => setForm({ ...form, totalAds: Number(e.target.value) })}
                />
                <TextField
                  label="Points per ad"
                  type="number"
                  fullWidth
                  value={form.pointsPerAd}
                  onChange={(e) => setForm({ ...form, pointsPerAd: Number(e.target.value) })}
                />
              </Stack>
              <FormControl fullWidth>
                <InputLabel>Refresh schedule</InputLabel>
                <Select
                  label="Refresh schedule"
                  value={form.refreshSchedule}
                  onChange={(e) => setForm({ ...form, refreshSchedule: e.target.value })}
                >
                  {scheduleOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Stack direction="row" spacing={2}>
                <TextField
                  label="Amount (PKR)"
                  type="number"
                  fullWidth
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                />
                <TextField
                  label="Subscription points"
                  type="number"
                  fullWidth
                  value={form.subscriptionPoints}
                  onChange={(e) =>
                    setForm({ ...form, subscriptionPoints: Number(e.target.value) })
                  }
                />
              </Stack>
              <FormControlLabel
                control={
                  <Switch
                    checked={form.isEnabled}
                    onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
                  />
                }
                label="Enabled"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={form.hasAds}
                    onChange={(e) => setForm({ ...form, hasAds: e.target.checked })}
                  />
                }
                label="Has ads"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={form.hasSubscription}
                    onChange={(e) => setForm({ ...form, hasSubscription: e.target.checked })}
                  />
                }
                label="Has subscription"
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setEditing(null);
              setForm(null);
            }}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button variant="contained" onClick={save} disabled={busy}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default PackagesAdmin;
