import type { Metadata } from "next";
import type { ReactNode } from "react";

// The site itself is the static page in public/. This layout only wraps the "not found" page.
export const metadata: Metadata = {
  title: "Page not found | Sapienza Systems",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
