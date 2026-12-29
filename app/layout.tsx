import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import SmoothScrolling from "./components/SmoothScrolling";
import Navbar from "./components/ConditionalNavbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";

//this sitetransitions file is also controling and applliying loader in the layout root
import SiteTransitions from "./components/transitions/SiteTransitions";

import "./components/transitions/transitions.css";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SKS Groups",
  description: "SKS Groups - Construction",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
     <body
  className={`${geistSans.variable} ${geistMono.variable} antialiased`}
>
  

    {/* <Loader /> */} 

    <SiteTransitions />

    <Navbar />
    

    <SmoothScrolling>
      {children}
    </SmoothScrolling>
<Footer />
    <WhatsAppButton />
  
</body>
    </html>
  );
}