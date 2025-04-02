import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
});



export const metadata: Metadata = {
  title: "BnBudget",
  description: "Cheap Travels",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${poppins.variable} min-h-screen flex flex-col bg-zinc-800 text-white`}>
        <Header />
        <div className="min-h-screen">
            {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
