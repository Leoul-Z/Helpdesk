import { ShieldCheck, Zap, GitBranch } from 'lucide-react';
import Logo from './Logo';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:w-[46%] xl:w-[44%] bg-slate-950 text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        {/* Subtle radial glow */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-24 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <Logo dark size="lg" />
        </div>

        <div className="relative z-10 max-w-md my-auto py-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/20 text-sky-300 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            Internal IT &amp; Facilities Platform
          </div>
          <h2 className="text-3xl xl:text-4xl font-semibold tracking-tight text-white leading-tight mb-4">
            Resolve workplace issues faster, with zero guesswork.
          </h2>
          <p className="text-slate-400 text-base leading-relaxed mb-8">
            Streamlined ticket intake, intelligent technician dispatch, and transparent resolution tracking across every department.
          </p>

          <div className="space-y-4">
            <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="w-8 h-8 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-100">Rapid Triage &amp; Dispatch</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Priority-driven queues route critical incidents to technical specialists immediately.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <GitBranch className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-100">Full Lifecycle Visibility</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Track every status change, assignment, and comment in one unified activity timeline.
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3.5 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-medium text-slate-100">Role-Based Control</div>
                <div className="text-xs text-slate-400 mt-0.5">
                  Dedicated workflows for employees, technicians, and operations managers.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-500">
          © {new Date().getFullYear()} DeskFlow Operations. All rights reserved.
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8 flex justify-center">
            <Logo size="lg" />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 sm:p-8">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
              <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
