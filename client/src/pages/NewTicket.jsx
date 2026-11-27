import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Send, AlertCircle, Loader2, Info, CheckCircle2 } from 'lucide-react';
import Layout from '../components/Layout';

const CATEGORIES = [
  { value: 'IT_SUPPORT', label: 'IT Support' },
  { value: 'FACILITIES', label: 'Facilities' },
  { value: 'HR', label: 'HR' },
  { value: 'OTHER', label: 'Other' },
];

const PRIORITIES = [
  { value: 'LOW', label: 'Low', hint: 'Minor inconvenience' },
  { value: 'MEDIUM', label: 'Medium', hint: 'Standard request' },
  { value: 'HIGH', label: 'High', hint: 'Impacts daily work' },
  { value: 'CRITICAL', label: 'Critical', hint: 'System / blocker' },
];

export default function NewTicket() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('IT_SUPPORT');
  const [priority, setPriority] = useState('MEDIUM');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('accessToken');
      const response = await axios.post(
        '/api/tickets',
        { title, description, priority, category },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate(`/tickets/${response.data.ticket.id}`);
    } catch (err) {
      console.error('Failed to create ticket', err);
      setError(err.response?.data?.message || 'Failed to submit ticket');
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Dashboard
          </Link>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Submit Support Ticket
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Provide clear details about your IT, facilities, or workplace request for rapid triage.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form Card */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200/90 shadow-card p-5 sm:p-7">
            <form className="space-y-5" onSubmit={handleSubmit}>
              {error && (
                <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  className="flex items-center justify-between text-sm font-medium text-slate-700"
                  htmlFor="ticket-title"
                >
                  <span>Ticket Title</span>
                  <span className="text-xs font-normal text-slate-400">Required</span>
                </label>
                <input
                  id="ticket-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Projector in Conference Room B not connecting"
                  className="w-full bg-slate-50 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 rounded-lg px-3.5 py-2.5 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    className="block text-sm font-medium text-slate-700"
                    htmlFor="ticket-category"
                  >
                    Category
                  </label>
                  <select
                    id="ticket-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 focus:bg-white text-sm text-slate-900 rounded-lg px-3.5 py-2.5 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    className="block text-sm font-medium text-slate-700"
                    htmlFor="ticket-priority"
                  >
                    Priority Level
                  </label>
                  <select
                    id="ticket-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-slate-50 focus:bg-white text-sm text-slate-900 rounded-lg px-3.5 py-2.5 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none cursor-pointer"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label} — {p.hint}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  className="block text-sm font-medium text-slate-700"
                  htmlFor="ticket-description"
                >
                  Description
                </label>
                <textarea
                  id="ticket-description"
                  rows="6"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue, location, error messages, or steps to reproduce..."
                  className="w-full bg-slate-50 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 rounded-lg p-3.5 border border-slate-200 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none resize-y transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-medium px-5 py-2.5 rounded-lg shadow-xs transition-colors"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Ticket</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Guidance Sidebar */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-card p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Info className="w-4 h-4 text-sky-600" />
                <span>Tips for faster resolution</span>
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Include exact room numbers, asset tags, or device names.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Paste any error codes or symptoms you observed.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                  <span>Reserve Critical priority for outages blocking multiple people.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
