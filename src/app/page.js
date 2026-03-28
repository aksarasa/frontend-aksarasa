import Link from 'next/link';

// Fungsi untuk mengambil semua data berita dari Backend Node.js
async function getPosts() {
  try {
    const res = await fetch('https://api.aksarasa.com/api/posts', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("Gagal mengambil data:", error);
    return [];
  }
}

// 1. 👈 FUNGSI BARU: Mengambil data iklan yang statusnya AKTIF
async function getAds() {
  try {
    const res = await fetch('https://api.aksarasa.com/api/ads/active', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch (error) {
    console.error("Gagal mengambil data iklan:", error);
    return [];
  }
}

export default async function Beranda() {
  // Ambil data berita dan iklan secara bersamaan di server
  const posts = await getPosts();
  const ads = await getAds(); 

  // 2. 👈 FILTER IKLAN: Cari iklan yang posisinya untuk 'header'
  const headerAd = ads.find(ad => ad.position === 'header');

  // Jika belum ada berita sama sekali
  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <h2 className="text-2xl font-bold text-gray-600 mb-4">Belum ada berita.</h2>
        <Link href="/dashboard/tulis" className="text-blue-600 hover:underline">
          Mulai tulis berita pertamamu!
        </Link>
      </div>
    );
  }

  // Pisahkan berita pertama untuk Headline, sisanya untuk list bawah
  const headline = posts[0];
  const otherPosts = posts.slice(1);

  return (
    <div className="space-y-12">
      
      {/* ========================================== */}
      {/* 3. 👈 SECTION IKLAN HEADER (Muncul kalau ada)*/}
      {/* ========================================== */}
      {headerAd && (
        <div className="flex justify-center w-full mb-2">
          <a href={headerAd.link_url} target="_blank" rel="noopener noreferrer" className="block w-full text-center group">
            <span className="text-[10px] text-gray-400 uppercase tracking-widest block mb-2">- Advertisement -</span>
            <div className="relative inline-block w-full">
              <img 
                src={`https://api.aksarasa.com${headerAd.image_path}`} 
                alt={headerAd.title} 
                className="w-full h-auto max-h-[120px] md:max-h-[200px] object-cover rounded-xl shadow-sm border border-gray-200 group-hover:shadow-md group-hover:opacity-95 transition-all duration-300"
              />
            </div>
          </a>
        </div>
      )}

      {/* SECTION 1: HEADLINE NEWS (Berita Utama Paling Atas) */}
      <section>
        <h2 className="text-2xl font-extrabold mb-6 border-b-4 border-blue-900 inline-block pb-2 uppercase">
          Headline News
        </h2>
        
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 flex flex-col md:flex-row hover:shadow-lg transition-shadow">
          {/* Gambar Headline */}
          <div className="md:w-2/3 h-64 md:h-[450px] relative bg-gray-200">
            {headline.file_path ? (
              <img 
                src={`https://api.aksarasa.com${headline.file_path}`} 
                alt={headline.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500 font-medium">
                Tidak ada gambar utama
              </div>
            )}
          </div>
          
          {/* Teks Headline */}
          <div className="md:w-1/3 p-6 flex flex-col justify-center bg-blue-900 text-white">
            <span className="bg-yellow-400 text-blue-900 text-xs font-bold px-3 py-1 rounded-full w-max mb-4 uppercase">
              {headline.category || 'Umum'}
            </span>
            <Link href={`/berita/${headline.id}`} className="hover:text-yellow-300 transition-colors">
              <h3 className="text-3xl md:text-4xl font-extrabold mb-4 leading-tight">
                {headline.title}
              </h3>
            </Link>
            <p className="text-blue-100 line-clamp-3 mb-6 text-lg">
              {headline.content}
            </p>
            <div className="text-sm text-blue-300 font-medium border-t border-blue-700 pt-4">
              Oleh: {headline.author || 'Tim Redaksi'}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: BERITA TERKINI (List Berita di Bawah Headline) */}
      {otherPosts.length > 0 && (
        <section>
          <h2 className="text-2xl font-extrabold mb-6 border-b-4 border-blue-900 inline-block pb-2 uppercase">
            Berita Terkini
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {otherPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden flex flex-col sm:flex-row hover:shadow-md transition-shadow">
                
                {/* Gambar Thumbnail */}
                <div className="sm:w-2/5 h-48 sm:h-auto relative bg-gray-200 shrink-0">
                  {post.file_path ? (
                    <img 
                      src={`https://api.aksarasa.com${post.file_path}`} 
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                      Tidak ada gambar
                    </div>
                  )}
                </div>
                
                {/* Teks List Berita */}
                <div className="p-4 flex flex-col justify-between">
                  <div>
                    <span className="text-xs font-bold text-blue-600 uppercase mb-2 block">
                      {post.category || 'Umum'}
                    </span>
                    <Link href={`/berita/${post.id}`} className="hover:text-blue-700 transition-colors">
                      <h3 className="text-lg font-bold mb-2 leading-snug line-clamp-2 text-gray-900">
                        {post.title}
                      </h3>
                    </Link>
                    <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                      {post.content}
                    </p>
                  </div>
                  <div className="text-xs text-gray-500 font-medium">
                    Oleh {post.author || 'Member'}
                  </div>
                </div>
                
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}