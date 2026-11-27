import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import {
  Ticket,
  FolderOpen,
  CheckCircle2,
  Archive,
  Plus,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  Shield,
  Wrench,
  Clock,
  Loader2,
} from 'lucide-react';
import Layout from '../components/Layout';
import { StatusBadge, PriorityBadge, CategoryBadge, RoleBadge } from '../components/Badge';
import { formatRelativeTime, getInitials, PRIORITY_CONFIG } from '../utils/ticketHelpers';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentTickets, setRecentTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        const [statsRes, ticketsRes] = await Promise.all([
          axios.get('/api/tickets/stats', config),
          axios.get('/api/tickets?sort=createdAt&order=desc', config),
        ]);

        setStats(statsRes.data);
        const allTickets =
          ticketsRes.data.result ||
          ticketsRes.data.empResult ||
          ticketsRes.data.techResult ||
          [];
        setRecentTickets(allTickets.slice(0, 5));

        if (user.role === 'MANAGER') {
          const empRes = await axios.get('/api/auth/users', config);
          setUsers((empRes.data.users || []).filter((u) => u.role !== 'MANAGER'));
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user.role]);

  const updateRole = async (userId, newRole) => {
    setUpdatingUserId(userId);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.patch(
        `/api/auth/users/${userId}/role`,
        { role: newRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const empRes = await axios.get('/api/auth/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers((empRes.data.users || []).filter((u) => u.role !== 'MANAGER'));
    } catch (err) {
      console.error('Failed to update role', err);
    } finally {
      setUpdatingUserId(null);
    }
  };

  const totalTickets = stats?.tickets || 0;
  const priorityItems = [
    { key: 'CRITICAL', label: 'Critical', count: stats?.criticalPriority || 0 },
    { key: 'HIGH', label: 'High', count: stats?.highPriority || 0 },
    { key: 'MEDIUM', label: 'Medium', count: stats?.mediumPriority || 0 },
    { key: 'LOW', label: 'Low', count: stats?.lowPriority || 0 },
  ];

  const employees = users.filter((u) => u.role === 'EMPLOYEE');
  const technicals = users.filter((u) => u.role === 'TECHNICAL');

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <RoleBadge role={user.role} />
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                System Active
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              Welcome back, {user.name || 'User'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Here&apos;s what&apos;s happening across your support queues today.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user.role === 'EMPLOYEE' && (
              <Link
                to="/new-ticket"
                className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Ticket
              </Link>
            )}
            <Link
              to="/tickets"
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-sm font-medium px-4 py-2.5 rounded-lg shadow-xs transition-colors"
            >
              <span>All Tickets</span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        {user.role === 'MANAGER' ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Tickets"
                value={stats?.tickets ?? 0}
                icon={Ticket}
                accent="sky"
                loading={loading}
              />
              <StatCard
                title="Open / Active"
                value={stats?.openTickets ?? 0}
                icon={FolderOpen}
                accent="amber"
                loading={loading}
              />
              <StatCard
                title="Resolved"
                value={stats?.resolvedTickets ?? 0}
                icon={CheckCircle2}
                accent="emerald"
                loading={loading}
              />
              <StatCard
                title="Closed"
                value={stats?.closedTickets ?? 0}
                icon={Archive}
                accent="slate"
                loading={loading}
              />
            </div>

            {/* Priority Distribution & Team Management */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Priority Breakdown */}
              <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/90 shadow-card p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h2 className="text-base font-semibold text-slate-900">Priority Breakdown</h2>
                    <span className="text-xs font-mono text-slate-500">{totalTickets} total</span>
                  </div>
                  <p className="text-xs text-slate-500 mb-5">
                    Distribution of incoming requests by urgency level.
                  </p>

                  <div className="space-y-4">
                    {priorityItems.map((item) => {
                      const pct = totalTickets > 0 ? Math.round((item.count / totalTickets) * 100) : 0;
                      const cfg = PRIORITY_CONFIG[item.key];
                      return (
                        <div key={item.key} className="space-y-1.5">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${cfg.dotClass}`} />
                              <span className="font-medium text-slate-700">{item.label}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-slate-900 tabular-nums">
                                {item.count}
                              </span>
                              <span className="text-xs text-slate-400 w-9 text-right tabular-nums">
                                {pct}%
                              </span>
                            </div>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${cfg.barClass}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>Resolution rate</span>
                  <span className="font-semibold text-slate-900">
                    {totalTickets > 0
                      ? `${Math.round(
                          (((stats?.resolvedTickets || 0) + (stats?.closedTickets || 0)) /
                            totalTickets) *
                            100
                        )}%`
                      : '0%'}
                  </span>
                </div>
              </div>

              {/* Team & Role Management */}
              <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200/90 shadow-card p-5 sm:p-6">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-sky-600" />
                    <h2 className="text-base font-semibold text-slate-900">Team Role Management</h2>
                  </div>
                  <span className="text-xs text-slate-500">{users.length} members</span>
                </div>
                <p className="text-xs text-slate-500 mb-5">
                  Promote employees to technical specialists or adjust team permissions.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Employees -> Promote */}
                  <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-slate-400" />
                        Employees ({employees.length})
                      </span>
                    </div>
                    {employees.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">No standard employees</p>
                    ) : (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {employees.map((u) => (
                          <div
                            key={u.id}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-slate-200/80"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold flex items-center justify-center shrink-0">
                                {getInitials(u.name || u.email)}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-medium text-slate-900 truncate">
                                  {u.name}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">{u.email}</div>
                              </div>
                            </div>
                            <button
                              onClick={() => updateRole(u.id, 'TECHNICAL')}
                              disabled={updatingUserId === u.id}
                              className="shrink-0 inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md bg-sky-50 text-sky-700 hover:bg-sky-600 hover:text-white border border-sky-200 transition-colors disabled:opacity-50"
                            >
                              {updatingUserId === u.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <ArrowUpRight className="w-3 h-3" />
                              )}
                              Promote
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Technicals -> Demote */}
                  <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-indigo-500" />
                        Technicals ({technicals.length})
                      </span>
                    </div>
                    {technicals.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">No technical users</p>
                    ) : (
                      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {technicals.map((u) => (
                          <div
                            key={u.id}
                            className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-slate-200/80"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-semibold flex items-center justify-center shrink-0">
                                {getInitials(u.name || u.email)}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-medium text-slate-900 truncate">
                                  {u.name}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">{u.email}</div>
                              </div>
                            </div>
                            <button
                              onClick={() => updateRole(u.id, 'EMPLOYEE')}
                              disabled={updatingUserId === u.id}
                              className="shrink-0 inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 hover:bg-rose-600 hover:text-white border border-slate-200 transition-colors disabled:opacity-50"
                            >
                              {updatingUserId === u.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <ArrowDownRight className="w-3 h-3" />
                              )}
                              Demote
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              title="My Total Tickets"
              value={stats?.myTickets ?? 0}
              icon={Ticket}
              accent="sky"
              loading={loading}
            />
            <StatCard
              title={user.role === 'EMPLOYEE' ? 'Awaiting Action' : 'My Active Queue'}
              value={stats?.myOpenTickets ?? 0}
              icon={user.role === 'EMPLOYEE' ? Clock : FolderOpen}
              accent="amber"
              loading={loading}
            />
            <div className="bg-gradient-to-br from-sky-50 via-white to-indigo-50/50 border border-sky-200/80 rounded-xl p-5 text-slate-900 flex flex-col justify-between shadow-card">
              <div>
                <div className="text-xs font-semibold text-sky-700 uppercase tracking-wider">
                  Quick Action
                </div>
                <div className="text-base font-semibold text-slate-900 mt-1">
                  {user.role === 'EMPLOYEE'
                    ? 'Need IT or Facilities help?'
                    : 'Review your assigned queue'}
                </div>
              </div>
              <div className="mt-4">
                <Link
                  to={user.role === 'EMPLOYEE' ? '/new-ticket' : '/tickets'}
                  className="inline-flex items-center gap-1.5 text-xs font-medium bg-sky-600 hover:bg-sky-700 text-white px-3.5 py-2 rounded-lg shadow-xs transition-colors"
                >
                  {user.role === 'EMPLOYEE' ? 'Submit New Ticket' : 'Open Ticket Queue'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Recent Tickets Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-card overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-200/80 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Tickets</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest support requests across your accessible queues.
              </p>
            </div>
            <Link
              to="/tickets"
              className="text-xs font-medium text-sky-600 hover:text-sky-700 inline-flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-5">Ticket</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-5 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-3.5 px-5">
                        <div className="h-4 w-20 bg-slate-200 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-4 w-48 bg-slate-200 rounded mb-1.5" />
                        <div className="h-3 w-32 bg-slate-100 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-5 w-20 bg-slate-100 rounded" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-5 w-16 bg-slate-100 rounded-full" />
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="h-5 w-20 bg-slate-100 rounded-full" />
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="h-4 w-16 bg-slate-100 rounded ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : recentTickets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-12 text-center text-slate-500 text-sm">
                      No recent tickets found.
                    </td>
                  </tr>
                ) : (
                  recentTickets.map((ticket) => (
                    <tr
                      key={ticket.id}
                      onClick={() => navigate(`/tickets/${ticket.id}`)}
                      className="hover:bg-slate-50/90 cursor-pointer transition-colors group"
                    >
                      <td className="py-3.5 px-5 font-mono text-xs font-medium text-sky-600 whitespace-nowrap">
                        {ticket.ticketNumber || ticket.id}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-medium text-slate-900 group-hover:text-sky-600 transition-colors truncate">
                          {ticket.title}
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">
                          {ticket.description}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <CategoryBadge category={ticket.category} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="py-3.5 px-5 text-right text-xs text-slate-500 whitespace-nowrap">
                        {formatRelativeTime(ticket.createdAt)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon: Icon, accent, loading }) {
  const accentStyles = {
    sky: 'bg-sky-50 text-sky-600 border-sky-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    slate: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200/90 shadow-card hover:shadow-card-hover transition-shadow p-5 flex items-start justify-between">
      <div>
        <div className="text-xs font-medium text-slate-500">{title}</div>
        {loading ? (
          <div className="h-8 w-14 bg-slate-200 rounded animate-pulse mt-2" />
        ) : (
          <div className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight mt-1.5 tabular-nums">
            {value}
          </div>
        )}
      </div>
      <div
        className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
          accentStyles[accent] || accentStyles.sky
        }`}
      >
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}
