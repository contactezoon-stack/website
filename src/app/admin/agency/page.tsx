import { redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth/session";
import {
  PlusCircle,
  Users,
  PlaneTakeoff,
  Clock,
  CheckCircle2,
  FileText,
  Globe,
} from "lucide-react";
import { AgencyOperationsTable } from "@/components/admin/agency/agency-operations-table";

export const metadata: Metadata = {
  title: "بوابة المكاتب الخارجية | Overseas Agency Portal | كفاءة",
  description:
    "Candidate upload, medical tracking, and flight departures management.",
};

export default async function AgencyDashboardPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-slate-900 to-[#0a2c3d] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold mb-3 border border-emerald-500/30">
              <PlaneTakeoff className="w-3.5 h-3.5" />
              <span>Overseas Agency Portal | بوابة الشركاء بالخارج</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              {session.agencyName || session.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
              Welcome to Kafaa Recruitment Office portal. Manage your candidate
              CVs, update medical results (Wafid), training certificates, and
              flight itineraries.
            </p>
          </div>

          <Link
            href="/admin/workers/new"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-900/30 transition-all flex-shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Upload New Candidate CV | رفع سيرة جديدة</span>
          </Link>
        </div>
      </div>

      {/* Agency Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 mb-1">
            Total Uploaded CVs | إجمالي السير
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">14</div>
          <p className="text-[11px] text-slate-400 mt-2">
            Active candidates under your agency
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 mb-1">
            Awaiting Admin Review | بانتظار التسعير
          </div>
          <div className="text-2xl font-black text-amber-600 font-mono">3</div>
          <p className="text-[11px] text-slate-400 mt-2">
            Pending pricing & approval by Kafaa Admin
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 mb-1">
            Medical Wafid In-Progress | فحص وافد
          </div>
          <div className="text-2xl font-black text-blue-600 font-mono">5</div>
          <p className="text-[11px] text-slate-400 mt-2">
            Medical and training updates
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-2xs">
          <div className="text-xs font-bold text-slate-500 mb-1">
            Confirmed Flights | تذاكر وسفر مؤكد
          </div>
          <div className="text-2xl font-black text-emerald-600 font-mono">
            2
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Departing this week to Saudi Arabia
          </p>
        </div>
      </div>

      {/* Security Scope Notice */}
      <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>
            <strong>Access Scope:</strong> You have permissions for candidate
            logistics management (Medical, Training, Visa Stamping, and Flights) and new CV
            uploading. Sponsor identity & financials are strictly private.
          </span>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          Security Policy v2.4
        </span>
      </div>

      {/* Interactive Operations Table */}
      <AgencyOperationsTable />
    </div>
  );
}
