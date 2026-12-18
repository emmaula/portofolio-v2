import { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Toaster } from "@/components/ui/sonner"

const geistSans = Geist({
variable: "--font-sans",
subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "Emmaula Anggraeni Wijaya / Portofolio",
    template: "%s | Emmaula Anggraeni Wijaya",
  },
  description: "portofolio Emmaula Anggraeni Wijaya, siswa SMK calon Junior Web Developer di kelas Industri UBIG",
};


export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <Navbar />
        {children}
        <Footer />
        <Toaster pasition="top-center" />
      </body>

    </html>


  );
}