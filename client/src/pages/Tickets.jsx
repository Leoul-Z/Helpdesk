import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Search, Plus, RotateCcw, Inbox } from 'lucide-react';
import Layout from '../components/Layout';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badge';
import { formatRelativeTime } from '../utils/ticketHelpers';

const STATUS_TABS = [
  { value: '', label: 'All' },
  { value: 'OPEN', label: 'Open' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' },
];

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const initialSearch = searchParams.get('search') || '';

  const [search, setSearch] = useState(initialSearch);
  const [technicianFilter, setTechnicianFilter] = useState('');
  const [technicians, setTechnicians] = useState([]);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const q = new URLSearchParams(location.search).get('search');
    if (q !== null) {
      setSearch(q);
    }
  }, [location.search]);

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('accessToken');
        const params = new URLSearchParams();
        if (statusFilter) params.append('status', statusFilter);
        if (priorityFilter) params.append('priority', priorityFilter);
        if (categoryFilter) params.append('category', categoryFilter);
        if (search) params.append('search', search);
        if (technicianFilter) params.append('technicianId', technicianFilter);

        const response = await axios.get(`/api/tickets?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const results =
          response.data.result ||
          response.data.empResult ||
          response.data.techResult ||
          [];
        setTickets(results);
      } catch (err) {
        console.error('Failed to fetch tickets', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [statusFilter, priorityFilter, categoryFilter, search, technicianFilter]);

  useEffect(() => {
    if (user.role === 'MANAGER') {
      const fetchTechnicians = async () => {
        try {
          const token = localStorage.getItem('accessToken');
          const res = await axios.get('/api/auth/users?role=TECHNICAL', {
            headers: { Authorization: `Bearer ${token}` },
          });
          setTechnicians(res.data.users || []);
        } catch (err) {
          console.error('Failed to fetch technicians', err);
        }
      };
      fetchTechnicians();
    }
  }, [user.role]);

  const hasActiveFilters =
    Boolean(statusFilter || priorityFilter || categoryFilter || search || technicianFilter);

  const resetFilters = () => {
    setStatusFilter('');
    setPriorityFilter('');
    setCategoryFilter('');
    setSearch('');
    setTechnicianFilter('');
    if (location.search) {
      navigate('/tickets', { replace: true });
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">
              Helpdesk Operations / Ticket Queue
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
                Support Tickets
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-200/80 text-slate-700 tabular-nums">
                {tickets.length}
              </span>
            </div>
          </div>

          {user.role === 'EMPLOYEE' && (
            <Link
              to="/new-ticket"
              className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg shadow-xs transition-colors shrink-0 w-fit"
            >
              <Plus className="w-4 h-4" />
              New Ticket
            </Link>
          )}
        </div>

        {/* Status Tabs + Filter Controls */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-card p-4 space-y-4">
          {/* Quick Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value;
              return (
                <button
                  key={tab.label}
                  onClick={() => setStatusFilter(tab.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search & Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
            <div className="lg:col-span-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title or description..."
                className="w-full bg-slate-50 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 rounded-lg pl-9 pr-3 py-2 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none transition-all"
              />
            </div>

            <div className="lg:col-span-2">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full bg-slate-50 focus:bg-white text-sm text-slate-700 rounded-lg px-3 py-2 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none cursor-pointer"
              >
                <option value="">All Priorities</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full bg-slate-50 focus:bg-white text-sm text-slate-700 rounded-lg px-3 py-2 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none cursor-pointer"
              >
                <option value="">All Categories</option>
                <option value="IT_SUPPORT">IT Support</option>
                <option value="FACILITIES">Facilities</option>
                <option value="HR">HR</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {user.role === 'MANAGER' && (
              <div className="lg:col-span-2">
                <select
                  value={technicianFilter}
                  onChange={(e) => setTechnicianFilter(e.target.value)}
                  className="w-full bg-slate-50 focus:bg-white text-sm text-slate-700 rounded-lg px-3 py-2 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none cursor-pointer"
                >
                  <option value="">All Technicians</option>
                  {technicians.map((tech) => (
                    <option key={tech.id} value={tech.id}>
                      {tech.name || tech.email}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {hasActiveFilters && (
              <div className="lg:col-span-2 flex items-center">
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tickets Table */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-5">Ticket ID</th>
                  <th className="py-3.5 px-4 min-w-[260px]">Title &amp; Summary</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 px-5">
                        <div className="h-4 w-20 bg-slate-200 rounded" />
                      </td>
                      <td className="py-4 px-4">
                        <div className="h-4 w-56 bg-slate-200 rounded mb-1.5" />
                        <div className="h-3 w-40 bg-slate-100 rounded" />
                      </td>
                      <td className="py-4 px-4">
                        <div className="h-5 w-20 bg-slate-100 rounded" />
                      </td>
                      <td className="py-4 px-4">
                        <div className="h-5 w-16 bg-slate-100 rounded-full" />
                      </td>
                      <td className="py-4 px-4">
                        <div className="h-5 w-20 bg-slate-100 rounded-full" />
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="h-4 w-16 bg-slate-100 rounded ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : tickets.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-16 px-4 text-center">
                      <div className="flex flex-col items-center max-w-sm mx-auto">
                        <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                          <Inbox className="w-5 h-5" />
                        </div>
                        <div className="text-sm font-medium text-slate-900">No tickets found</div>
                        <p className="text-xs text-slate-500 mt-1">
                          {hasActiveFilters
                            ? 'Try adjusting or clearing your active filters.'
                            : 'There are no support tickets in this queue yet.'}
                        </p>
                        {hasActiveFilters && (
                          <button
                            onClick={resetFilters}
                            className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 hover:text-sky-700 bg-sky-50 px-3 py-1.5 rounded-lg"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Clear all filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => (
                    <tr
                      key={ticket.id}
                      onClick={() => navigate(`/tickets/${ticket.id}`)}
                      className="hover:bg-slate-50/90 cursor-pointer transition-colors group"
                    >
                      <td className="py-4 px-5 font-mono text-xs font-medium text-sky-600 whitespace-nowrap">
                        {ticket.ticketNumber || ticket.id}
                      </td>
                      <td className="py-4 px-4 max-w-md">
                        <div className="font-medium text-slate-900 group-hover:text-sky-600 transition-colors truncate">
                          {ticket.title}
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">
                          {ticket.description}
                        </div>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <CategoryBadge category={ticket.category} />
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <PriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <StatusBadge status={ticket.status} />
                      </td>
                      <td className="py-4 px-5 text-right text-xs text-slate-500 whitespace-nowrap">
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
