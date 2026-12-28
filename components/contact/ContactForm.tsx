"use client";

import { useRef, useState, type FormEvent } from "react";

import Link from "next/link";

import {
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  UserRound,
  Mail,
  Phone,
  Package,
  MessageSquare,
  ChevronDown,
  ShieldCheck,
  RotateCcw,
  ArrowUpRight,
} from "lucide-react";

import {
  contactSubjects,
  validateContact,
  type ContactPayload,
  type ContactErrors,
} from "@/lib/validations/contact.schema";

import {
  submitContact,
  isContactConfigured,
  getContactErrorMessage,
} from "@/services/contact.service";

// ==========================================
// INITIAL FORM
// ==========================================

const initialForm: ContactPayload = {
  name: "",
  email: "",
  phone: "",
  orderId: "",
  subject: "",
  message: "",
};

// ==========================================
// FORM FIELD CONFIGURATION
// ==========================================

const fields = [
  {
    name: "name",
    label: "Full Name",
    type: "text",
    placeholder: "Enter your full name",
    maxLength: 100,
    autoComplete: "name",
    icon: UserRound,
    required: true,
  },
  {
    name: "email",
    label: "Email Address",
    type: "email",
    placeholder: "Enter your email",
    maxLength: 254,
    autoComplete: "email",
    icon: Mail,
    required: true,
  },
  {
    name: "phone",
    label: "Mobile Number",
    type: "tel",
    placeholder: "10-digit mobile number",
    maxLength: 10,
    autoComplete: "tel-national",
    icon: Phone,
    required: false,
  },
  {
    name: "orderId",
    label: "Order ID",
    type: "text",
    placeholder: "Enter order ID",
    maxLength: 100,
    autoComplete: "off",
    icon: Package,
    required: false,
  },
] as const;

// ==========================================
// COMMON INPUT STYLE
// ==========================================

const inputClass = `
  min-h-11 w-full
  rounded-lg border
  bg-[#FCFBF9]
  py-3 text-sm
  text-[#171717]
  outline-none
  transition-all duration-200
  placeholder:text-[#A39D96]
  focus:border-[#B89555]
  focus:bg-white
  focus:ring-2
  focus:ring-[#B89555]/10
  disabled:cursor-not-allowed
  disabled:opacity-60
`;

