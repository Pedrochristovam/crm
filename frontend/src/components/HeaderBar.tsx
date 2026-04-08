"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function HeaderBar() {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const goLogin = (path: "/login") => {
    window.location.href = path;
  };

  return (
    <div className="flex flex-col gap-3 mb-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-gray-600 bg-white px-3 py-2 rounded-lg border border-gray-200 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-green-500"></span>
          Status: Online
        </div>
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition"
          >
            <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold">
              P
            </div>
            <div className="text-left">
              <div className="text-sm font-semibold">Precision Lead</div>
              <div className="text-xs text-gray-500">Admin Access</div>
            </div>
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl border border-gray-200 shadow-lg z-20 p-3 space-y-2">
              <div className="text-sm font-semibold text-gray-800">Conta</div>
              <button
                onClick={() => goLogin("/login")}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700"
              >
                Entrar com outra conta <span className="text-xs text-gray-400">Login</span>
              </button>
              <button
                onClick={() => goLogin("/login")}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700"
              >
                Criar novo usuário <span className="text-xs text-gray-400">Cadastro</span>
              </button>
              <button className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium text-gray-700">
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
      <div className="gradient-hero w-full rounded-2xl p-5 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-500">Omnichannel Engagement</div>
            <div className="text-2xl font-semibold text-gray-900">Workspace Dashboard</div>
          </div>
          <div className="flex gap-2">
            <Link className="btn-ghost border border-gray-200" href="/leads">Ver Relatórios</Link>
            <Link className="btn-primary" href="/chat">Abrir Chat</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
