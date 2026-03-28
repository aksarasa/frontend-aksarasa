import "./globals.css";
import Navbar from "@/components/Navbar";
import AuthProvider from "@/components/AuthProvider"; // Panggil AuthProvider

export const metadata = {
  title: "BeritaKu - Portal Berita & Artikel Terkini",
  description: "Website portal berita referensi dan artikel member",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="bg-gray-50 text-gray-900">
        <AuthProvider> {/* Bungkus dengan AuthProvider */}
          <Navbar />
          <main className="container mx-auto px-4 py-6">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}