const labelClass = `
  mb-2 block
  text-xs font-semibold
  text-[#292929]
`;

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ContactForm() {
  const [form, setForm] = useState<ContactPayload>(initialForm);

  const [errors, setErrors] = useState<ContactErrors>({});

  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState("");

  const [error, setError] = useState("");

  const submitting = useRef(false);

  const configured = isContactConfigured();

  // ========================================
  // UPDATE FORM FIELD
  // ========================================

  function updateField(field: keyof ContactPayload, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setError("");
    setSuccess("");
  }

  // ========================================
  // SUBMIT CONTACT FORM
  // ========================================

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting.current || !configured) {
      return;
    }

    setError("");
    setSuccess("");

    const validation = validateContact(form);

    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    submitting.current = true;

    setLoading(true);

    try {
      const response = await submitContact(form);

      setSuccess(
        response.message || "Your message has been submitted successfully.",
      );

      setForm({ ...initialForm });

      setErrors({});
    } catch (err) {
      setError(getContactErrorMessage(err));
    } finally {
      submitting.current = false;

      setLoading(false);
    }
  }

  // ========================================
  // RESET FORM
  // ========================================

  function handleReset() {
    if (submitting.current) return;

    setForm({ ...initialForm });

    setErrors({});

    setError("");

    setSuccess("");
  }

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <section
      id="contact-form"
      aria-labelledby="contact-form-heading"
      className="
        relative min-w-0
        scroll-mt-28
        overflow-hidden
        rounded-2xl
        border border-[#DED9D3]
        bg-white
        shadow-sm
      "
    >
      {/* ===================================
          PREMIUM TOP ACCENT
      =================================== */}

      <div
        aria-hidden="true"
        className="
          h-1 w-full
          bg-gradient-to-r
          from-[#800020]
          via-[#D4AF37]
          to-[#800020]
        "
      />

      <div className="p-4 sm:p-6 lg:p-7">
        {/* =================================
            FORM HEADER
        ================================= */}

        <div className="mb-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="mb-3 flex items-center gap-2.5">
                <span className="h-px w-7 bg-[#B89555]" />

                <p
                  className="
                    text-[10px]
                    font-semibold uppercase
                    tracking-[0.24em]
                    text-[#A67C32]
                  "
                >
                  Write to Us
                </p>
              </div>

              <h2
                id="contact-form-heading"
                className="
                  font-serif text-2xl
                  leading-tight
                  text-[#171717]
                  sm:text-3xl
                "
              >
                Send Us a Message
              </h2>
            </div>

            <div
              className="
                hidden h-12 w-12 shrink-0
                items-center justify-center
                rounded-xl
                border border-[#E9DCC5]
                bg-[#F7F1E5]
                text-[#A67C32]
                sm:flex
              "
            >
              <MessageSquare size={23} strokeWidth={1.5} />
            </div>
          </div>

          <p className="mt-3 max-w-lg text-sm leading-6 text-[#77716B]">
            Have a question or need assistance? Share your details below and let
            us know how we can help.
          </p>

          <div className="mt-5 h-px bg-[#EEE9E2]" />
        </div>

        {/* =================================
            SERVICE UNAVAILABLE
        ================================= */}

        {!configured && (
          <div
            role="status"
            className="
              mb-5 flex items-start
              gap-3 rounded-lg
              border border-amber-200
              bg-amber-50 p-3.5
            "
          >
            <AlertCircle size={19} className="mt-0.5 shrink-0 text-amber-700" />

            <div className="min-w-0">
              <p className="text-sm font-semibold text-amber-800">
                Online Enquiry Unavailable
              </p>

              <p className="mt-1 text-xs leading-5 text-amber-700">
                Online enquiry submission is currently unavailable. Please use
                our available WhatsApp, phone or email contact options.
              </p>
            </div>
          </div>
        )}

        {/* =================================
            SUCCESS MESSAGE
        ================================= */}

        {success && (
          <div
            role="status"
            className="
              mb-5 flex items-start
              gap-3 rounded-lg
              border border-emerald-200
              bg-emerald-50 p-4
            "
          >
            <CheckCircle2 size={22} className="shrink-0 text-emerald-600" />

            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-emerald-800">
                Message Submitted
              </h3>

              <p className="mt-1 break-words text-xs leading-5 text-emerald-700">
                {success}
              </p>
            </div>
          </div>
        )}

        {/* =================================
            ERROR MESSAGE
        ================================= */}

        {error && (
          <div
            role="alert"
            className="
              mb-5 flex items-start
              gap-3 rounded-lg
              border border-red-200
              bg-red-50 p-3.5
            "
          >
            <AlertCircle size={20} className="shrink-0 text-red-600" />

            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-red-700">
                Unable to Send Message
              </h3>

              <p className="mt-1 break-words text-xs leading-5 text-red-600">
                {error}
              </p>
            </div>
          </div>
        )}

        {/* =================================
            CONTACT FORM
        ================================= */}

        <form onSubmit={handleSubmit} noValidate aria-busy={loading}>
          <fieldset
            disabled={loading || !configured}
            className="min-w-0 space-y-5"
          >
            {/* =============================
                PERSONAL INFORMATION
            ============================= */}

            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              {fields.map((field) => {
                const Icon = field.icon;

                const fieldError = errors[field.name];

                return (
                  <div key={field.name} className="min-w-0">
                    <label
                      htmlFor={`contact-${field.name}`}
                      className={labelClass}
                    >
                      {field.label}

                      {field.required ? (
                        <span className="ml-1 text-[#800020]">*</span>
                      ) : (
                        <span className="ml-1 font-normal text-[#99918A]">
                          (Optional)
                        </span>
                      )}
                    </label>

                    <div className="relative">
                      <Icon
                        size={17}
                        strokeWidth={1.7}
                        aria-hidden="true"
                        className="
                          pointer-events-none
                          absolute left-3
                          top-1/2
                          -translate-y-1/2
                          text-[#A67C32]
                        "
                      />

                      <input
                        id={`contact-${field.name}`}
                        name={field.name}
                        type={field.type}
                        value={form[field.name]}
                        placeholder={field.placeholder}
                        maxLength={field.maxLength}
                        autoComplete={field.autoComplete}
                        required={field.required}
                        inputMode={
                          field.name === "phone" ? "numeric" : undefined
                        }
                        aria-invalid={Boolean(fieldError)}
                        aria-describedby={
                          fieldError ? `contact-${field.name}-error` : undefined
                        }
                        onChange={(event) =>
                          updateField(
                            field.name,
                            field.name === "phone"
                              ? event.target.value
                                  .replace(/\D/g, "")
                                  .slice(0, 10)
                              : event.target.value,
                          )
                        }
                        className={`
                          ${inputClass}
                          pl-10 pr-3
                          ${fieldError ? "border-red-500" : "border-[#DED9D3]"}
                        `}
                      />
                    </div>

                    {fieldError && (
                      <p
                        id={`contact-${field.name}-error`}
                        className="mt-1.5 text-xs text-red-600"
                      >
                        {fieldError}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* =============================
                ENQUIRY TYPE
            ============================= */}

            <div className="min-w-0">
              <label htmlFor="contact-subject" className={labelClass}>
                How Can We Help You?
                <span className="ml-1 text-[#800020]">*</span>
              </label>

              <div className="relative">
                <MessageSquare
                  size={17}
                  strokeWidth={1.7}
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute left-3
                    top-1/2
                    -translate-y-1/2
                    text-[#A67C32]
                  "
                />

                <select
                  id="contact-subject"
                  name="subject"
                  value={form.subject}
                  required
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={
                    errors.subject ? "contact-subject-error" : undefined
                  }
                  onChange={(event) =>
                    updateField("subject", event.target.value)
                  }
                  className={`
                    ${inputClass}
                    cursor-pointer appearance-none
                    pl-10 pr-10
                    ${errors.subject ? "border-red-500" : "border-[#DED9D3]"}
                  `}
                >
                  <option value="">Select your enquiry type</option>

                  {contactSubjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={16}
                  aria-hidden="true"
                  className="
                    pointer-events-none
                    absolute right-3
                    top-1/2
                    -translate-y-1/2
                    text-[#77716B]
                  "
                />
              </div>

              {errors.subject && (
                <p
                  id="contact-subject-error"
                  className="mt-1.5 text-xs text-red-600"
                >
                  {errors.subject}
                </p>
              )}
            </div>

            {/* =============================
                MESSAGE FIELD
            ============================= */}

            <div className="min-w-0">
              <label htmlFor="contact-message" className={labelClass}>
                Your Message
                <span className="ml-1 text-[#800020]">*</span>
              </label>

              <textarea
                id="contact-message"
                name="message"
                value={form.message}
                rows={5}
                required
                maxLength={2000}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={
                  errors.message
                    ? "contact-message-error contact-message-count"
                    : "contact-message-count"
                }
                placeholder="Tell us about your question or how we can assist you..."
                onChange={(event) => updateField("message", event.target.value)}
                className={`
                  ${inputClass}
                  min-h-[130px]
                  resize-y px-3.5
                  leading-6
                  ${errors.message ? "border-red-500" : "border-[#DED9D3]"}
                `}
              />

              <div className="mt-1.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {errors.message && (
                    <p
                      id="contact-message-error"
                      className="text-xs text-red-600"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <span
                  id="contact-message-count"
                  className={`
                    shrink-0 text-[11px]
                    tabular-nums
                    ${
                      form.message.length >= 1900
                        ? "text-amber-700"
                        : "text-[#99918A]"
                    }
                  `}
                >
                  {form.message.length} / 2000
                </span>
              </div>
            </div>

            {/* =============================
                PRIVACY INFORMATION
            ============================= */}

            <div
              className="
                flex items-start gap-3
                rounded-lg
                border border-[#EAE3D7]
                bg-[#FAF7F1]
                p-3.5
              "
            >
              <ShieldCheck
                size={21}
                strokeWidth={1.7}
                className="mt-0.5 shrink-0 text-[#A67C32]"
              />

              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#292929]">
                  Your Privacy Matters
                </p>

                <p className="mt-1 text-[11px] leading-5 text-[#77716B]">
                  Please do not include passwords, OTPs or payment card details
                  in your message. Read our{" "}
                  <Link
                    href="/privacy-policy"
                    className="
                      inline-flex items-center
                      gap-0.5 font-semibold
                      text-[#800020]
                      hover:underline
                    "
                  >
                    Privacy Policy
                    <ArrowUpRight size={11} />
                  </Link>
                  .
                </p>
              </div>
            </div>

            {/* =============================
                FORM ACTION BUTTONS
            ============================= */}

            <div className="flex flex-col gap-3 sm:flex-row">
              {/* SEND MESSAGE */}

              <button
                type="submit"
                disabled={loading || !configured}
                className="
                  group relative
                  flex min-h-12 flex-1
                  items-center justify-center
                  gap-2.5 overflow-hidden
                  rounded-lg
                  bg-gradient-to-r
                  from-[#800020]
                  to-[#590016]
                  px-5 py-3
                  text-sm font-semibold
                  text-white
                  shadow-sm
                  transition-all duration-300
                  hover:shadow-md
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#D4AF37]
                  focus-visible:ring-offset-2
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Sending Message...
                  </>
                ) : (
                  <>
                    <Send size={17} strokeWidth={1.8} />
                    Send Message
                    <ArrowUpRight
                      size={15}
                      className="
                        ml-1 text-[#D4AF37]
                        transition-transform
                        duration-300
                        group-hover:-translate-y-0.5
                        group-hover:translate-x-0.5
                      "
                    />
                  </>
                )}
              </button>

              {/* RESET BUTTON */}

              <button
                type="button"
                onClick={handleReset}
                disabled={loading}
                className="
                  flex min-h-12
                  items-center justify-center
                  gap-2 rounded-lg
                  border border-[#DED9D3]
                  bg-white px-5 py-3
                  text-sm font-medium
                  text-[#77716B]
                  transition-all duration-200
                  hover:border-[#B89555]
                  hover:bg-[#F5F1EC]
                  hover:text-[#800020]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#B89555]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                <RotateCcw size={15} />
                Reset
              </button>
            </div>
          </fieldset>
        </form>

        {/* =================================
            REQUIRED FIELD INFORMATION
        ================================= */}

        <div className="mt-5 border-t border-[#EEE9E2] pt-4">
          <p className="text-[11px] leading-5 text-[#99918A]">
            Fields marked with{" "}
            <span className="font-semibold text-[#800020]">*</span> are
            required.
          </p>
        </div>
      </div>
    </section>
  );
}
