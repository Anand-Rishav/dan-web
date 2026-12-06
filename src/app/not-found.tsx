import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <PageShell>
      <main className="lost" data-tone="night">
        <p className="eyebrow">Error 404</p>
        <h1 className="display">This Campaign Didn&apos;t Convert.</h1>
        <p>We couldn’t find the page you were looking for.</p>
        <Link className="text-link" href="/">
          Return to Homepage →
        </Link>
        <Link className="text-link" href="/services">
          Explore Services →
        </Link>
      </main>
    </PageShell>
  );
}
