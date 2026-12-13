import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Folioleaf · Study notebook",
  description:
    "Handwritten study notes organized by chapter and topic, with screenshots, code snippets and revision cards.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
