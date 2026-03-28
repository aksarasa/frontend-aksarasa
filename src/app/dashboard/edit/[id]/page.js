"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useState, useEffect, useRef } from "react"; // Tambah useRef
import Link from "next/link";

export default function EditArtikel() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams(); 
  const postId = params.id;
  const fileInputRef = useRef(null); // Ref untuk mereset input file secara manual

  // State Data Form
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("1");
  
  // State Penanganan Gambar (Kompleks)
  const [existingImageUrl, setExistingImageUrl] = useState(""); // Gambar lama dari DB
  const [imageFile, setImageFile] = useState(null); // File baru yang dipilih user
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null); // Preview instan file baru
  const [shouldDeleteImage, setShouldDeleteImage] = useState(false); // Flag instruksi hapus foto ke backend
  
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/");
  }, [status, router]);

  // Ambil data artikel lama
  useEffect(() => {
    if (postId) {
      fetch(`https://api.aksarasa.com/api/posts/${postId}`)
        .then((res) => res.json())
        .then((data) => {
          setTitle(data.title);
          setContent(data.content);
          if (data.file_path) {
            // Set URL gambar lama
            setExistingImageUrl(`https://api.aksarasa.com${data.file_path}`);
          }
          setIsFetching(false);
        })
        .catch((err) => {
          console.error("Gagal mengambil data", err);
          setIsFetching(false);
        });
    }
  }, [postId]);

  // Fungsi menangani perubahan input file baru
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreviewUrl(URL.createObjectURL(file)); // Tampilkan preview baru
      setExistingImageUrl(""); // Sembunyikan gambar lama (secara visual)
      setShouldDeleteImage(false); // Batalkan niat menghapus permanen, karena user milih gambar baru
    }
  };

  // Fungsi Aksi Hapus Foto (Diperbarui)
  const handleRemovePhotoAction = () => {
    const confirmRemove = window.confirm("Apakah kamu yakin ingin menghapus foto artikel ini?");
    if (confirmRemove) {
      // 1. Reset state file baru & preview baru
      setImageFile(null);
      setImagePreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset tombol 'Choose File' visual
      
      // 2. Sembunyikan gambar lama (secara visual)
      setExistingImageUrl(""); 
      
      // 3. Set Flag TRUE agar backend menghapus pencatatan media di DB saat submit
      setShouldDeleteImage(true); 
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let finalImageUrl = null;

      // PROSES 1: Upload foto BARU JIKA ADA
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await fetch("https://api.aksarasa.com/api/upload", { method: "POST", body: formData });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          finalImageUrl = uploadData.image_url; 
        } else {
          alert("Gagal mengunggah foto baru.");
          setIsLoading(false);
          return;
        }
      }

      // PROSES 2: Simpan perubahan (Kirim data teks, URL foto baru, dan Flag hapus)
      const res = await fetch(`https://api.aksarasa.com/api/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, content, category_id: categoryId,
          image_url: finalImageUrl, // URL baru (null jika tidak upload baru)
          delete_image: shouldDeleteImage, // Instruksi hapus foto lama (true/false)
        }),
      });

      if (res.ok) {
        alert("✅ Artikel berhasil diperbarui!");
        router.refresh();
        router.push("/dashboard"); 
      } else {
        alert("Gagal memperbarui artikel.");
      }
    } catch (error) {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || isFetching) return <div className="p-10 text-center font-bold">Memuat Data...</div>;

  // Variabel bantu: Apakah ada gambar yang SEDANG ditampilkan (lama atau preview baru)?
  const isCurrentlyShowingImage = existingImageUrl || imagePreviewUrl;

  return (
    <div className="flex flex-col md:flex-row gap-6 bg-white p-6 rounded-lg shadow-sm border border-gray-200 min-h-[500px]">
      
      {/* Sidebar */}
      <aside className="md:w-1/4 border-r border-gray-200 pr-4">
        <h2 className="text-xl font-bold mb-6 text-blue-900 border-b pb-2">Menu CMS</h2>
        <ul className="space-y-3">
          <li><Link href="/dashboard" className="block p-2 hover:bg-gray-100 text-gray-700 font-semibold rounded-md transition-colors">Daftar Tulisan Saya</Link></li>
          <li><Link href="/dashboard/tulis" className="block p-2 hover:bg-gray-100 text-gray-700 font-semibold rounded-md transition-colors">+ Tulis Artikel Baru</Link></li>
          <li><Link href="/dashboard/profil" className="block p-2 hover:bg-gray-100 text-gray-700 font-semibold rounded-md transition-colors">Pengaturan Profil</Link></li>
        </ul>
      </aside>

      {/* Form Edit */}
      <main className="md:w-3/4">
        <h1 className="text-2xl font-bold mb-6 pb-2 border-b border-gray-200">Edit Artikel</h1>
        <form onSubmit={handleUpdate} className="space-y-6">
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Judul Artikel</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500"/>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Kategori</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500">
              <option value="1">Teknologi</option>
              <option value="2">Olahraga</option>
              <option value="3">Opini Member</option>
            </select>
          </div>

          {/* AREA MEDIA EDIT (Diperbarui Total) */}
          <div className="bg-gray-50 p-4 border border-dashed border-gray-300 rounded-md">
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-bold text-gray-700">Foto Utama</label>
              {/* TOMBOL HAPUS FOTO: Hanya muncul jika sedang menampilkan gambar (lama/baru) */}
              {isCurrentlyShowingImage && (
                <button 
                  type="button" 
                  onClick={handleRemovePhotoAction} // Panggil fungsi aksi hapus
                  className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-full font-semibold hover:bg-red-200 transition-colors"
                >
                  ✕ Hapus Foto
                </button>
              )}
            </div>
            
            <div className="mb-4 border border-gray-200 rounded-md p-2 bg-white min-h-[100px] flex items-center justify-center">
              {existingImageUrl && (
                <div className="text-center">
                  <img src={existingImageUrl} alt="Gambar Lama" className="max-h-60 mx-auto object-contain rounded" />
                  <p className="text-xs text-gray-500 mt-1">Gambar saat ini di database</p>
                </div>
              )}
              {imagePreviewUrl && (
                <div className="text-center">
                  <img src={imagePreviewUrl} alt="Preview Baru" className="max-h-60 mx-auto object-contain rounded border-2 border-blue-300" />
                  <p className="text-xs text-blue-700 font-semibold mt-1">Preview gambar BARU (Belum disimpan)</p>
                </div>
              )}
              {/* Tampilan jika foto dihapus secara visual */}
              {!isCurrentlyShowingImage && shouldDeleteImage && (
                <div className="text-center text-red-600 p-5 bg-red-50 rounded w-full font-medium">
                  🗑️ Foto ditandai untuk dihapus permanen saat disimpan.
                </div>
              )}
              {/* Tampilan default jika memang dari awal tidak ada foto */}
              {!isCurrentlyShowingImage && !shouldDeleteImage && (
                <div className="text-gray-400 text-sm p-5">Tidak ada foto terpilih.</div>
              )}
            </div>
            
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Ganti/Unggah Gambar (Biarkan kosong jika tidak ingin ganti)
            </label>
            <input 
              type="file" accept="image/*" 
              ref={fileInputRef} // Pasang ref
              onChange={handleFileChange} // Panggil fungsi handleFileChange
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Isi Artikel</label>
            <textarea required rows="10" value={content} onChange={(e) => setContent(e.target.value)} className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500"></textarea>
          </div>

          {/* Tombol Aksi (Diperbarui) */}
          <div className="pt-4 flex gap-3">
            <button type="submit" disabled={isLoading} className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-md transition-colors disabled:bg-gray-400">
              {isLoading ? "Menyimpan Perubahan..." : "Simpan Perubahan"}
            </button>
            {/* Tombol Batal Ganti Menjadi Link ke Dashboard */}
            <Link href="/dashboard" className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-3 px-8 rounded-md transition-colors">
              Batal
            </Link>
          </div>
        </form>
      </main>
    </div>
  );
}