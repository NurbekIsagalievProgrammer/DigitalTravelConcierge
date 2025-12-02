import "../app/globals.css";
import React from "react";
import { StoreProvider } from "./StoreProvider";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "RN News Web",
  description: "Новости — web-версия тестового задания"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}


