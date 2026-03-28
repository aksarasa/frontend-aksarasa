"use client"; // Ini wajib karena berhubungan dengan status login di sisi client

import { SessionProvider } from "next-auth/react";

export default function AuthProvider({ children }) {
  return <SessionProvider>{children}</SessionProvider>;
}