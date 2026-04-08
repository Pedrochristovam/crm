"use client";
import Link from "next/link";
import HeaderBar from "./HeaderBar";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useState } from "react";
import UploadSheet from "./UploadSheet";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAuth = pathname?.startsWith("/login");
  const [showUpload, setShowUpload] = useState(false);

  if (isAuth) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex bg-[#eef2f7] text-gray-900">
      <aside className="w-72 bg-white border-r border-gray-200 px-6 py-8 hidden md:flex flex-col gap-8 shadow-[0_18px_50px_-30px_rgba(15,23,42,0.55)]">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => router.push("/")}>
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary/20 to-purple-400/20 border border-primary/30 flex items-center justify-center text-primary font-bold">
            A
          </div>
          <div>
            <div className="font-semibold text-lg text-gray-900">Omnichannel</div>
            <div className="text-xs text-gray-500">Precision Architect</div>
          </div>
        </div>
        <nav className="flex flex-col gap-2 text-sm font-medium text-gray-700">
          <Link className="hover:bg-primary/10 hover:text-primary rounded-lg px-3 py-2 transition" href="/">Dashboard</Link>
          <Link className="hover:bg-primary/10 hover:text-primary rounded-lg px-3 py-2 transition" href="/leads">Leads</Link>
          <Link className="hover:bg-primary/10 hover:text-primary rounded-lg px-3 py-2 transition" href="/chat">Chat</Link>
          <Link className="hover:bg-primary/10 hover:text-primary rounded-lg px-3 py-2 transition" href="/leads">Automações</Link>
          <Link className="hover:bg-primary/10 hover:text-primary rounded-lg px-3 py-2 transition" href="/leads">Configurações</Link>
        </nav>
        <div className="mt-auto space-y-3">
          <Link href="/leads" className="w-full inline-flex justify-center btn-primary">
            Nova campanha
          </Link>
          <button
            onClick={() => setShowUpload(true)}
            className="w-full inline-flex justify-center btn-ghost border border-gray-200"
          >
            Anexar planilha
          </button>
          <div className="text-sm text-gray-500 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-gray-400"></span>
            Central de ajuda
          </div>
        </div>
      </aside>
      <main className="flex-1 px-4 md:px-8 py-6">
        <HeaderBar />
        {children}
      </main>
      {showUpload && <UploadSheet onClose={() => setShowUpload(false)} onImported={() => setShowUpload(false)} />}
    </div>
  );
}
