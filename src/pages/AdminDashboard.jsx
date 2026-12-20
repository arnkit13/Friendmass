import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  Users,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  Download,
  LogOut,
  Loader2,
  AlertCircle,
  Inbox,
  TreePine,
  Gift,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import '../styles/admin.css';

function escapeCsvCell(value) {
  const stringVal = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(stringVal)
    ? `'${stringVal}`
    : stringVal;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export default function AdminDashboard({ groupType = 'friends' }) {
  const navigate = useNavigate();
  const isFamily = groupType === 'family';
  const loginPath = isFamily ? '/family/admin/login' : '/admin/login';
  const { session } = useOutletContext() || {};
  const [rsvps, setRsvps] = useState([]);
  const [drawsByRsvpId, setDrawsByRsvpId] = useState({});
  const [spinningId, setSpinningId] = useState(null);
  const [spinError, setSpinError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const fetchRsvps = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    setError('');

    try {
      let { data, error: fetchError } = await supabase
        .from('rsvps')
        .select('id, guest_name, status, decline_reason, created_at')
        .eq('group_type', groupType)
        .order('created_at', { ascending: false });

      if (
        fetchError &&
        fetchError.message?.toLowerCase().includes('decline_reason')
      ) {
        const fallback = await supabase
          .from('rsvps')
          .select('id, guest_name, status, created_at')
          .eq('group_type', groupType)
          .order('created_at', { ascending: false });
        data = fallback.data;
        fetchError = fallback.error;
      }

      if (fetchError) {
        throw fetchError;
      }

      setRsvps(data || []);

      const { data: drawsData, error: drawsError } = await supabase
        .from('wheel_draws')
        .select('spinner_rsvp_id, picked_name')
        .eq('group_type', groupType);

      if (!drawsError && Array.isArray(drawsData)) {
        const map = {};
        for (const draw of drawsData) {
          map[draw.spinner_rsvp_id] = draw.picked_name;
        }
        setDrawsByRsvpId(map);
      }
    } catch (err) {
      setError(
        err?.message || 'Failed to load RSVP responses from the database.'
      );
    } finally {
      setLoading(false);
    }
  }, [groupType]);

  useEffect(() => {
    fetchRsvps();
  }, [fetchRsvps]);

  const stats = useMemo(() => {
    const total = rsvps.length;
    const accepted = rsvps.filter((item) => item.status === 'accepted').length;
    const declined = rsvps.filter((item) => item.status === 'declined').length;
    return { total, accepted, declined };
  }, [rsvps]);

  const filteredRsvps = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = rsvps.filter((item) => {
      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter;
      const matchesSearch =
        !normalizedQuery ||
        item.guest_name.toLowerCase().includes(normalizedQuery);
      return matchesStatus && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.created_at).getTime();
      const timeB = new Date(b.created_at).getTime();
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
    });
  }, [rsvps, searchQuery, statusFilter, sortOrder]);

  const handleAdminSpin = async (item) => {
    if (!supabase || spinningId) return;
    setSpinningId(item.id);
    setSpinError('');

    try {
      const { data, error: rpcError } = await supabase.rpc(
        'spin_wheel_for_guest',
        { p_spinner_name: item.guest_name, p_group_type: groupType }
      );
      if (rpcError) throw rpcError;

      const result = Array.isArray(data) ? data[0] : data;
      if (!result?.picked_name) {
        setSpinError(
          `No available accepted guests left to draw for ${item.guest_name}.`
        );
      } else {
        setDrawsByRsvpId((prev) => ({
          ...prev,
          [item.id]: result.picked_name,
        }));
      }
    } catch (err) {
      setSpinError(err?.message || 'Unable to spin wheel right now.');
    } finally {
      setSpinningId(null);
    }
  };

  const handleExportCsv = () => {
    if (filteredRsvps.length === 0) return;

    const headers = [
      'Guest Name',
      'Status',
      'Gift Exchange (Drew)',
      'Decline Reason',
      'Submitted At',
    ];
    const rows = filteredRsvps.map((item) => [
      escapeCsvCell(item.guest_name),
      escapeCsvCell(item.status),
      escapeCsvCell(drawsByRsvpId[item.id] || ''),
      escapeCsvCell(item.decline_reason || ''),
      escapeCsvCell(formatDateTime(item.created_at)),
    ]);

    const csvContent = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);

    link.setAttribute('href', url);
    link.setAttribute('download', `friendsmass-rsvps-${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLogout = async () => {
    if (!supabase || isLoggingOut) return;
    setIsLoggingOut(true);
    await supabase.auth.signOut();
    navigate(loginPath, { replace: true });
  };

  return (
    <div className="admin-page">
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <div className="admin-topbar-brand">
            <div className="admin-logo-mark" aria-hidden="true">
              <TreePine size={22} />
            </div>
            <div>
              <h1 className="admin-topbar-title">
                {isFamily ? 'FAMILYMASS' : 'FRIENDSMASS'}
              </h1>
              <p className="admin-topbar-sub">
                {isFamily
                  ? 'Private Family Gift Exchange Admin'
                  : 'Private RSVP Admin Dashboard'}
              </p>
            </div>
          </div>

          <div className="admin-topbar-actions">
            {session?.user?.email && (
              <span className="admin-user-chip">{session.user.email}</span>
            )}
            <button
              type="button"
              className="admin-logout-btn"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>{isLoggingOut ? 'Signing Out...' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="admin-main">
        {/* Summary Statistics */}
        <section className="stats-grid" aria-label="RSVP Summary Statistics">
          <div className="stat-card">
            <div>
              <p className="stat-card-label">Total Responses</p>
              <p className="stat-card-value">{stats.total}</p>
            </div>
            <div className="stat-card-icon stat-card-icon--gold" aria-hidden="true">
              <Users size={24} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <p className="stat-card-label">Total Accepted</p>
              <p className="stat-card-value">{stats.accepted}</p>
            </div>
            <div className="stat-card-icon stat-card-icon--green" aria-hidden="true">
              <CheckCircle2 size={24} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <p className="stat-card-label">Total Declined</p>
              <p className="stat-card-value stat-card-value--red">
                {stats.declined}
              </p>
            </div>
            <div className="stat-card-icon stat-card-icon--red" aria-hidden="true">
              <XCircle size={24} />
            </div>
          </div>
        </section>

        {/* Guest Responses Panel */}
        <section className="dashboard-panel" aria-label="Guest RSVP Responses">
          <div className="dashboard-toolbar">
            <div className="toolbar-filters">
              <div className="search-box">
                <Search
                  size={16}
                  className="search-box-icon"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="search-input"
                  placeholder="Search guests by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Search guests by name"
                />
              </div>

              <select
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by RSVP status"
              >
                <option value="all">All Statuses</option>
                <option value="accepted">Accepted Only</option>
                <option value="declined">Declined Only</option>
              </select>

              <select
                className="filter-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                aria-label="Sort RSVP responses"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            <div className="toolbar-actions">
              <button
                type="button"
                className="toolbar-btn"
                onClick={fetchRsvps}
                disabled={loading}
              >
                <RefreshCw
                  size={15}
                  className={loading ? 'icon-spin' : ''}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                className="toolbar-btn toolbar-btn--primary"
                onClick={handleExportCsv}
                disabled={loading || filteredRsvps.length === 0}
              >
                <Download size={15} aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {spinError && (
            <div className="admin-alert admin-alert--error" style={{ margin: '1rem 1.5rem 0' }} role="alert">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
              <span>{spinError}</span>
            </div>
          )}

          {loading ? (
            <div className="dashboard-state-box" role="status" aria-live="polite">
              <Loader2 size={28} className="icon-spin" aria-hidden="true" />
              <p className="dashboard-state-title">Loading RSVP responses...</p>
            </div>
          ) : error ? (
            <div className="dashboard-state-box" role="alert">
              <AlertCircle size={32} color="#C62835" aria-hidden="true" />
              <p className="dashboard-state-title">Could not load responses</p>
              <p>{error}</p>
              <button
                type="button"
                className="toolbar-btn"
                onClick={fetchRsvps}
              >
                Try Again
              </button>
            </div>
          ) : filteredRsvps.length === 0 ? (
            <div className="dashboard-state-box">
              <Inbox size={32} aria-hidden="true" />
              <p className="dashboard-state-title">
                {rsvps.length === 0
                  ? 'No RSVP responses yet'
                  : 'No matching guests found'}
              </p>
              <p>
                {rsvps.length === 0
                  ? 'Guest responses will appear here as soon as friends submit their RSVP.'
                  : 'Try adjusting your search query or status filter.'}
              </p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="rsvp-table">
                <thead>
                  <tr>
                    <th scope="col">Guest Name</th>
                    <th scope="col">RSVP Status</th>
                    <th scope="col">Gift Exchange (Drew)</th>
                    <th scope="col">Comment / Reason</th>
                    <th scope="col">Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRsvps.map((item) => {
                    const drawnName = drawsByRsvpId[item.id];
                    return (
                      <tr key={item.id}>
                        <td className="guest-name-cell">{item.guest_name}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              item.status === 'accepted'
                                ? 'status-badge--accepted'
                                : 'status-badge--declined'
                            }`}
                          >
                            {item.status === 'accepted' ? (
                              <CheckCircle2 size={14} aria-hidden="true" />
                            ) : (
                              <XCircle size={14} aria-hidden="true" />
                            )}
                            {item.status}
                          </span>
                        </td>
                        <td>
                          {item.status !== 'accepted' ? (
                            '—'
                          ) : drawnName ? (
                            <span className="wheel-admin-badge">
                              <Gift size={14} aria-hidden="true" />
                              {drawnName}
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="wheel-admin-spin-btn"
                              onClick={() => handleAdminSpin(item)}
                              disabled={spinningId === item.id}
                            >
                              {spinningId === item.id ? (
                                <>
                                  <Loader2 size={13} className="icon-spin" aria-hidden="true" />
                                  <span>Spinning...</span>
                                </>
                              ) : (
                                <>
                                  <Gift size={13} aria-hidden="true" />
                                  <span>Spin Wheel</span>
                                </>
                              )}
                            </button>
                          )}
                        </td>
                        <td className="reason-cell">
                          {item.status === 'declined' && item.decline_reason
                            ? item.decline_reason
                            : '—'}
                        </td>
                        <td className="date-cell">
                          {formatDateTime(item.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
