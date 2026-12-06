import React, { useState, useMemo } from 'react';
import {
  Shield,
  ShieldCheck,
  KeyRound,
  Activity,
  Search,
  RefreshCw,
  Download,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Database,
  LogOut,
  Clock,
} from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { supabaseDataService } from '../../services/supabaseDataService';
import { AuditLog } from '../../types';

export const AdminSecurityPage: React.FC = () => {
  const { auditLogs } = useData();
  const { user } = useAuth();

  // Optional live-refreshed logs from Supabase
  const [liveLogs, setLiveLogs] = useState<AuditLog[] | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<'all' | 'create' | 'update' | 'delete' | 'system'>('all');

  // Change password state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const displayedLogs = liveLogs ?? auditLogs;

  const filteredLogs = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return displayedLogs.filter((log) => {
      const actionLower = log.action.toLowerCase();
      if (actionFilter === 'create' && !/(create|add|publish)/i.test(actionLower)) return false;
      if (actionFilter === 'update' && !/(update|modif|mark|status|password)/i.test(actionLower)) return false;
      if (actionFilter === 'delete' && !/(delet|remov)/i.test(actionLower)) return false;
      if (actionFilter === 'system' && !/(system|init|reset)/i.test(actionLower)) return false;

      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q)
      );
    });
  }, [displayedLogs, searchQuery, actionFilter]);

  const emitToast = (type: 'success' | 'error', title: string, message: string) => {
    window.dispatchEvent(
      new CustomEvent('peshawer_admin_toast', {
        detail: { type, title, message },
      })
    );
  };

  const handleRefreshLogs = async () => {
    if (!isSupabaseConfigured || !supabase) {
      emitToast('error', 'Supabase Offline', 'Showing locally cached audit logs.');
      return;
    }
    setRefreshing(true);
    try {
      const adminData = await supabaseDataService.fetchAdminData();
      if (adminData?.auditLogs) {
        setLiveLogs(adminData.auditLogs);
        emitToast('success', 'Audit Logs Synced', `Loaded ${adminData.auditLogs.length} verified records from Supabase.`);
      }
    } catch {
      emitToast('error', 'Sync Failed', 'Could not refresh audit logs from Supabase.');
    } finally {
      setRefreshing(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordFeedback(null);

    if (newPassword.length < 6) {
      setPasswordFeedback({ type: 'error', text: 'New password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setPasswordFeedback({ type: 'error', text: 'Supabase is not configured.' });
      return;
    }

    setUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordFeedback({ type: 'error', text: error.message });
        emitToast('error', 'Password Update Failed', error.message);
      } else {
        const logEntry: AuditLog = {
          id: 'log-' + Date.now(),
          timestamp: new Date().toISOString(),
          action: 'Updated Admin Password',
          actor: user?.email || 'Admin',
          details: 'Administrator password updated via Security & Audit Logs panel.',
        };
        await supabaseDataService.insert('audit_logs', logEntry);
        setLiveLogs((prev) => [logEntry, ...(prev ?? auditLogs)]);
        setNewPassword('');
        setConfirmPassword('');
        setPasswordFeedback({ type: 'success', text: 'Admin password updated successfully!' });
        emitToast('success', 'Password Updated!', 'Your new administrator password is now active.');
      }
    } catch {
      setPasswordFeedback({ type: 'error', text: 'Unexpected error updating password.' });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleSignOutOthers = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    const { error } = await supabase.auth.signOut({ scope: 'others' });
    if (error) {
      emitToast('error', 'Action Failed', error.message);
    } else {
      emitToast('success', 'Other Sessions Revoked', 'All other active admin sessions have been signed out.');
    }
  };

  const handleExportCsv = () => {
    const header = ['ID', 'Timestamp', 'Action', 'Actor', 'Details'];
    const rows = filteredLogs.map((l) => [
      l.id,
      l.timestamp,
      `"${(l.action || '').replace(/"/g, '""')}"`,
      `"${(l.actor || '').replace(/"/g, '""')}"`,
      `"${(l.details || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `peshawars-audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    emitToast('success', 'Audit Log Exported', `Downloaded ${filteredLogs.length} log entries as CSV.`);
  };

  const getActionBadgeClass = (action: string) => {
    const lower = action.toLowerCase();
    if (/(delet|remov)/.test(lower)) return 'bg-red-50 text-red-700 border-red-200';
    if (/(create|add|publish)/.test(lower)) return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (/(password|security)/.test(lower)) return 'bg-amber-50 text-amber-800 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-premium flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-xl sm:text-2xl font-black text-[#022C22] uppercase tracking-tight flex items-center gap-2.5">
            <Shield className="w-6 h-6 text-[#D6A84F]" />
            <span>Security &amp; Audit Logs</span>
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Monitor administrator activity, manage password security, and verify Supabase RLS protection.
          </p>
        </div>

        <button
          onClick={handleSignOutOthers}
          className="px-4 py-2.5 rounded-xl bg-[#022C22] hover:bg-[#064E3B] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 self-start sm:self-auto transition-colors"
        >
          <LogOut className="w-3.5 h-3.5 text-[#D6A84F]" />
          <span>Sign Out Other Devices</span>
        </button>
      </div>

      {/* Security Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-premium flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] text-[#047857] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Active Admin Session
            </div>
            <div className="text-sm font-black text-[#022C22] truncate mt-0.5">
              {user?.email || 'info@peshawars.com'}
            </div>
            <div className="text-[11px] text-[#047857] font-semibold mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Authenticated Super Admin</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-premium flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-[#F8F6EA] text-[#B88628] flex items-center justify-center shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Database &amp; RLS Protection
            </div>
            <div className="text-sm font-black text-[#022C22] mt-0.5">
              {isSupabaseConfigured ? 'Supabase PostgreSQL' : 'Local Storage Mode'}
            </div>
            <div className="text-[11px] text-[#047857] font-semibold mt-1 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              <span>Row-Level Security Active</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-premium flex items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-[#022C22] text-[#FFC83D] flex items-center justify-center shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Recorded Audit Events
            </div>
            <div className="text-2xl font-black text-[#022C22] mt-0.5">
              {displayedLogs.length}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              All admin mutations tracked
            </div>
          </div>
        </div>
      </div>

      {/* Change Admin Password */}
      <form
        onSubmit={handlePasswordChange}
        className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-premium space-y-5"
      >
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <KeyRound className="w-5 h-5 text-[#D6A84F]" />
          <div>
            <h2 className="font-heading text-base font-bold text-[#022C22] uppercase tracking-wider">
              Update Administrator Password
            </h2>
            <p className="text-xs text-[#64748B]">
              Updates your Supabase Auth password immediately for {user?.email || 'info@peshawars.com'}.
            </p>
          </div>
        </div>

        {passwordFeedback && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
              passwordFeedback.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-red-50 text-red-700 border-red-200'
            }`}
          >
            {passwordFeedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{passwordFeedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#102A24] mb-1.5">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#064E3B]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#102A24] mb-1.5">
              Confirm New Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#064E3B]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={updatingPassword}
            className="px-6 py-2.5 bg-[#064E3B] hover:bg-[#022C22] disabled:opacity-60 text-white text-xs font-heading font-extrabold uppercase tracking-wider rounded-xl shadow transition-all flex items-center gap-2"
          >
            <KeyRound className="w-4 h-4 text-[#D6A84F]" />
            <span>{updatingPassword ? 'Updating...' : 'Update Password'}</span>
          </button>
        </div>
      </form>

      {/* Live Audit Logs Table */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-premium space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <h2 className="font-heading text-base font-bold text-[#022C22] uppercase tracking-wider">
              System &amp; Admin Audit Trail
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Showing {filteredLogs.length} of {displayedLogs.length} logged events.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search logs..."
                className="pl-8 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#064E3B] w-44 sm:w-52"
              />
            </div>

            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-semibold bg-white focus:outline-none focus:border-[#064E3B]"
            >
              <option value="all">All Actions</option>
              <option value="create">Created / Added</option>
              <option value="update">Updated / Security</option>
              <option value="delete">Deleted / Removed</option>
              <option value="system">System Events</option>
            </select>

            <button
              type="button"
              onClick={handleRefreshLogs}
              disabled={refreshing}
              className="px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-[#022C22] text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-xl bg-[#F8F6EA] hover:bg-[#EFEAD4] text-[#022C22] border border-[#D6A84F]/40 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#B88628]" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="text-center py-12 text-xs text-[#64748B]">
            No audit log entries match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                  <th className="py-3 pr-4">Timestamp</th>
                  <th className="py-3 pr-4">Action</th>
                  <th className="py-3 pr-4">Actor</th>
                  <th className="py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF9F5] transition-colors">
                    <td className="py-3 pr-4 whitespace-nowrap text-[#64748B] font-mono text-[11px]">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3 h-3 text-[#D6A84F]" />
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold border ${getActionBadgeClass(
                          log.action
                        )}`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap font-semibold text-[#022C22]">
                      {log.actor}
                    </td>
                    <td className="py-3 text-[#334155]">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
