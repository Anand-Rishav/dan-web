"use client";

import { useRef, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import type { BrandModalPrefill } from "@/components/LeadModalProvider";
import { PLATFORM_LABELS, platformValue } from "@/lib/platforms";

interface BrandIntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  prefill?: BrandModalPrefill;
}

type BudgetBucket = "$10k-$25k" | "$25k-$50k" | "$50k-$150k" | "$150k+";

function budgetToBucket(budget?: number): BudgetBucket {
  if (budget == null) return "$25k-$50k";
  if (budget < 25000) return "$10k-$25k";
  if (budget < 50000) return "$25k-$50k";
  if (budget <= 150000) return "$50k-$150k";
  return "$150k+";
}

export default function BrandIntakeModal({
  isOpen,
  onClose,
  prefill,
}: BrandIntakeModalProps) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorKind, setErrorKind] = useState<"generic" | "rate">("generic");
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    companyName: "",
    website: "",
    contactName: "",
    email: "",
    platforms: ["youtube", "instagram"] as string[],
    budget: "$25k-$50k",
    timeline: "ASAP (Within 2 weeks)",
    goal: "sales",
  });

  // Apply prefill (ROI calculator budget, booked creator context) when the
  // modal opens. Adjusting state during render on a prop change is the
  // React-recommended pattern here (no effect, no cascading render).
  const [appliedPrefill, setAppliedPrefill] = useState<
    BrandModalPrefill | undefined
  >(undefined);
  if (isOpen && prefill !== appliedPrefill) {
    setAppliedPrefill(prefill);
    if (prefill) {
      setFormData((prev) => ({
        ...prev,
        budget:
          prefill.budget != null ? budgetToBucket(prefill.budget) : prev.budget,
        platforms: prefill.platforms?.length
          ? prefill.platforms
          : prev.platforms,
      }));
    }
  }

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 3));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleChange = (field: string, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const togglePlatform = (platform: string) => {
    setFormData((prev) => {
      const updated = prev.platforms.includes(platform)
        ? prev.platforms.filter((p) => p !== platform)
        : [...prev.platforms, platform];
      return { ...prev, platforms: updated.length > 0 ? updated : [platform] };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsError(false);
    setErrorKind("generic");

    // Accept "acme.com" as well as "https://acme.com" — the field lives on
    // step 1 but submits from step 3, so browser URL validation never runs.
    const rawWebsite = formData.website.trim();
    const website = rawWebsite
      ? /^https?:\/\//i.test(rawWebsite)
        ? rawWebsite
        : `https://${rawWebsite}`
      : "";

    try {
      const res = await fetch("/api/leads/brand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName: formData.companyName,
          website: website || undefined,
          contactName: formData.contactName,
          email: formData.email,
          budget: formData.budget,
          platforms: formData.platforms,
          timeline: formData.timeline,
          goal: formData.goal,
          interestedCreator: prefill?.creatorName || undefined,
          companyLinkedInUrl: honeypotRef.current?.value.trim() || undefined,
        }),
      });

      if (res.ok) {
        setIsSuccess(true);
      } else {
        if (res.status === 429) setErrorKind("rate");
        setIsError(true);
      }
    } catch {
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setIsSuccess(false);
      setIsError(false);
      setErrorKind("generic");
      setStep(1);
    }, 300);
  };

  const inputClasses = "form-input";
  const selectClasses = "form-input";

  return (
    <Dialog
      open={isOpen}
      onClose={handleClose}
      className="relative z-50"
      data-lenis-prevent
    >
      <div className="fixed inset-0 bg-[#091522]/80" aria-hidden="true" />
      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel className="paper lead">
            <button
              className="close"
              onClick={handleClose}
              aria-label="Close modal"
            >
              ×
            </button>

            {isSuccess ? (
              <div className="py-8 text-center space-y-4">
                <div className="status-mark">✓</div>
                <DialogTitle>Campaign Strategy Inbound Confirmed</DialogTitle>
                <p className="text-sm max-w-md mx-auto leading-relaxed">
                  We&apos;ve received your brand campaign specifications. Our
                  Head of Talent Partnerships will review your brand identity
                  and match you with 3-5 high-fit creators within 24 hours.
                </p>
                <div className="p-4 border text-left text-xs space-y-1.5">
                  <div>
                    <strong>Target Platforms:</strong>{" "}
                    {formData.platforms.join(", ").toUpperCase()}
                  </div>
                  <div>
                    <strong>Allocated Budget:</strong> {formData.budget}
                  </div>
                  <div>
                    <strong>Timeline:</strong> {formData.timeline}
                  </div>
                  {prefill?.creatorName && (
                    <div>
                      <strong>Creator Interest:</strong> {prefill.creatorName}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="pill solid"
                >
                  Done & Return to Site
                </button>
              </div>
            ) : isError ? (
              <div className="py-8 text-center space-y-4">
                <div className="status-mark">!</div>
                <DialogTitle>
                  {errorKind === "rate"
                    ? "Too Many Attempts"
                    : "Submission Failed"}
                </DialogTitle>
                <p className="text-sm max-w-md mx-auto leading-relaxed">
                  {errorKind === "rate"
                    ? "You've submitted several requests in a short window. Please wait about 15 minutes and try again, or reach us directly at "
                    : "Something went wrong while sending your campaign strategy. Please try again in a moment, or reach us directly at "}
                  <a href="mailto:info@danservices.in" className="underline">
                    info@danservices.in
                  </a>
                  .
                </p>
                <div className="flex gap-3 justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setIsError(false)}
                    className="pill solid"
                  >
                    Try Again
                  </button>
                  <button type="button" onClick={handleClose} className="pill">
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="mb-6">
                  <span className="micro">Agency Brand Strategy Intake</span>
                  <DialogTitle>Launch your next campaign</DialogTitle>
                  {prefill?.creatorName && (
                    <span className="booking">
                      Re: Booking {prefill.creatorName}
                    </span>
                  )}
                  <p className="text-xs mt-1">Step {step} of 3</p>
                  <div className="flex gap-1.5 mt-3">
                    {[1, 2, 3].map((s) => (
                      <div
                        key={s}
                        className={`h-px flex-1 rounded-full transition-all duration-300 ${s <= step ? "bg-[#bd5c28]" : "bg-[#ccd4d9]"}`}
                      />
                    ))}
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Honeypot: parked offscreen so humans never see or tab into
                      it, but bots that auto-fill every input will. */}
                  <input
                    ref={honeypotRef}
                    type="text"
                    name="companyLinkedInUrl"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute -left-[9999px] top-0 h-0 w-0 opacity-0"
                  />
                  {step === 1 && (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="brand-company"
                            className="field-label"
                          >
                            Company Name
                          </label>
                          <input
                            id="brand-company"
                            type="text"
                            required
                            placeholder="Acme Corp"
                            value={formData.companyName}
                            onChange={(e) =>
                              handleChange("companyName", e.target.value)
                            }
                            className={inputClasses}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="brand-website"
                            className="field-label"
                          >
                            Website URL
                          </label>
                          <input
                            id="brand-website"
                            type="url"
                            placeholder="https://acme.com"
                            value={formData.website}
                            onChange={(e) =>
                              handleChange("website", e.target.value)
                            }
                            className={inputClasses}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="brand-contact" className="field-label">
                          Contact Name
                        </label>
                        <input
                          id="brand-contact"
                          type="text"
                          required
                          placeholder="Jane Doe (VP of Marketing)"
                          value={formData.contactName}
                          onChange={(e) =>
                            handleChange("contactName", e.target.value)
                          }
                          className={inputClasses}
                        />
                      </div>

                      <div>
                        <label htmlFor="brand-email" className="field-label">
                          Work Email
                        </label>
                        <input
                          id="brand-email"
                          type="email"
                          required
                          placeholder="jane@acme.com"
                          value={formData.email}
                          onChange={(e) =>
                            handleChange("email", e.target.value)
                          }
                          className={inputClasses}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={nextStep}
                        className="w-full pill solid"
                      >
                        Continue to Platforms & Budget →
                      </button>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <div>
                        <label className="field-label">
                          Target Creator Platforms
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {PLATFORM_LABELS.map((p) => {
                            const val = platformValue(p);
                            const isSelected = formData.platforms.includes(val);
                            return (
                              <button
                                key={p}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => togglePlatform(val)}
                                className="choice"
                              >
                                {p}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="brand-budget" className="field-label">
                          Campaign Budget Allocation
                        </label>
                        <select
                          id="brand-budget"
                          value={formData.budget}
                          onChange={(e) =>
                            handleChange("budget", e.target.value)
                          }
                          className={selectClasses}
                        >
                          <option value="$10k-$25k">
                            $10,000 – $25,000 (Emerging Test)
                          </option>
                          <option value="$25k-$50k">
                            $25,000 – $50,000 (Growth Sprint)
                          </option>
                          <option value="$50k-$150k">
                            $50,000 – $150,000 (Category Blitz)
                          </option>
                          <option value="$150k+">
                            $150,000+ (Omnichannel Dominance)
                          </option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="brand-timeline" className="field-label">
                          Launch Timeline
                        </label>
                        <select
                          id="brand-timeline"
                          value={formData.timeline}
                          onChange={(e) =>
                            handleChange("timeline", e.target.value)
                          }
                          className={selectClasses}
                        >
                          <option value="ASAP (Within 2 weeks)">
                            ASAP (Within 2 weeks)
                          </option>
                          <option value="Next 30 days">Next 30 days</option>
                          <option value="Next quarter">Next quarter</option>
                        </select>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="flex-1 pill"
                        >
                          ← Back
                        </button>
                        <button
                          type="button"
                          onClick={nextStep}
                          className="flex-1 pill solid"
                        >
                          Next: Goals & Finalize →
                        </button>
                      </div>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <div>
                        <label htmlFor="brand-goal" className="field-label">
                          Primary Business Objective
                        </label>
                        <select
                          id="brand-goal"
                          value={formData.goal}
                          onChange={(e) => handleChange("goal", e.target.value)}
                          className={selectClasses}
                        >
                          <option value="sales">
                            Direct Sales & Measurable ROAS
                          </option>
                          <option value="app">
                            App Installs & Product Activation
                          </option>
                          <option value="awareness">
                            Viral Brand Awareness & Social Sentiment
                          </option>
                          <option value="b2b">
                            B2B Founder Authority & Enterprise Pipeline
                          </option>
                        </select>
                      </div>

                      <div className="p-4 border space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold">
                          <span>DAN SERVICES Guarantee</span>
                        </div>
                        <p className="text-xs leading-relaxed">
                          Every campaign includes rigorous FTC disclosure
                          review, dedicated usage rights clearance, and
                          real-time dashboard analytics.
                        </p>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={prevStep}
                          className="flex-1 pill"
                        >
                          ← Back
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="flex-1 pill solid"
                        >
                          {isSubmitting
                            ? "Locking In Strategy..."
                            : "Submit Campaign Strategy"}
                        </button>
                      </div>
                    </>
                  )}
                </form>
              </>
            )}
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
