import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Родные Языки — Изучение и сохранение языков народов России",
  description: "Интерактивная образовательная платформа для сохранения и популяризации языкового наследия народов Российской Федерации. Уроки, тесты, аудиозаписи, фольклор и AI-собеседник.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className="bg-slate-50 text-slate-900 antialiased font-sans min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
