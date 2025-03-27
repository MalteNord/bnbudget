import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

export const poppins = Poppins({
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
    <html lang="en">
      <body className={`${poppins.variable}`}>
        <Header />
        {children}
      </body>
    </html>
  );
}
