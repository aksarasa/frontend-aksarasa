import Link from 'next/link';
import { notFound } from 'next/navigation';

// Fungsi untuk mengambil 1 data berita dari Backend (Kode Aa)
async function getPostDetail(id) {
  const res = await fetch(`https://api.aksarasa.com/api/posts/${id}`, { cache: 'no-store' });
  if (!res.ok) {
    return null; 
  }
  const data = await res.json();
  // Jaga-jaga kalau backend ngembaliin array
  return Array.isArray(data) ? data[0] : data;
}

// Fungsi tambahan dari Er untuk ngambil data iklan
async function getAds() {
  try {
    const res = await fetch('https://api.aksarasa.com/api/ads/active', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    return [];
  }
}

export default async function DetailBerita({ params }) {
  // Mendapatkan ID dari URL (Gaya Next.js 15 Aa yang super leres!)
  const id = (await params).id; 
  
  // Mengambil data berita dan iklan secara bersamaan
  const post = await getPostDetail(id);
  const ads = await getAds();

  if (!post) {
    notFound();
  }

  // Pisahkan iklan berdasarkan posisi
  const sidebarAd = ads.find(ad => ad.position === 'sidebar');
  const inContentAd = ads.find(ad => ad.is_active); // Ambil iklan apa saja untuk Interscroller

  // Format tanggal agar rapi
  const tanggalTayang = new Date(post.created_at).toLocaleDateString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  // FUNGSI INTERSCROLLER: Nyelipin iklan di tengah teks berita
  const renderContentWithAds = (text) => {
    if (!text) return null;
    
    // Pecah teks berdasarkan enter (baris baru)
    const paragraphs = text.split('\n');
    const insertIndex = Math.floor(paragraphs.length / 2) || 1; 

    // Selipkan penanda iklan kalau paragrafnya cukup panjang (minimal 3 baris)
    if (paragraphs.length > 2 && inContentAd) {
      paragraphs.splice(insertIndex, 0, "INTERSCROLLER_AD_SPACE");
    }

    return paragraphs.map((p, index) => {
      // BIKIN EFEK INTERSCROLLER DI SINI
      if (p === "INTERSCROLLER_AD_SPACE") {
        return (
          <div key="interscroller" className="my-10 relative h-[300px] w-full overflow-hidden rounded-xl shadow-inner group">
            {/* Background Gambar Iklan Parallax */}
            <div 
              className="absolute inset-0 bg-fixed bg-center bg-cover transition-transform duration-1000 group-hover:scale-105"
              style={{ backgroundImage: `url(https://api.aksarasa.com${inContentAd.image_path})` }}
            ></div>
            {/* Overlay Gelap */}
            <div className="absolute inset-0 bg-black bg-opacity-40 group-hover:bg-opacity-30 transition-all duration-500"></div>
            {/* Teks di Atas Iklan */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <span className="text-[10px] text-white font-bold bg-black bg-opacity-50 px-3 py-1 rounded-full uppercase tracking-widest mb-4">
                - Sponsored Content -
              </span>
              <div className="bg-white bg-opacity-95 p-5 rounded-lg shadow-xl max-w-sm w-full transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                <h4 className="text-lg font-extrabold text-gray-900 mb-3">{inContentAd.title}</h4>
                <a href={inContentAd.link_url} target="_blank" rel="noopener noreferrer" className="block bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors text-sm">
                  Kunjungi Sponsor
                </a>
              </div>
            </div>
          </div>
        );
      }
      // Tampilkan paragraf biasa dengan styling bawaan Aa
      return <p key={index} className="mb-4 min-h-[1rem]">{p}</p>;
    });
  };

  return (
    <div className="flex flex-col md:flex-row gap-8">
      
      {/* Kolom Kiri: Isi Artikel Utama (Lebar 75%) */}
      <div className="md:w-3/4">
        {/* Breadcrumb (Jejak Navigasi) */}
        <div className="text-sm text-gray-500 mb-4 flex gap-2 uppercase font-semibold">
          <Link href="/" className="hover:text-blue-700">Beranda</Link>
          <span>/</span>
          <span className="text-gray-800">{post.category || 'Umum'}</span>
        </div>

        {/* Judul Berita */}
        <h1 className="text-3xl md:text-4xl font-extrabold mb-4 text-gray-900 leading-tight">
          {post.title}
        </h1>

        {/* Info Penulis & Tanggal */}
        <div className="flex items-center gap-4 mb-6 text-sm text-gray-600 border-b border-gray-200 pb-4">
          <div className="font-bold text-blue-900">Oleh: {post.author || 'Tim Redaksi'}</div>
          <div>•</div>
          <div>{tanggalTayang}</div>
        </div>

        {/* Gambar Utama Berita (Sesuai kode Aa) */}
        <div className="bg-gray-300 w-full h-64 md:h-[400px] rounded-lg mb-6 flex items-center justify-center text-gray-500 overflow-hidden shadow-sm relative z-0">
          {post.file_path ? (
            <img 
              src={`https://api.aksarasa.com${post.file_path}`} 
              alt={post.title}
              className="w-full h-full object-cover relative z-0"
            />
          ) : (
            <span>Tidak ada gambar utama</span>
          )}
        </div>

        {/* Isi Teks Berita + Interscroller */}
        <div className="prose max-w-none text-gray-800 text-lg leading-relaxed">
          {renderContentWithAds(post.content)}
        </div>
      </div>

      {/* Kolom Kanan: Sidebar (Lebar 25%) */}
      <aside className="md:w-1/4">
        
        {/* Iklan Sidebar (Ditambahkan posisi sticky biar ikut nge-scroll) */}
        <div className="sticky top-6">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 border-b pb-1">Advertisement</h3>
          {sidebarAd ? (
            <a href={sidebarAd.link_url} target="_blank" rel="noopener noreferrer" className="block mb-6 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
              <img 
                src={`https://api.aksarasa.com${sidebarAd.image_path}`} 
                alt="Sponsor Sidebar"
                className="w-full h-auto object-cover"
              />
            </a>
          ) : (
            <div className="bg-gray-100 w-full h-64 mb-6 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-300 rounded-lg">
              <span className="font-semibold">Space Iklan</span>
              <span className="text-xs mt-1">Tersedia</span>
            </div>
          )}

          {/* Berita Terkait */}
          <div className="bg-white border border-gray-200 p-4 rounded-lg shadow-sm">
            <h3 className="font-bold text-lg mb-4 border-b border-gray-200 pb-2">Berita Terkait</h3>
            <p className="text-sm text-gray-500">Belum ada berita terkait saat ini.</p>
          </div>
        </div>

      </aside>

    </div>
  );
}