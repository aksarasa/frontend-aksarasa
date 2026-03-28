"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function TulisArtikel() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("1");
  
  // State baru untuk menangani BANYAK GAMBAR
  const [images, setImages] = useState([]); 
  const [imagePreviews, setImagePreviews] = useState([]); 
  
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/");
  }, [status, router]);

  if (status === "loading" || !session) return <div className="p-10 text-center font-bold">Memuat...</div>;

  // Cek Hak Akses yang sedang login
  const userRole = session.user.role || "member";
  
  // Tentukan Teks Tombol berdasarkan Role
  const buttonText = (userRole === "wartawan" || userRole === "member") 
    ? "Kirim ke Meja Redaksi (Simpan sbg Draft)" 
    : "Terbitkan Artikel (Live)";

  // Fungsi menangani perubahan input file BANYAK FOTO
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);

    // Validasi: Maksimal 4 Foto
    if (selectedFiles.length > 4) {
      alert("Maksimal hanya boleh memilih 4 foto untuk 1 artikel!");
      e.target.value = ""; // Reset input
      setImages([]);
      setImagePreviews([]);
      return;
    }

    setImages(selectedFiles);

    // Buat URL Preview untuk semua foto yang dipilih
    const previews = selectedFiles.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let imageUrls = [];

      // PROSES 1: Upload Banyak Foto (Jika ada)
      if (images.length > 0) {
        const formData = new FormData();
        
        // Looping untuk memasukkan semua gambar ke dalam field "images"
        // (Nama "images" ini HARUS SAMA dengan upload.array('images') di backend)
        images.forEach((img) => {
          formData.append("images", img);
        });

        const uploadRes = await fetch("https://api.aksarasa.com/api/upload", {
          method: "POST",
          body: formData, 
        });

        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrls = uploadData.image_urls; // Mendapatkan array url: [url1, url2, ...]
        } else {
          alert("Gagal mengunggah foto. Silakan coba lagi.");
          setIsLoading(false);
          return; 
        }
      }

      // PROSES 2: Simpan Artikel ke Sistem Redaksi Terpadu
      const res = await fetch("https://api.aksarasa.com/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_email: session.user.email,
          title, 
          content, 
          category_id: categoryId,
          image_urls: imageUrls, // Sekarang kita kirim ARRAY (Daftar URL)
        }),
      });

      if (res.ok) {
        const data = await res.json();
        alert(`🎉 Berhasil! ${data.message}`);
        router.refresh(); 
        router.push("/dashboard"); 
      } else {
        alert("Gagal menyimpan artikel.");
      }
    } catch (error) {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[500px]">
      
      {/* Sidebar CMS (Singkat) */}
      <aside className="md:w-1/4 border-r border-gray-200 pr-4">
        <h2 className="text-xl font-bold mb-6 text-blue-900 border-b pb-2">Menu CMS</h2>
        <ul className="space-y-3">
          <li><Link href="/dashboard" className="block p-2 hover:bg-gray-100 text-gray-700 font-semibold rounded-md transition-colors">Daftar Tulisan</Link></li>
          <li><Link href="/dashboard/tulis" className="block p-2 bg-blue-50 text-blue-700 font-semibold rounded-md transition-colors">+ Tulis Artikel Baru</Link></li>
        </ul>
      </aside>

      {/* Form Tulis Artikel */}
      <main className="md:w-3/4">
        <h1 className="text-2xl font-bold mb-6 pb-2 border-b border-gray-200">Tulis Berita Baru</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Judul Artikel</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500" placeholder="Masukkan judul..." />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Kategori</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500">
              <option value="1">Teknologi</option>
              <option value="2">Olahraga</option>
              {userRole === 'administrator' && <option value="4">Liputan Khusus</option>}
              {userRole === 'member' && <option value="3">Opini Member</option>}
            </select>
          </div>

          {/* AREA MULTI-UPLOAD FOTO */}
          <div className="bg-gray-50 p-4 border border-dashed border-gray-300 rounded-md">
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-bold text-gray-700">Lampirkan Foto Berita (Opsional)</label>
              <span className="text-xs bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded">Maks 4 Foto</span>
            </div>
            
            {/* Tampilkan deretan preview gambar (Grid) */}
            {imagePreviews.length > 0 && (
              <div className="mb-4 grid grid-cols-2 md:grid-cols-4 gap-2 bg-white p-2 border border-gray-200 rounded-md">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative h-24 bg-gray-100 rounded overflow-hidden">
                    <img src={preview} alt={`Preview ${index+1}`} className="w-full h-full object-cover" />
                    <span className="absolute top-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">Foto {index+1}</span>
                  </div>
                ))}
              </div>
            )}
            
            <input 
              type="file" 
              accept="image/*" 
              multiple // 👈 AJAIBNYA DI SINI: Atribut multiple agar bisa select banyak file!
              onChange={handleFileChange} 
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
            <p className="text-xs text-gray-500 mt-2">*Gunakan tombol <b>Ctrl</b> (Windows) atau <b>Cmd</b> (Mac) saat memilih untuk menandai beberapa foto sekaligus.</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Isi Berita</label>
            <textarea required rows="10" value={content} onChange={(e) => setContent(e.target.value)} className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500" placeholder="Tulis rincian beritamu di sini..."></textarea>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="submit" disabled={isLoading} className="bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 px-8 rounded-md transition-colors disabled:bg-gray-400 w-full md:w-auto">
              {isLoading ? "Menyimpan Data..." : buttonText}
            </button>
            <Link href="/dashboard" className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-8 rounded-md transition-colors text-center w-full md:w-auto">
              Batal
            </Link>
          </div>
        </form>
      </main>

    </div>
  );
}