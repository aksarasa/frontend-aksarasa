"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function ManajemenIklan() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [ads, setAds] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // State untuk Form Tambah Iklan
  const [title, setTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [position, setPosition] = useState("header");
  const [imageFile, setImageFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 1. Proteksi Halaman (Hanya Administrator & Admin Iklan yang boleh masuk)
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    } else if (session?.user && session.user.role !== "administrator" && session.user.role !== "admin_iklan") {
      alert("Akses Ditolak! Halaman khusus tim monetisasi.");
      router.push("/dashboard");
    }
  }, [status, session, router]);

  // 2. Ambil data semua iklan dari server (Tanpa Cache biar update terus!)
  const fetchAds = () => {
    fetch(`https://api.aksarasa.com/api/ads?t=${new Date().getTime()}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        setAds(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Gagal mengambil data iklan:", err);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    if (session?.user?.role === "administrator" || session?.user?.role === "admin_iklan") {
      fetchAds();
    }
  }, [session]);

  // 3. Fungsi Tambah Iklan Baru (Upload Gambar + Simpan Data)
  const handleAddAd = async (e) => {
    e.preventDefault();
    if (!imageFile) {
      alert("Pilih gambar banner iklannya dulu ya, A!");
      return;
    }
    
    setIsSubmitting(true);

    try {
      // PROSES A: Upload Gambar Banner
      const formData = new FormData();
      formData.append("images", imageFile); // Kita nebeng API upload yang sama dengan berita

      const uploadRes = await fetch("https://api.aksarasa.com/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) throw new Error("Gagal upload gambar banner");
      const uploadData = await uploadRes.json();
      const imagePath = uploadData.image_urls[0]; // Ambil URL gambar yang baru diupload

      // PROSES B: Simpan Data Iklan ke Database
      const adRes = await fetch("https://api.aksarasa.com/api/ads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          image_path: imagePath,
          link_url: linkUrl,
          position
        }),
      });

      if (adRes.ok) {
        alert("✅ Alhamdulillah, Iklan berhasil mengudara!");
        // Kosongkan form
        setTitle(""); setLinkUrl(""); setImageFile(null);
        // Refresh tabel iklan
        fetchAds();
      } else {
        alert("Gagal menyimpan data iklan.");
      }
    } catch (error) {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Fungsi Matikan/Nyalakan Iklan (Toggle)
  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const res = await fetch(`https://api.aksarasa.com/api/ads/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: !currentStatus })
      });
      if (res.ok) fetchAds();
    } catch (error) {
      alert("Gagal mengubah status iklan.");
    }
  };

  // 5. Fungsi Hapus Iklan Permanen
  const handleDelete = async (id) => {
    if (!window.confirm("Yakin mau hapus iklan ini selamanya, A?")) return;
    try {
      const res = await fetch(`https://api.aksarasa.com/api/ads/${id}`, { method: "DELETE" });
      if (res.ok) fetchAds();
    } catch (error) {
      alert("Gagal menghapus iklan.");
    }
  };

  if (status === "loading" || isLoading) return <div className="p-10 text-center font-bold">Memuat Data Iklan...</div>;
  if (!session || (session.user.role !== "administrator" && session.user.role !== "admin_iklan")) return null;

  return (
    <div className="flex flex-col md:flex-row gap-6 bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[500px]">
      
      {/* SIDEBAR KEMBALI */}
      <aside className="md:w-1/4 border-r border-gray-200 pr-4">
        <Link href="/dashboard" className="text-blue-600 hover:text-blue-800 font-bold mb-6 inline-block">
          &larr; Kembali ke Dashboard
        </Link>
        <div className="bg-yellow-50 p-4 rounded border border-yellow-200 mt-4">
          <h3 className="font-bold text-yellow-800 mb-2">Pabrik Cuan 💰</h3>
          <p className="text-sm text-yellow-700">
            Upload banner sponsor di sini. Iklan yang berstatus "AKTIF" akan otomatis muncul di halaman depan.
          </p>
        </div>
      </aside>

      {/* KONTEN UTAMA */}
      <main className="md:w-3/4 space-y-8">
        
        {/* FORM TAMBAH IKLAN */}
        <section className="bg-gray-50 p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-bold mb-4 text-gray-800 border-b border-gray-300 pb-2">
            + Tambah Banner Sponsor
          </h2>
          <form onSubmit={handleAddAd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Nama Brand / Kampanye</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border p-2 rounded" placeholder="Contoh: Promo Shopee 12.12" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Link Tujuan (URL)</label>
              <input type="url" required value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} className="w-full border p-2 rounded" placeholder="https://shopee.co.id/..." />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Posisi Iklan</label>
              <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Posisi Iklan</label>
              <select 
                value={position} 
                onChange={(e) => setPosition(e.target.value)} 
                className="w-full border p-2 rounded font-semibold text-gray-700"
              >
                <option value="header">Header (Paling Atas - Lebar)</option>
                <option value="sidebar">Sidebar (Samping - Kotak)</option>
                <option value="in_content">Tengah Artikel (Interscroller)</option>
                <option value="below_content">Bawah Artikel (Setelah Teks)</option>
                <option value="in_feed">Di Antara Berita (Beranda)</option>
                <option value="sticky_bottom">Melayang di Bawah (HP)</option>
              </select>
            </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">Upload Banner (Gambar)</label>
              <input type="file" required accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="w-full border p-1 rounded bg-white text-sm" />
            </div>
            <div className="md:col-span-2 pt-2">
              <button type="submit" disabled={isSubmitting} className="bg-yellow-500 hover:bg-yellow-600 text-yellow-900 font-bold py-2 px-6 rounded transition-colors disabled:bg-gray-400">
                {isSubmitting ? "Mengunggah..." : "Simpan & Tayangkan Iklan"}
              </button>
            </div>
          </form>
        </section>

        {/* TABEL DAFTAR IKLAN */}
        <section>
          <h2 className="text-xl font-bold mb-4">Daftar Iklan Berjalan</h2>
          <div className="overflow-x-auto border border-gray-200 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-800 text-white text-sm uppercase">
                  <th className="p-3">Banner</th>
                  <th className="p-3">Info Kampanye</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {ads.length === 0 ? (
                  <tr><td colSpan="4" className="p-4 text-center text-gray-500">Belum ada iklan sponsor.</td></tr>
                ) : (
                  ads.map((ad) => (
                    <tr key={ad.id} className="border-b hover:bg-gray-50">
                      <td className="p-3">
                        <img src={`https://api.aksarasa.com${ad.image_path}`} alt={ad.title} className="h-16 w-auto object-cover rounded border border-gray-300" />
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-gray-800">{ad.title}</div>
                        <div className="text-xs text-blue-600 break-all"><a href={ad.link_url} target="_blank" rel="noreferrer">{ad.link_url}</a></div>
                        <div className="text-xs text-gray-500 mt-1">Posisi: <span className="uppercase font-semibold">{ad.position}</span></div>
                      </td>
                      <td className="p-3">
                        <button 
                          onClick={() => handleToggleStatus(ad.id, ad.is_active)}
                          className={`text-xs px-3 py-1 rounded font-bold uppercase shadow-sm transition-colors ${ad.is_active ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}
                          title="Klik untuk mengubah status tayang"
                        >
                          {ad.is_active ? '✅ AKTIF' : '❌ MATI'}
                        </button>
                      </td>
                      <td className="p-3 text-sm text-center">
                        <button onClick={() => handleDelete(ad.id)} className="text-red-500 hover:text-red-700 font-bold p-2 bg-red-50 rounded hover:bg-red-100 transition-colors">Hapus</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

      </main>
    </div>
  );
}