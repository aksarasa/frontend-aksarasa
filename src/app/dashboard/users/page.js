"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function KelolaPengguna() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // State untuk Form Tambah User
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("wartawan");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Proteksi Halaman Ekstra Ketat (Hanya Admin yang boleh masuk!)
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    } else if (session?.user && session.user.role !== "administrator") {
      alert("Akses Ditolak! Anda bukan Administrator.");
      router.push("/dashboard");
    }
  }, [status, session, router]);

  // 2. Ambil data semua user
  const fetchUsers = () => {
    fetch("https://api.aksarasa.com/api/users")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Gagal mengambil data user:", err);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    if (session?.user?.role === "administrator") {
      fetchUsers();
    }
  }, [session]);

  // 3. Fungsi Tambah User Baru
  const handleAddUser = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("https://api.aksarasa.com/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("✅ " + data.message);
        // Kosongkan form
        setName(""); setEmail(""); setPassword(""); setRole("wartawan");
        // Refresh tabel user
        fetchUsers();
      } else {
        alert("Gagal: " + data.error);
      }
    } catch (error) {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading" || isLoading) return <div className="p-10 text-center font-bold">Memuat Data Pengguna...</div>;
  if (!session || session.user.role !== "administrator") return null;

  return (
    <div className="flex flex-col md:flex-row gap-6 bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[500px]">
      
      {/* Sidebar Kembali */}
      <aside className="md:w-1/4 border-r border-gray-200 pr-4">
        <Link href="/dashboard" className="text-blue-600 hover:text-blue-800 font-bold mb-6 inline-block">
          &larr; Kembali ke Dashboard
        </Link>
        <p className="text-sm text-gray-500">
          Gunakan halaman ini untuk mendaftarkan staf redaksi baru agar mereka bisa login ke sistem.
        </p>
      </aside>

      {/* Konten Utama */}
      <main className="md:w-3/4 space-y-8">
        
        {/* FORM TAMBAH USER BARU */}
        <section className="bg-blue-50 p-6 rounded-lg border border-blue-100">
          <h2 className="text-xl font-bold mb-4 text-blue-900 border-b border-blue-200 pb-2">
            + Daftarkan Staf / Pengguna Baru
          </h2>
          <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Nama Lengkap</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full border p-2 rounded" placeholder="Contoh: Budi Santoso" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border p-2 rounded" placeholder="budi@beritaku.com" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Password Baru</label>
              <input type="text" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border p-2 rounded" placeholder="Minimal 6 karakter" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Pilih Peran (Role)</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full border p-2 rounded font-semibold text-blue-700">
                <option value="administrator">Administrator (Akses Penuh)</option>
                <option value="editor">Editor (Bisa edit semua berita)</option>
                <option value="wartawan">Wartawan (Bisa posting berita utama)</option>
                <option value="admin_iklan">Admin Iklan (Khusus atur banner)</option>
                <option value="member">Member (Hanya artikel opini)</option>
              </select>
            </div>
            <div className="md:col-span-2 pt-2">
              <button type="submit" disabled={isSubmitting} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded transition-colors disabled:bg-gray-400">
                {isSubmitting ? "Menyimpan..." : "Daftarkan Pengguna"}
              </button>
            </div>
          </form>
        </section>

        {/* TABEL DAFTAR USER */}
        <section>
          <h2 className="text-xl font-bold mb-4">Daftar Semua Pengguna</h2>
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800 text-white text-sm uppercase">
                  <th className="p-3">Nama</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Hak Akses (Role)</th>
                  <th className="p-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium">{u.name}</td>
                    <td className="p-3 text-sm text-gray-600">{u.email}</td>
                    <td className="p-3">
                      <span className={`text-xs px-2 py-1 rounded font-bold uppercase 
                        ${u.role === 'administrator' ? 'bg-red-100 text-red-800' : 
                          u.role === 'admin_iklan' ? 'bg-yellow-100 text-yellow-800' : 
                          u.role === 'editor' ? 'bg-purple-100 text-purple-800' :
                          u.role === 'wartawan' ? 'bg-blue-100 text-blue-800' : 
                          'bg-gray-200 text-gray-800'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-sm text-center">
                      {/* Fitur hapus user bisa kita buat nanti */}
                      <button className="text-gray-400 hover:text-red-600 font-semibold" title="Fitur Edit/Hapus coming soon">Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}