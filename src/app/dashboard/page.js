"use client"; 

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [posts, setPosts] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/");
  }, [status, router]);

  const fetchPosts = () => {
    if (session?.user) {
      const userRole = session.user.role;
      const userEmail = session.user.email;
      
      const apiUrl = (userRole === 'administrator' || userRole === 'editor') 
        ? `https://api.aksarasa.com/api/posts` 
        : `https://api.aksarasa.com/api/posts/user/${userEmail}`; 

      // MENGGUNAKAN ANTI-CACHE AGAR SELALU DAPAT DATA TERBARU
      fetch(`${apiUrl}?t=${new Date().getTime()}`, { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          setPosts(data);
          setIsLoadingData(false);
        })
        .catch((err) => {
          console.error("Gagal mengambil data:", err);
          setIsLoadingData(false);
        });
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [session]);

  const handleStatusUpdate = async (id, newStatus) => {
    const confirmText = newStatus === 'pending'
      ? "Yakin mengirim naskah ini ke Editor? Anda TIDAK AKAN BISA mengeditnya lagi."
      : "Yakin mem-publish berita ini?";

    if (!window.confirm(confirmText)) return;

    try {
      const res = await fetch(`https://api.aksarasa.com/api/posts/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
           status: newStatus,
           editor_id: (session.user.role === 'editor' || session.user.role === 'administrator') ? session.user.id : null
        })
      });

      if (res.ok) {
         alert("✅ Status berhasil diperbarui!");
         fetchPosts(); // Panggil ulang data segar dari server setelah update
      } else {
         alert("Gagal memperbarui status.");
      }
    } catch (e) {
      alert("Terjadi kesalahan jaringan.");
    }
  };

  if (status === "loading") return <div className="p-10 text-center font-bold">Memuat Dashboard...</div>;
  if (!session) return null;

  const role = session.user.role || 'member';

  return (
    <div className="flex flex-col md:flex-row gap-6 bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[500px]">
      
      {/* SIDEBAR */}
      <aside className="md:w-1/4 border-r border-gray-200 pr-4">
        <h2 className="text-xl font-bold mb-2 text-blue-900">Menu CMS</h2>
        <div className="mb-6 pb-2 border-b border-gray-200 text-xs font-bold text-gray-400 uppercase tracking-wider">
          Akses: <span className="text-blue-600">{role}</span>
        </div>
        <ul className="space-y-2">
          <li><Link href="/dashboard" className="block p-2 bg-blue-50 text-blue-700 font-semibold rounded-md">{(role === 'administrator' || role === 'editor') ? 'Meja Redaksi' : 'Daftar Tulisan'}</Link></li>
          {role !== 'admin_iklan' && <li><Link href="/dashboard/tulis" className="block p-2 hover:bg-gray-100 font-semibold rounded-md">+ Tulis Berita Baru</Link></li>}
          {role === 'administrator' && (
            <>
              <li><Link href="/dashboard/users" className="block p-2 hover:bg-red-50 text-red-700 font-semibold rounded-md mt-4">👥 Kelola Pengguna</Link></li>
              <li><Link href="/dashboard/kategori" className="block p-2 hover:bg-green-50 text-green-700 font-semibold rounded-md">🗂️ Kelola Kategori</Link></li>
            </>
          )}
          {(role === 'administrator' || role === 'admin_iklan') && <li><Link href="/dashboard/iklan" className="block p-2 hover:bg-yellow-50 text-yellow-700 font-semibold rounded-md mt-4">💰 Manajemen Iklan</Link></li>}
        </ul>
      </aside>

      {/* KONTEN UTAMA */}
      <main className="md:w-3/4">
        <h1 className="text-2xl font-bold mb-2">Selamat Datang, {session.user.name}!</h1>
        
        {role === 'admin_iklan' ? (
          <div className="bg-yellow-50 p-6 rounded text-center">Area Manajemen Iklan</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm uppercase">
                  <th className="p-3">Judul Berita</th>
                  {(role === 'administrator' || role === 'editor') && <th className="p-3">Penulis</th>}
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {isLoadingData ? (<tr><td colSpan="4" className="p-4 text-center">Memuat...</td></tr>) : posts.length === 0 ? (<tr><td colSpan="4" className="p-4 text-center">Belum ada tulisan.</td></tr>) : (
                  posts.map((post) => (
                    <tr key={post.id} className="border-b">
                      <td className="p-3">{post.title}</td>
                      {(role === 'administrator' || role === 'editor') && <td className="p-3 text-blue-700 font-bold">{post.author || 'Tim Redaksi'}</td>}
                      
                      {/* STATUS VISUAL */}
                      <td className="p-3 text-xs font-bold uppercase">
                        {post.status === 'published' && <span className="bg-green-100 text-green-800 px-2 py-1 rounded">✔️ PUBLISHED</span>}
                        {post.status === 'pending' && <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded animate-pulse">⏳ REVIEW</span>}
                        {(post.status === 'draft' || !post.status) && <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded">✍️ DRAFT</span>}
                      </td>

                      <td className="p-3 text-sm flex justify-center items-center gap-2">
                        {/* AKSI WARTAWAN */}
                        {(role === 'wartawan' || role === 'member') && (post.status === 'draft' || !post.status) && (
                          <>
                            <button onClick={() => handleStatusUpdate(post.id, 'pending')} className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-2 py-1 rounded font-bold">Kirim Final</button>
                            <Link href={`/dashboard/edit/${post.id}`} className="text-blue-600 font-bold hover:underline">Edit</Link>
                          </>
                        )}
                        {(role === 'wartawan' || role === 'member') && (post.status === 'pending' || post.status === 'published') && (
                          <span className="text-gray-400 text-xs">Terkunci</span>
                        )}

                        {/* AKSI EDITOR/ADMIN */}
                        {(role === 'administrator' || role === 'editor') && (
                          <>
                            {post.status === 'pending' && <button onClick={() => handleStatusUpdate(post.id, 'published')} className="bg-green-100 hover:bg-green-200 text-green-700 px-2 py-1 rounded font-bold">🚀 Terbitkan!</button>}
                            <Link href={`/dashboard/edit/${post.id}`} className="text-blue-600 font-bold hover:underline">Edit</Link>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

    </div>
  );
}