import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Login | Omnichannel CRM",
  description: "Acesse sua conta ou crie um novo usuário",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}
