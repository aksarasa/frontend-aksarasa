"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginManual() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(""); // Kosongkan error sebelumnya

    // Memanggil fungsi login manual dari NextAuth
    const res = await signIn("credentials", {
      email: email,
      password: password,
      redirect: false, // Kita atur false agar bisa menangani pesan error sendiri jika gagal
    });

    if (res?.error) {
      setError("Email atau Password salah!");
      setIsLoading(false);
    } else {
      // Jika berhasil login, langsung arahkan ke Dashboard
      router.refresh();
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        
        {/* Header Form */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-blue-900 mb-2">Login Internal</h2>
          <p className="text-sm text-gray-500">
            Khusus Administrator, Editor, dan Staff Redaksi.
          </p>
        </div>

        {/* Notifikasi Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6 text-sm text-center font-medium">
            {error}
          </div>
        )}

        {/* Form Login */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              placeholder="admin@beritaku.com"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 px-4 rounded-md transition-colors disabled:bg-gray-400"
          >
            {isLoading ? "Memeriksa Data..." : "Masuk ke Dashboard"}
          </button>
        </form>

        {/* Pemisah & Kembali */}
        <div className="mt-8 pt-6 border-t border-gray-200 text-center">
          <p className="text-sm text-gray-600 mb-4">Bukan staf redaksi?</p>
          <Link href="/" className="text-blue-600 hover:text-blue-800 font-semibold text-sm">
            &larr; Kembali ke Beranda
          </Link>
        </div>

      </div>
    </div>
  );
}