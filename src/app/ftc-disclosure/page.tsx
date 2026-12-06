import type { Metadata } from "next";
import PageShell from "@/components/PageShell";

export const metadata: Metadata = {
  title: "FTC Compliance Disclosure",
  description:
    "How DAN SERVICES ensures every creator campaign meets FTC endorsement disclosure requirements.",
};

export default function FtcDisclosurePage() {
  return (
    <PageShell>
      <main className="legal" data-tone="light">
        <article>
          <h1>FTC Compliance Disclosure</h1>
          <p>Last updated: October 2026</p>

          <div>
            <p>
              All campaigns orchestrated by DAN SERVICES are paid partnerships.
              Every piece of sponsored content produced through our network is
              required to carry a clear and conspicuous disclosure — such as
              &quot;#ad&quot;, &quot;Paid partnership&quot;, or the
              platform-native paid partnership label — in a form that audiences
              notice and understand before engaging with the content.
            </p>
            <p>
              Our compliance process includes contractual disclosure obligations
              for every creator, pre-publish creative review, and post-publish
              auditing. Content found without compliant disclosure is corrected
              or removed per our escalation policy with the sponsoring brand.
            </p>
            <p>
              Case studies and performance figures presented on this website
              reflect specific historical campaigns and should not be read as
              promises of future results. Concerns about any content in our
              network can be reported to{" "}
              <a href="mailto:info@danservices.in">info@danservices.in</a>.
            </p>
          </div>
        </article>
      </main>
    </PageShell>
  );
}
