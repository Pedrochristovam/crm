"use client";
import { useState } from "react";

interface Props {
  onSend: (text: string) => Promise<void> | void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: Props) {
  const [text, setText] = useState("");

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text.trim()) return;
    await onSend(text.trim());
    setText("");
  };

  return (
    <form onSubmit={handleSend} className="border-t border-gray-200 px-4 py-3 bg-white flex gap-3 items-center">
      <input
        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Digite uma mensagem..."
        disabled={disabled}
      />
      <button type="submit" className="btn-primary" disabled={disabled}>
        Enviar
      </button>
    </form>
  );
}
