import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import LayoutWrapper from "@/components/Layout/LayoutWrapper";
import { Toaster } from 'react-hot-toast';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://rentra.io';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Rentra — Premium Car Rental & Fleet Management',
    template: '%s | Rentra',
  },
  description:
    'Rentra offers premium vehicle rentals across Pakistan. Book online, track your rental, and manage your fleet with the Rentra enterprise platform.',
  keywords: [
    'car rental Pakistan', 'vehicle rental Lahore', 'fleet management',
    'premium car hire', 'rent a car Karachi', 'Rentra',
  ],
  authors: [{ name: 'Rentra Global Ops' }],
  creator: 'Rentra',
  publisher: 'Rentra',
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    url: BASE_URL,
    siteName: 'Rentra',
    title: 'Rentra — Premium Car Rental & Fleet Management',
    description:
      'Book premium vehicles online. Real-time tracking, instant invoices, and full fleet management for Pakistan.',
    images: [
      {
        url: '/images/logo.png',
        width: 800,
        height: 600,
        alt: 'Rentra — Premium Car Rental',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Rentra — Premium Car Rental',
    description: 'Book premium vehicles online across Pakistan.',
    images: ['/images/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: '/images/logo.png',
    apple: '/images/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-rentra-gray`}>
        <AuthProvider>
          <Toaster position="top-right" />
          <LayoutWrapper>
            {children}
          </LayoutWrapper>
        </AuthProvider>
      </body>
    </html>
  );
}
