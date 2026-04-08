"use client";
import useSWR from "swr";
import { useState } from "react";
import { fetcher } from "@/lib/fetcher";
import { Lead } from "@/types";
import { ArrowUpRight, MessageSquare, CheckCircle2, Sparkles, Rocket, MessageCircle, Workflow, FileSpreadsheet, UploadCloud, Download } from "lucide-react";
import Link from "next/link";
import UploadSheet from "@/components/UploadSheet";

const statusLabels: Record<Lead["status"], string> = {
  novo: "Novos",
  em_atendimento: "Em atendimento",
  finalizado: "Finalizados",
};

export default function DashboardPage() {
  const { data: leads } = useSWR<Lead[]>("/leads", fetcher);
  const [showUpload, setShowUpload] = useState(false);

  const counts = leads?.reduce(
    (acc, lead) => {
      acc[lead.status] += 1;
      return acc;
    },
    { novo: 0, em_atendimento: 0, finalizado: 0 }
  ) ?? { novo: 0, em_atendimento: 0, finalizado: 0 };

  const recent = leads?.slice(0, 5) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-gray-900">Workspace Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-500">New Leads</div>
              <div className="text-3xl font-bold text-gray-900 mt-1">{counts.novo}</div>
              <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <ArrowUpRight size={14} /> +12.4%
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-primary">
              <MessageSquare size={18} />
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-3">Calculated from last 7 days</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-500">Active Conversations</div>
              <div className="text-3xl font-bold text-gray-900 mt-1">{counts.em_atendimento}</div>
              <div className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                <ArrowUpRight size={14} /> +8.1%
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <MessageSquare size={18} />
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-3">Avg. response time: 2.4 mins</div>
        </div>
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-500">Converted Leads</div>
              <div className="text-3xl font-bold text-gray-900 mt-1">{counts.finalizado}</div>
              <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
                <ArrowUpRight size={14} /> +24.5%
              </div>
            </div>
            <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <CheckCircle2 size={18} />
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-3">Conversion rate: 14.5%</div>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-sm text-gray-500">Ações rápidas</div>
            <div className="text-lg font-semibold text-gray-900">Agilize seu fluxo de marketing</div>
          </div>
          <Sparkles className="text-primary" size={20} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Link href="/leads" className="card p-3 hover:shadow-md transition flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <Rocket size={18} />
            </div>
            <div>
              <div className="font-semibold text-gray-800">Novo Lead</div>
              <div className="text-xs text-gray-500">Cadastrar e qualificar</div>
            </div>
          </Link>
          <Link href="/chat" className="card p-3 hover:shadow-md transition flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <MessageCircle size={18} />
            </div>
            <div>
              <div className="font-semibold text-gray-800">Abrir Chat</div>
              <div className="text-xs text-gray-500">Atender agora</div>
            </div>
          </Link>
          <Link href="/leads" className="card p-3 hover:shadow-md transition flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
              <Workflow size={18} />
            </div>
            <div>
              <div className="font-semibold text-gray-800">Automação</div>
              <div className="text-xs text-gray-500">Disparos e bots</div>
            </div>
          </Link>
          <Link href="/leads" className="card p-3 hover:shadow-md transition flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center">
              <ArrowUpRight size={18} />
            </div>
            <div>
              <div className="font-semibold text-gray-800">Relatórios</div>
              <div className="text-xs text-gray-500">Performance omnichannel</div>
            </div>
          </Link>
          <button className="card p-3 hover:shadow-md transition flex items-center gap-3" onClick={() => setShowUpload(true)}>
            <div className="h-10 w-10 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center">
              <FileSpreadsheet size={18} />
            </div>
            <div className="text-left">
              <div className="font-semibold text-gray-800">Anexar planilha</div>
              <div className="text-xs text-gray-500">Importar leads (CSV)</div>
            </div>
          </button>
          <button className="card p-3 hover:shadow-md transition flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
              <Download size={18} />
            </div>
            <div className="text-left">
              <div className="font-semibold text-gray-800">Exportar planilha</div>
              <div className="text-xs text-gray-500">CSV/XLSX com status e origem</div>
            </div>
          </button>
          <button className="card p-3 hover:shadow-md transition flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <UploadCloud size={18} />
            </div>
            <div className="text-left">
              <div className="font-semibold text-gray-800">Sincronizar canais</div>
              <div className="text-xs text-gray-500">WhatsApp, Instagram, Facebook</div>
            </div>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">
        <div className="card p-4 min-h-[260px]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">Lead Evolution</h2>
            <div className="flex gap-2 text-xs">
              <span className="pill bg-gray-100 text-gray-700">Weekly</span>
              <span className="pill bg-white text-gray-500 border border-gray-200">Monthly</span>
            </div>
          </div>
          <div className="text-sm text-gray-500">Lead volume vs performance benchmarks</div>
          <div className="mt-6 h-32 rounded-lg bg-gray-50 border border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-sm">
            (Gráfico placeholder)
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-gray-800">Recent Activities</h2>
            <a className="text-primary text-sm" href="#">View All</a>
          </div>
          <div className="space-y-3 text-sm text-gray-700">
            <div className="flex gap-3 items-start">
              <div className="h-2 w-2 rounded-full bg-blue-500 mt-2"></div>
              <div>
                <div className="font-medium">John started a chat</div>
                <div className="text-gray-500">Inquired about Enterprise pricing</div>
                <div className="text-xs text-gray-400">12 min ago</div>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="h-2 w-2 rounded-full bg-green-500 mt-2"></div>
              <div>
                <div className="font-medium">Lead converted</div>
                <div className="text-gray-500">Upgraded to Growth plan</div>
                <div className="text-xs text-gray-400">1 hour ago</div>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="h-2 w-2 rounded-full bg-red-500 mt-2"></div>
              <div>
                <div className="font-medium">Email automation triggered</div>
                <div className="text-gray-500">Sent welcome sequence to new leads</div>
                <div className="text-xs text-gray-400">3 hours ago</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showUpload && <UploadSheet onClose={() => setShowUpload(false)} onImported={() => setShowUpload(false)} />}
    </div>
  );
}
