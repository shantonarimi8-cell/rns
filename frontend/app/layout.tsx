import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "./cart-context";
import Navbar from "./components/Navbar";

export const metadata: Metadata = {
  title: "RNS",
  description: "RNS Fashion and Lifestyle Store",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Navbar />
          {children}
        </CartProvider>
      </body>
    </html>
  );
}