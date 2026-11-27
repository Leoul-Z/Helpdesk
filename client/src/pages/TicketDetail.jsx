import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  Clock,
  Send,
  UserCheck,
  Play,
  CheckCircle2,
  ThumbsUp,
  RotateCcw,
  MessageSquare,
  GitCommitHorizontal,
  UserPlus,
  Check,
  Loader2,
} from 'lucide-react';
import Layout from '../components/Layout';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badge';
import {
  TICKET_WORKFLOW_STEPS,
  formatFullDate,
  formatRelativeTime,
} from '../utils/ticketHelpers';

export default function TicketDetail() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [technicians, setTechnicians] = useState([]);
  const [selectedTechnician, setSelectedTechnician] = useState('');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchTicketDetails = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const response = await axios.get(`/api/tickets/${id}`, config);
      setTicket(response.data.result);
      setActivities(response.data.activity || []);
    } catch (err) {
      console.error('Failed to fetch ticket details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicketDetails();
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
  }, [id, user.role]);

  const handlePostComment = async () => {
    if (!comment.trim()) return;
    setPostingComment(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.post(
        `/api/tickets/${id}/comments`,
        { comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComment('');
      await fetchTicketDetails();
    } catch (err) {
      console.error('Failed to post comment', err);
    } finally {
      setPostingComment(false);
    }
  };

  const updateStatus = async (status) => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.patch(
        `/api/tickets/${id}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchTicketDetails();
    } catch (err) {
      console.error('Failed to update status', err);
    } finally {
      setActionLoading(false);
    }
  };

  const confirmResolution = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.patch(
        `/api/tickets/${id}/confirm`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchTicketDetails();
    } catch (err) {
      console.error('Failed to confirm resolution', err);
    } finally {
      setActionLoading(false);
    }
  };

  const reopenTicket = async () => {
    setActionLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.patch(
        `/api/tickets/${id}/reopen`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchTicketDetails();
    } catch (err) {
      console.error('Failed to reopen ticket', err);
    } finally {
      setActionLoading(false);
    }
  };

  const assignTechnician = async () => {
    if (!selectedTechnician) return;
    setActionLoading(true);
    try {
      const token = localStorage.getItem('accessToken');
      await axios.patch(
        `/api/tickets/${id}/assign`,
        { TechnicalId: selectedTechnician },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchTicketDetails();
    } catch (err) {
      console.error('Failed to assign ticket', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="space-y-6 animate-pulse">
          <div className="h-6 w-32 bg-slate-200 rounded" />
          <div className="h-9 w-2/3 bg-slate-200 rounded" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 h-96 bg-white rounded-xl border border-slate-200" />
            <div className="lg:col-span-4 h-64 bg-white rounded-xl border border-slate-200" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!ticket) {
    return (
      <Layout>
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">Ticket not found</h2>
          <p className="text-sm text-slate-500 mt-1">
            This ticket may have been removed or you don&apos;t have permission to view it.
          </p>
          <Link
            to="/tickets"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 hover:text-sky-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Tickets
          </Link>
        </div>
      </Layout>
    );
  }

  const currentStepIdx = TICKET_WORKFLOW_STEPS.findIndex((s) => s.key === ticket.status);

  const hasActions =
    (user.role === 'MANAGER' && ticket.status === 'OPEN') ||
    (user.role === 'TECHNICAL' &&
      (ticket.status === 'ASSIGNED' || ticket.status === 'IN_PROGRESS')) ||
    (user.role === 'EMPLOYEE' && ticket.status === 'RESOLVED');

  return (
    <Layout>
      <div className="space-y-6">
        {/* Top Breadcrumb & Header */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Link
                to="/tickets"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 bg-white border border-slate-200 px-2.5 py-1.5 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Tickets
              </Link>
              <span className="font-mono text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-md">
                {ticket.ticketNumber || ticket.id}
              </span>
              <CategoryBadge category={ticket.category} />
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              <span>Created {formatRelativeTime(ticket.createdAt)}</span>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            {ticket.title}
          </h1>
        </div>

        {/* Visual Status Progress Stepper */}
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-card p-4 sm:px-6">
          <div className="flex items-center justify-between gap-2 overflow-x-auto">
            {TICKET_WORKFLOW_STEPS.map((step, idx) => {
              const completed = currentStepIdx > idx;
              const current = currentStepIdx === idx;
              return (
                <div key={step.key} className="flex items-center flex-1 min-w-fit">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors ${
                        completed
                          ? 'bg-emerald-500 text-white'
                          : current
                          ? 'bg-sky-600 text-white ring-4 ring-sky-100'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                      }`}
                    >
                      {completed ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                    </div>
                    <span
                      className={`text-xs font-medium whitespace-nowrap ${
                        current
                          ? 'text-slate-900 font-semibold'
                          : completed
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  {idx < TICKET_WORKFLOW_STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-3 min-w-[20px] rounded-full ${
                        completed ? 'bg-emerald-400' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Description + Timeline + Comment Box */}
          <div className="lg:col-span-8 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-card p-5 sm:p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Description
              </div>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>

            {/* Activity Timeline & Comment Composer */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-card p-5 sm:p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Activity Timeline</h2>
                <span className="text-xs text-slate-500">{activities.length} events</span>
              </div>

              {activities.length === 0 ? (
                <div className="text-sm text-slate-400 py-4 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                  No activity recorded yet.
                </div>
              ) : (
                <div className="relative pl-7 space-y-5 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                  {activities.map((activity) => {
                    const iconMap = {
                      COMMENT: {
                        icon: MessageSquare,
                        bg: 'bg-sky-50 text-sky-600 border-sky-200',
                      },
                      STATUS_CHANGE: {
                        icon: GitCommitHorizontal,
                        bg: 'bg-amber-50 text-amber-600 border-amber-200',
                      },
                      ASSIGNMENT: {
                        icon: UserPlus,
                        bg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
                      },
                    };
                    const cfg = iconMap[activity.type] || iconMap.STATUS_CHANGE;
                    const Icon = cfg.icon;

                    return (
                      <div key={activity.id} className="relative">
                        <div
                          className={`absolute -left-7 top-0.5 w-6 h-6 rounded-full border flex items-center justify-center bg-white ${cfg.bg}`}
                        >
                          <Icon className="w-3 h-3" />
                        </div>

                        <div className="bg-slate-50/80 border border-slate-200/70 rounded-lg p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-800">
                              {activity.type === 'COMMENT' && 'Comment added'}
                              {activity.type === 'STATUS_CHANGE' &&
                                `Status changed from ${activity.fromStatus} to ${activity.toStatus}`}
                              {activity.type === 'ASSIGNMENT' && 'Ticket assigned to technician'}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {formatFullDate(activity.createdAt)}
                            </span>
                          </div>
                          {activity.type === 'COMMENT' && activity.content && (
                            <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                              {activity.content}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Comment Box */}
              <div className="pt-5 border-t border-slate-100 space-y-3">
                <label className="block text-sm font-medium text-slate-700" htmlFor="comment-box">
                  Add a comment
                </label>
                <textarea
                  id="comment-box"
                  rows="3"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                      handlePostComment();
                    }
                  }}
                  placeholder="Write an update or reply... (Ctrl+Enter to post)"
                  className="w-full bg-slate-50 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 rounded-lg p-3 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none resize-y transition-all"
                />
                <div className="flex justify-end">
                  <button
                    onClick={handlePostComment}
                    disabled={postingComment || !comment.trim()}
                    className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg shadow-xs transition-colors"
                  >
                    {postingComment ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    Post Comment
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Actions & Metadata */}
          <div className="lg:col-span-4 space-y-6">
            {/* Workflow Actions */}
            {hasActions && (
              <div className="bg-white rounded-xl border border-slate-200/90 shadow-card p-5 space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Workflow Actions
                </h3>

                {user.role === 'MANAGER' && ticket.status === 'OPEN' && (
                  <div className="space-y-2.5">
                    <select
                      value={selectedTechnician}
                      onChange={(e) => setSelectedTechnician(e.target.value)}
                      className="w-full bg-slate-50 text-sm text-slate-900 rounded-lg px-3 py-2.5 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none cursor-pointer"
                    >
                      <option value="">Select Technician...</option>
                      {technicians.map((tech) => (
                        <option key={tech.id} value={tech.id}>
                          {tech.name || tech.email}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={assignTechnician}
                      disabled={!selectedTechnician || actionLoading}
                      className="w-full inline-flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-sm font-medium py-2.5 px-4 rounded-lg shadow-xs transition-colors"
                    >
                      {actionLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <UserCheck className="w-4 h-4" />
                      )}
                      Assign Technician
                    </button>
                  </div>
                )}

                {user.role === 'TECHNICAL' && ticket.status === 'ASSIGNED' && (
                  <button
                    onClick={() => updateStatus('IN_PROGRESS')}
                    disabled={actionLoading}
                    className="w-full inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-sm font-medium py-2.5 px-4 rounded-lg shadow-xs transition-colors"
                  >
                    <Play className="w-4 h-4" />
                    Start Progress
                  </button>
                )}

                {user.role === 'TECHNICAL' && ticket.status === 'IN_PROGRESS' && (
                  <button
                    onClick={() => updateStatus('RESOLVED')}
                    disabled={actionLoading}
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium py-2.5 px-4 rounded-lg shadow-xs transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Mark Resolved
                  </button>
                )}

                {user.role === 'EMPLOYEE' && ticket.status === 'RESOLVED' && (
                  <div className="space-y-2.5">
                    <button
                      onClick={confirmResolution}
                      disabled={actionLoading}
                      className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-medium py-2.5 px-4 rounded-lg shadow-xs transition-colors"
                    >
                      <ThumbsUp className="w-4 h-4" />
                      Confirm &amp; Close
                    </button>
                    <button
                      onClick={reopenTicket}
                      disabled={actionLoading}
                      className="w-full inline-flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 disabled:opacity-50 text-sm font-medium py-2.5 px-4 rounded-lg transition-colors"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reopen Issue
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Ticket Details Metadata */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-card p-5 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Ticket Details
              </h3>
              <div className="divide-y divide-slate-100 text-sm">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Status</span>
                  <StatusBadge status={ticket.status} />
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Priority</span>
                  <PriorityBadge priority={ticket.priority} />
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Category</span>
                  <CategoryBadge category={ticket.category} />
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Created</span>
                  <span className="text-xs font-medium text-slate-700">
                    {formatFullDate(ticket.createdAt)}
                  </span>
                </div>
                {ticket.updatedAt && (
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">Updated</span>
                    <span className="text-xs font-medium text-slate-700">
                      {formatFullDate(ticket.updatedAt)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
