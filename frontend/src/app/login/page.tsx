"use client";
import { useState } from "react";
import { Mail, Lock, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-[#fdf2f8] to-[#eef2ff] px-4">
      <div className="max-w-5xl w-full grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-semibold">
            <Sparkles size={14} /> Experiência Omnichannel
          </div>
          <h1 className="text-4xl font-bold text-gray-900 leading-tight">
            Centralize atendimento, leads e automações em um só lugar.
          </h1>
          <p className="text-gray-600 text-lg">
            Acesse o painel e gerencie campanhas, conversas e bots com rapidez. Inove com fluxos inteligentes e integrações multicanal.
          </p>
          <div className="flex gap-3">
            <Link href="/leads" className="btn-primary">Ver pipeline</Link>
            <Link href="/chat" className="btn-ghost border border-gray-200">Ir para Chat</Link>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-8 space-y-6">
          <div className="flex justify-between items-center mb-2">
            <div>
              <div className="text-sm text-gray-500">Acesso seguro</div>
              <div className="text-2xl font-semibold text-gray-900">
                {mode === "login" ? "Entrar" : "Criar conta"}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                className={`px-3 py-1 rounded-full text-xs font-semibold ${mode === "login" ? "bg-primary text-white" : "bg-gray-100 text-gray-600"}`}
                onClick={() => setMode("login")}
              >
                Login
              </button>
              <button
                className={`px-3 py-1 rounded-full text-xs font-semibold ${mode === "signup" ? "bg-primary text-white" : "bg-gray-100 text-gray-600"}`}
                onClick={() => setMode("signup")}
              >
                Cadastro
              </button>
            </div>
          </div>

          <form className="space-y-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Email</label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary/30">
                <Mail size={16} className="text-gray-400" />
                <input
                  className="flex-1 outline-none text-sm"
                  placeholder="voce@empresa.com"
                  type="email"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">Senha</label>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 focus-within:ring-2 focus-within:ring-primary/30">
                <Lock size={16} className="text-gray-400" />
                <input
                  className="flex-1 outline-none text-sm"
                  placeholder="********"
                  type="password"
                />
              </div>
            </div>
            <button type="submit" className="w-full btn-primary flex justify-center items-center gap-2">
              {mode === "login" ? "Entrar" : "Criar conta"}
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="text-xs text-gray-500">
            Ao continuar, você concorda com a política de privacidade e termos de uso.
          </div>
        </div>
      </div>
    </div>
  );
}
