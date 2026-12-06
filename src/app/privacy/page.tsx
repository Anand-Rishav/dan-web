import type { Metadata } from "next";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How DAN SERVICES collects, uses, and protects information submitted through this website.",
};

export default function PrivacyPage() {
  return (
    <PageShell>
      <main className="legal" data-tone="light">
        <article>
          <h1>Privacy Policy</h1>
          <p>Last updated: October 2026</p>

          <div>
            <p>
              DAN SERVICES (&quot;we&quot;, &quot;us&quot;) collects only the
              information you voluntarily submit through our brand intake and
              creator application forms: your name, email address, company or
              channel details, campaign parameters, and any links you provide.
              We use this information solely to respond to your inquiry, match
              brands with creators, and operate our agency services.
            </p>
            <p>
              We do not sell your personal information. Information may be
              processed by trusted service providers (such as our database,
              email, and team-communication vendors) strictly to deliver and
              follow up on your request. We retain submissions for as long as
              needed to serve the underlying business relationship, after which
              they are deleted.
            </p>
            <p>
              You may request access to, correction of, or deletion of your
              personal data at any time by emailing
              <a href="mailto:info@danservices.in">info@danservices.in</a>.
            </p>
          </div>
        </article>
      </main>
    </PageShell>
  );
}
