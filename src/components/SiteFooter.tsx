"use client";

import Link from "next/link";
import Image from "next/image";
import { Snow, Wordmark } from "./Editorial";
import { useLeadModals } from "./LeadModalProvider";

export default function SiteFooter() {
  const { openBrandModal, openCreatorModal } = useLeadModals();
  return (
    <footer data-tone="night" id="footer">
      <div className="finale">
        <Image
          alt=""
          className="backrange"
          src="/alpine/ridge.webp"
          fill
          sizes="100vw"
        />
        <Image
          alt=""
          className="last-light"
          src="/alpine/lodge.webp"
          fill
          sizes="100vw"
        />
        <Snow />
        <p data-reveal>
          Your next campaign. <em>Starts here.</em>
        </p>
      </div>
      <div className="footer-inner">
        <div className="footer-grid">
          <div>
            <Wordmark />
            <p>
              Influencer marketing across YouTube, Instagram, X and LinkedIn.
            </p>
            <a href="mailto:info@danservices.in">info@danservices.in</a>
          </div>
          <div>
            <h2 className="micro">Agency</h2>
            <Link href="/about">About DAN Services</Link>
            <Link href="/services">Services</Link>
            <Link href="/case-studies">Case studies</Link>
            <Link href="/talent-roster">Talent roster</Link>
          </div>
          <div>
            <h2 className="micro">Work with us</h2>
            <button onClick={() => openBrandModal()}>Launch Campaign</button>
            <button onClick={openCreatorModal}>Apply as Creator</button>
            <Link href="/roi-calculator">ROI calculator</Link>
          </div>
          <div>
            <h2 className="micro">Legal</h2>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms of Agency Engagement</Link>
            <Link href="/ftc-disclosure">FTC Compliance Disclosure</Link>
          </div>
        </div>
        <div className="copyright">
          <p>© 2026 DAN SERVICES LLC. All rights reserved.</p>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
