import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const authOptions = {
  // WAJIB DITAMBAHKAN: Memaksa NextAuth menggunakan strategi JWT untuk semua login
  session: {
    strategy: "jwt",
  },
  providers: [
    // 1. PROVIDER GOOGLE
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    
    // 2. PROVIDER MANUAL
    CredentialsProvider({
      name: "Manual Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          const res = await fetch("https://api.aksarasa.com/api/auth/login-manual", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
            }),
          });
          
          const user = await res.json();
          
          if (res.ok && user) {
            console.log("✅ [AUTHORIZE] Data dari Backend:", user);
            return user; // Berisi {id, name, email, role}
          }
          return null;
        } catch (error) {
          console.error("Gagal koneksi ke backend", error);
          return null;
        }
      }
    })
  ],
  
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        try {
          const res = await fetch("https://api.aksarasa.com/api/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: user.name,
              email: user.email,
              google_id: account.providerAccountId,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            user.role = data.user.role; 
            user.id = data.user.id; // Menyimpan ID dari database jika login pakai Google
            return true;
          }
          return false;
        } catch (error) {
          return false;
        }
      }
      return true; 
    },
    
    async jwt({ token, user }) {
      // 'user' hanya tersedia saat pertama kali login
      if (user) {
        token.role = user.role;
        token.id = user.id; // 👈 KITA TAMBAHKAN ID KE DALAM TOKEN DI SINI
        console.log("📝 [JWT] Menyimpan role dan id ke token:", token.role, token.id);
      }
      return token;
    },
    
    async session({ session, token }) {
      if (session.user) {
        // Pindahkan role dan id dari token ke session browser
        session.user.role = token.role;
        session.user.id = token.id; // 👈 KITA BERIKAN ID KE BROWSER DI SINI
      }
      return session;
    }
  }
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };