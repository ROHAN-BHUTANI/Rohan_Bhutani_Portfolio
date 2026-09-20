import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rohan Bhutani",
  description:
    "Rohan Bhutani — Computer Science Engineering undergraduate. Software engineering, cloud, and applied AI/ML.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-ink-950 text-white antialiased selection:bg-accent/30">
        {children}
      </body>
    </html>
  );
}
