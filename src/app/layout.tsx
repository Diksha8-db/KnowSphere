import type { Metadata } from "next";
import ClientToastContainer from "./components/ClientToastContainer";
import "./globals.css";

export const metadata: Metadata = {
  title: "KnowSphere",
  description: "Your smart tech companion — powered by real-time knowledge",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ClientToastContainer/>
        {children}
      </body>
    </html>
  );
}
