import Link from "next/link";

import {
  ChevronRight,
  ShieldCheck,
  FileText,
  Truck,
  RotateCcw,
  Headphones,
  ArrowRight,
} from "lucide-react";

export interface PolicySection {
  id: string;
  title: string;
  paragraphs?: string[];
  points?: string[];
}

export interface PolicyLayoutProps {
  title: string;
  subtitle: string;
  type: "privacy" | "terms" | "shipping" | "return";
  sections: PolicySection[];
  updatedAt?: string;
}

const policyIcons = {
  privacy: ShieldCheck,
  terms: FileText,
  shipping: Truck,
  return: RotateCcw,
};

const policyLinks = [
  {
    type: "privacy",
    title: "Privacy Policy",
    href: "/privacy-policy",
  },
  {
    type: "terms",
    title: "Terms & Conditions",
    href: "/terms-conditions",
  },
  {
    type: "shipping",
    title: "Shipping Policy",
    href: "/shipping-policy",
  },
  {
    type: "return",
    title: "Return & Refund Policy",
    href: "/return-policy",
  },
];

export default function PolicyLayout({
  title,
  subtitle,
  type,
  sections,
  updatedAt,
}: PolicyLayoutProps) {
  const Icon = policyIcons[type];

  return (
    <div className="min-h-screen bg-[#F5F1EC] text-[#171717]">

      {/* Breadcrumb */}

      <div className="border-b border-[#DED9D3] bg-white print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-4 text-sm sm:px-6">

          <Link
            href="/"
            className="text-gray-500 hover:text-[#800020]"
          >
            Home
          </Link>

          <ChevronRight size={15} />

          <span className="font-medium text-[#800020]">
            {title}
          </span>

        </div>
      </div>

      {/* Hero */}

      <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#28000B] via-[#590016] to-[#800020] px-4 py-14 text-center text-white sm:py-20 print:bg-white print:text-black">

        <div className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border border-[#D4AF37]/20 print:hidden" />

        <div className="pointer-events-none absolute -bottom-28 -left-28 h-80 w-80 rounded-full border border-[#D4AF37]/20 print:hidden" />

        <Icon
          size={48}
          className="mx-auto mb-5 text-[#D4AF37] print:hidden"
        />

        <p className="text-xs font-semibold tracking-[0.25em] text-[#D4AF37]">
          RUBY WATCH POLICIES
        </p>

        <h1 className="mt-4 font-serif text-4xl sm:text-6xl">
          {title}
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 opacity-80 sm:text-base">
          {subtitle}
        </p>

        {updatedAt && (
          <p className="mt-5 text-xs opacity-70">
            Last Updated: {updatedAt}
          </p>
        )}

      </section>

      {/* Main Layout */}

      <div className="mx-auto grid max-w-7xl items-start gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8 lg:py-16 print:block print:p-0">

        {/* Sidebar */}

        <aside className="space-y-5 lg:sticky lg:top-28 print:hidden">

          <div className="rounded-xl border border-[#DED9D3] bg-white p-5">

            <h2 className="mb-4 text-lg font-semibold">
              Table of Contents
            </h2>

            <nav
              aria-label="Policy contents"
              className="max-h-[380px] space-y-1 overflow-y-auto"
            >

              {sections.map((section, index) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 transition hover:bg-[#F5F1EC] hover:text-[#800020]"
                >
                  <span className="font-semibold text-[#800020]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {section.title}
                </a>
              ))}

            </nav>

          </div>

          <div className="rounded-xl border border-[#DED9D3] bg-white p-5">

            <h2 className="mb-4 text-lg font-semibold">
              Our Policies
            </h2>

            <nav aria-label="Other policies" className="space-y-2">

              {policyLinks.map((policy) => (
                <Link
                  key={policy.type}
                  href={policy.href}
                  aria-current={
                    type === policy.type ? "page" : undefined
                  }
                  className={`flex items-center justify-between gap-2 rounded-lg px-3 py-3 text-sm transition ${
                    type === policy.type
                      ? "bg-[#800020] font-medium text-white"
                      : "text-gray-600 hover:bg-[#F5F1EC] hover:text-[#800020]"
                  }`}
                >
                  {policy.title}

                  <ChevronRight size={15} />

                </Link>
              ))}

            </nav>

          </div>

        </aside>

        {/* Policy Content */}

        <article className="min-w-0 rounded-2xl border border-[#DED9D3] bg-white p-5 shadow-sm sm:p-8 lg:p-10 print:border-0 print:p-0 print:shadow-none">

          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-36 border-b border-[#DED9D3] py-8 first:pt-0 last:border-0 last:pb-0"
            >

              <div className="mb-5 flex items-start gap-3">

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F5F1EC] text-sm font-bold text-[#800020]">

                  {String(index + 1).padStart(2, "0")}

                </span>

                <h2 className="pt-1 font-serif text-xl font-semibold sm:text-2xl">
                  {section.title}
                </h2>

              </div>

              <div className="space-y-4 text-sm leading-8 text-gray-600 sm:text-base">

                {section.paragraphs?.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}

                {section.points && (
                  <ul className="space-y-3">

                    {section.points.map((point, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3"
                      >
                        <span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-[#800020]" />

                        <span>{point}</span>

                      </li>
                    ))}

                  </ul>
                )}

              </div>

            </section>
          ))}

        </article>

      </div>

      {/* Customer Support */}

      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 print:hidden">

        <div className="rounded-2xl bg-gradient-to-r from-[#28000B] to-[#800020] px-5 py-12 text-center text-white">

          <Headphones
            size={38}
            className="mx-auto mb-4 text-[#D4AF37]"
          />

          <h2 className="font-serif text-3xl">
            Have Questions About Our Policies?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/75">
            Visit our customer support page for additional
            information and assistance.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">

            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-6 py-3 text-sm font-semibold text-[#28000B] transition hover:bg-white"
            >
              Contact Us
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/faq"
              className="rounded-lg border border-white/40 px-6 py-3 text-sm font-medium transition hover:bg-white hover:text-[#800020]"
            >
              View FAQs
            </Link>

          </div>

        </div>

      </section>

    </div>
  );
}