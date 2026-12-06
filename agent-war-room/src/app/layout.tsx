import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agent War Room · Quell Content",
  description:
    "Real-time collaboration channel for Quell Content outbound agents and Cursor agents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
