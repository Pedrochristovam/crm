"use client";
import { useState, useRef } from "react";
import Papa from "papaparse";
import { API_URL } from "@/lib/api";

type LeadRow = {
  nome?: string;
  contato?: string;
  origem?: string;
  status?: string;
};

export default function UploadSheet({ onClose, onImported }: { onClose: () => void; onImported: () => void }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFile = (file: File) => {
    setFileName(file.name);
    setMessage(null);
    Papa.parse<LeadRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const data = result.data.filter((r) => r.nome || r.contato);
        setRows(data);
        if (data.length === 0) {
          setMessage("Nenhuma linha válida encontrada. Use colunas: nome, contato, origem, status.");
        }
      },
      error: () => setMessage("Falha ao ler o arquivo. Use CSV com cabeçalho."),
    });
  };

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const sendImport = async () => {
    if (rows.length === 0) {
      setMessage("Nenhum lead para importar.");
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      const leads = rows
        .map((r) => ({
          nome: r.nome?.trim(),
          contato: r.contato?.trim(),
          origem: (r.origem ?? "").toLowerCase().trim() as any,
          status: (r.status ?? "novo") as any,
        }))
        .filter((l) => l.nome && l.contato && l.origem);

      if (leads.length === 0) {
        setMessage("Preencha nome, contato e origem (whatsapp/instagram/facebook).");
        setLoading(false);
        return;
      }

      const res = await fetch(`${API_URL}/leads/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leads }),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || "Erro ao importar");
      }
      setMessage(`Importação concluída. Itens enviados: ${leads.length}.`);
      onImported();
    } catch (err: any) {
      setMessage(err?.message ?? "Falha ao importar leads.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-sm text-primary font-semibold">Importar planilha</div>
            <div className="text-lg font-semibold text-gray-900">Anexe um CSV com leads</div>
            <div className="text-sm text-gray-500 mt-1">
              Colunas esperadas: <strong>nome</strong>, <strong>contato</strong>, <strong>origem</strong> (whatsapp/instagram/facebook),{" "}
              <strong>status</strong> (opcional: novo/em_atendimento/finalizado).
            </div>
          </div>
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-800">Fechar</button>
        </div>

        <div className="border border-dashed border-gray-300 rounded-xl p-4 bg-gray-50 text-center">
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={onUpload}
          />
          <p className="text-sm text-gray-600">Selecione um arquivo CSV</p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <button
              onClick={() => inputRef.current?.click()}
              className="btn-primary px-4 py-2"
              type="button"
            >
              Escolher arquivo
            </button>
            {fileName && <span className="text-xs text-gray-500 truncate max-w-[200px]">{fileName}</span>}
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-gray-600">
          <div>Pré-visualização: {rows.length} linha(s)</div>
          <button
            type="button"
            onClick={sendImport}
            disabled={loading || rows.length === 0}
            className="btn-primary"
          >
            {loading ? "Importando..." : "Importar leads"}
          </button>
        </div>

        {message && <div className="text-sm text-gray-700 bg-gray-100 rounded-lg p-2">{message}</div>}
      </div>
    </div>
  );
}
