"use client"; // Wajib ditambahkan jika komponen menggunakan fitur interaktif seperti status Login

import Link from 'next/link';
import { useSession, signIn, signOut } from "next-auth/react";

export default function Navbar() {
  // Mengambil status login saat ini (apakah sedang login, dan siapa usernya)
  const { data: session, status } = useSession();

  return (
    <nav className="bg-blue-900 text-white shadow-md">
      {/* Bagian Atas: Logo dan Area Login */}
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
        
        {/* Logo */}
        <Link href="/" className="text-3xl font-bold tracking-tighter">
          BERITA<span className="text-yellow-400">KU</span>
        </Link>

        {/* Area Login / Profil Info */}
        <div className="space-x-4 flex items-center">
          {status === "loading" ? (
            <span className="text-gray-300 text-sm">Memuat...</span>
          ) : session ? (
            /* Tampilan jika SUDAH Login */
            <div className="flex items-center gap-4">
              <span className="text-sm hidden md:block">Halo, <strong>{session.user.name}</strong></span>
              
              {/* Tombol ke Dashboard */}
              <Link href="/dashboard" className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-md font-medium text-sm transition-colors text-white">
                Dashboard
              </Link>

              <button 
                onClick={() => signOut()} 
                className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-md font-medium text-sm transition-colors text-white"
              >
                Keluar
              </button>
            </div>
          ) : (
            /* Tampilan jika BELUM Login */
            <div className="space-x-4">
              <button 
                onClick={() => signIn('google')} 
                className="bg-blue-700 hover:bg-blue-600 px-4 py-2 rounded-md font-medium transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/></svg>
                Login Gmail
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bagian Bawah: Menu Kategori */}
      <div className="bg-blue-800">
        <div className="container mx-auto px-4 py-2 flex space-x-6 text-sm font-semibold overflow-x-auto">
          <Link href="/" className="hover:text-yellow-400 whitespace-nowrap">Beranda</Link>
          <Link href="#" className="hover:text-yellow-400 whitespace-nowrap">Berita Utama</Link>
          <Link href="#" className="hover:text-yellow-400 whitespace-nowrap">Artikel Member</Link>
          <Link href="#" className="hover:text-yellow-400 whitespace-nowrap">Teknologi</Link>
          <Link href="#" className="hover:text-yellow-400 whitespace-nowrap">Olahraga</Link>
        </div>
      </div>
    </nav>
  );
}