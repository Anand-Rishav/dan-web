"use client";

import { useRef, useState } from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";

interface CreatorApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreatorApplicationModal({
  isOpen,
  onClose,
}: CreatorApplicationModalProps) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);
  const [errorKind, setErrorKind] = useState<"generic" | "rate">("generic");
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    location: "",
    youtube: "",
    instagram: "",
    x: "",
    linkedin: "",
    niche: "Tech & AI",
    audienceDemographics: "",
    mediaKitUrl: "",
  });

  const nextStep = () => setStep((prev) => Math.min(prev + 1, 3));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setIsError(false);
    setErrorKind("generic");

    try {
      const res = await fetch("/api/leads/creator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          location: formData.location || undefined,
          niche: formData.niche,
          mediaKitUrl: formData.mediaKitUrl || undefined,
          audienceDemographics: formData.audienceDemographics || undefined,
          personalWebsiteUrl: honeypotRef.current?.value.trim() || undefined,
          socialLinks: {
            youtube: formData.youtube || undefined,
            instagram: formData.instagram || undefined,
            twitter: formData.x || undefined,
            linkedin: formData.linkedin || undefined,
          },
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
                <DialogTitle>Creator Application Submitted</DialogTitle>
                <p className="text-sm max-w-md mx-auto leading-relaxed">
                  Welcome to the DAN SERVICES talent radar. Our creator
                  representation team reviews engagement metrics, brand safety
                  scores, and channel storytelling. If accepted, you will
                  receive brand deals matched to your niche.
                </p>
                <div className="p-4 border text-left text-xs space-y-1.5">
                  <div>
                    <strong>Applicant:</strong> {formData.fullName || "Creator"}
                  </div>
                  <div>
                    <strong>Selected Niche:</strong> {formData.niche}
                  </div>
                  <div>
                    <strong>Review Status:</strong> In Talent Queue (24-48 hrs)
                  </div>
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
                    ? "You've submitted several applications in a short window. Please wait about 15 minutes and try again, or reach us directly at "
                    : "Something went wrong while sending your application. Please try again in a moment, or reach us directly at "}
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
                  <span className="micro">Creator application</span>
                  <DialogTitle>Join our creator network</DialogTitle>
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
                    name="personalWebsiteUrl"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute -left-[9999px] top-0 h-0 w-0 opacity-0"
                  />
                  {step === 1 && (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="creator-name" className="field-label">
                            Full Legal / Creator Name
                          </label>
                          <input
                            id="creator-name"
                            type="text"
                            required
                            placeholder="Alex Rivers"
                            value={formData.fullName}
                            onChange={(e) =>
                              handleChange("fullName", e.target.value)
                            }
                            className={inputClasses}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="creator-email"
                            className="field-label"
                          >
                            Contact Email
                          </label>
                          <input
                            id="creator-email"
                            type="email"
                            required
                            placeholder="alex@creator.com"
                            value={formData.email}
                            onChange={(e) =>
                              handleChange("email", e.target.value)
                            }
                            className={inputClasses}
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="creator-location"
                          className="field-label"
                        >
                          Primary Location / Country
                        </label>
                        <input
                          id="creator-location"
                          type="text"
                          placeholder="Los Angeles, CA / United States"
                          value={formData.location}
                          onChange={(e) =>
                            handleChange("location", e.target.value)
                          }
                          className={inputClasses}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={nextStep}
                        className="w-full pill solid"
                      >
                        Continue to Channel Handles →
                      </button>
                    </>
                  )}

                  {step === 2 && (
                    <>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="creator-youtube"
                            className="field-label"
                          >
                            YouTube Channel URL
                          </label>
                          <input
                            id="creator-youtube"
                            type="text"
                            placeholder="https://youtube.com/@handle"
                            value={formData.youtube}
                            onChange={(e) =>
                              handleChange("youtube", e.target.value)
                            }
                            className={inputClasses}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="creator-instagram"
                            className="field-label"
                          >
                            Instagram Profile
                          </label>
                          <input
                            id="creator-instagram"
                            type="text"
                            placeholder="@handle"
                            value={formData.instagram}
                            onChange={(e) =>
                              handleChange("instagram", e.target.value)
                            }
                            className={inputClasses}
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="creator-x" className="field-label">
                            X / Twitter Handle
                          </label>
                          <input
                            id="creator-x"
                            type="text"
                            placeholder="@handle"
                            value={formData.x}
                            onChange={(e) => handleChange("x", e.target.value)}
                            className={inputClasses}
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="creator-linkedin"
                            className="field-label"
                          >
                            LinkedIn Profile (B2B Creators)
                          </label>
                          <input
                            id="creator-linkedin"
                            type="text"
                            placeholder="linkedin.com/in/handle"
                            value={formData.linkedin}
                            onChange={(e) =>
                              handleChange("linkedin", e.target.value)
                            }
                            className={inputClasses}
                          />
                        </div>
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
                          Next: Audience & Media Kit →
                        </button>
                      </div>
                    </>
                  )}

                  {step === 3 && (
                    <>
                      <div>
                        <label htmlFor="creator-niche" className="field-label">
                          Primary Niche
                        </label>
                        <select
                          id="creator-niche"
                          value={formData.niche}
                          onChange={(e) =>
                            handleChange("niche", e.target.value)
                          }
                          className={`${inputClasses} `}
                        >
                          <option value="Tech & AI">
                            Tech & Artificial Intelligence
                          </option>
                          <option value="Gaming & Esports">
                            Gaming & Esports
                          </option>
                          <option value="D2C & Lifestyle">
                            D2C, Fashion & Lifestyle
                          </option>
                          <option value="Finance & Web3">
                            Finance, Crypto & Macro
                          </option>
                          <option value="Fitness & Wellness">
                            Fitness, Biohacking & Wellness
                          </option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="creator-demo" className="field-label">
                          Audience Demographics & Geo
                        </label>
                        <textarea
                          id="creator-demo"
                          placeholder="e.g. 70% US/EU, 20-35 age bracket, high tech affinity"
                          value={formData.audienceDemographics}
                          onChange={(e) =>
                            handleChange("audienceDemographics", e.target.value)
                          }
                          className={`${inputClasses} resize-none`}
                          rows={2}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="creator-mediakit"
                          className="field-label"
                        >
                          Media Kit Link or Portfolio URL
                        </label>
                        <input
                          id="creator-mediakit"
                          type="url"
                          placeholder="https://drive.google.com/... or https://notion.site/..."
                          value={formData.mediaKitUrl}
                          onChange={(e) =>
                            handleChange("mediaKitUrl", e.target.value)
                          }
                          className={inputClasses}
                        />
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
                            ? "Submitting Portfolio..."
                            : "Submit Application"}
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
