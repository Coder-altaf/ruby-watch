import Link from "next/link";

import {
  Headphones,
  ChevronRight,
  PackageSearch,
  HelpCircle,
  Truck,
  RotateCcw,
  ArrowRight,
  ArrowUpRight,
  MessageCircle,
  Phone,
  Mail,
  MapPin,
  Send,
  ShieldCheck,
  Home,
  Plus,
} from "lucide-react";

import { websiteSettings } from "@/data/settings";
import { siteConfig } from "@/config/site";

import ContactDetails from "./ContactDetails";
import ContactForm from "./ContactForm";
import ContactMap from "./ContactMap";

// ==========================================
// QUICK HELP LINKS
// ==========================================

const helpLinks = [
  {
    icon: PackageSearch,
    title: "Track Your Order",
    description: "Check your order and delivery status.",
    href: "/account/orders",
  },
  {
    icon: HelpCircle,
    title: "Help Centre",
    description: "Find answers to common questions.",
    href: "/faq",
  },
  {
    icon: Truck,
    title: "Shipping & Delivery",
    description: "Explore our shipping information.",
    href: "/shipping-policy",
  },
  {
    icon: RotateCcw,
    title: "Returns & Refunds",
    description: "Understand our return process.",
    href: "/return-policy",
  },
];

// ==========================================
// CONTACT FAQ
// ==========================================

const contactFaqs = [
  {
    question: "How can I track my order?",
    answer:
      "Visit the My Orders section of your account to check your order details and delivery status.",
    href: "/account/orders",
    linkText: "View My Orders",
  },
  {
    question: "How can I return a product?",
    answer:
      "Please review our Return & Refund Policy for eligibility, conditions and instructions.",
    href: "/return-policy",
    linkText: "View Return Policy",
  },
  {
    question: "Where can I find shipping information?",
    answer:
      "Our Shipping Policy provides information about delivery, shipping charges and applicable conditions.",
    href: "/shipping-policy",
    linkText: "View Shipping Policy",
  },
  {
    question: "How can I contact customer support?",
    answer:
      "You can use the available WhatsApp, phone or email options on this page. You can also submit an enquiry when our online contact service is available.",
    href: "#contact-information",
    linkText: "Contact Support",
  },
];

// ==========================================
// MAIN CONTACT PAGE
// ==========================================

export default function ContactPage() {
  const settings = websiteSettings.contact;

  // ========================================
  // CENTRALIZED CONTACT SETTINGS
  // ========================================

  const contact = {
    ...settings,

    email: settings.email?.trim() || siteConfig.contact.email || "",

    phone: settings.phone?.trim() || siteConfig.contact.phone || "",

    whatsapp: settings.whatsapp?.trim() || siteConfig.contact.whatsapp || "",

    address: settings.address?.trim() || siteConfig.contact.address || "",
  };

  const whatsappNumber = contact.whatsapp.replace(/\D/g, "");

  const phoneNumber = contact.phone.replace(/[^\d+]/g, "");

  const whatsappMessage =
    contact.whatsappMessage?.trim() ||
    "Hello Ruby Watch, I need some assistance.";

  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
        whatsappMessage,
      )}`
    : "";

  // ========================================
  // QUICK CONTACT ACTIONS
  // ========================================

  const quickContacts = [
    {
      icon: MessageCircle,
      title: "WhatsApp",
      description: "Start a conversation",
      href: whatsappUrl,
      external: true,
      iconClass: "bg-[#E8F7ED] text-[#168C45]",
    },
    {
      icon: Phone,
      title: "Call Support",
      description: "Speak with our team",
      href: phoneNumber ? `tel:${phoneNumber}` : "",
      external: false,
      iconClass: "bg-[#F5E9ED] text-[#800020]",
    },
    {
      icon: Mail,
      title: "Email Support",
      description: "Send us your enquiry",
      href: contact.email ? `mailto:${contact.email}` : "",
      external: false,
      iconClass: "bg-[#F7F1E5] text-[#A67C32]",
    },
    {
      icon: MapPin,
      title: "Store Location",
      description: "Find us on Google Maps",
      href: contact.address ? "#store-location" : "",
      external: false,
      iconClass: "bg-[#F5E9ED] text-[#800020]",
    },
  ].filter((item) => Boolean(item.href));

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <main className="min-h-screen bg-[#F5F1EC] text-[#171717]">
      {/* ===================================
          BREADCRUMB
      =================================== */}

      <div className="border-b border-[#DED9D3] bg-white">
        <nav
          aria-label="Breadcrumb"
          className="
            mx-auto flex max-w-[1280px]
            items-center gap-2
            px-4 py-3 text-xs sm:px-6
          "
        >
          <Link
            href="/"
            className="
              inline-flex items-center gap-1.5
              text-[#77716B]
              transition-colors
              hover:text-[#800020]
            "
          >
            <Home size={14} />
            Home
          </Link>

          <ChevronRight size={13} className="text-[#A39D96]" />

          <span aria-current="page" className="font-medium text-[#800020]">
            Contact Us
          </span>
        </nav>
      </div>

      {/* ===================================
          PREMIUM HERO SECTION
      =================================== */}

      <section
        className="
          relative isolate overflow-hidden
          bg-gradient-to-br
          from-[#101010]
          via-[#251217]
          to-[#590016]
          text-white
        "
      >
        {/* DECORATIVE BACKGROUND */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-28 -top-40
            h-[420px] w-[420px]
            rounded-full
            border border-[#D4AF37]/15
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-16 -top-28
            h-[320px] w-[320px]
            rounded-full
            border border-[#D4AF37]/10
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -bottom-48 -left-24
            h-[380px] w-[380px]
            rounded-full
            border border-[#D4AF37]/10
          "
        />

        <div
          className="
            relative mx-auto grid
            max-w-[1280px]
            items-center gap-8
            px-4 py-10
            sm:px-6 sm:py-12
            lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]
            lg:py-14
          "
        >
          {/* HERO CONTENT */}

          <div className="min-w-0 text-center lg:text-left">
            <div className="mb-4 flex items-center justify-center gap-3 lg:justify-start">
              <span className="h-px w-8 bg-[#D4AF37]" />

              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D4AF37]">
                Ruby Watch Customer Care
              </p>
            </div>

            <h1 className="font-serif text-3xl leading-tight sm:text-4xl lg:text-5xl">
              Exceptional Service.
              <span className="mt-1 block text-[#D4AF37]">
                Personal Attention.
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/70 lg:mx-0">
              From product enquiries to order assistance, our team is here to
              make your Ruby Watch shopping experience effortless.
            </p>

            {/* HERO ACTION BUTTONS */}

            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-flex min-h-11
                    items-center justify-center
                    gap-2 rounded-lg
                    bg-[#D4AF37]
                    px-5 py-3
                    text-xs font-semibold
                    text-[#171717]
                    transition-colors
                    hover:bg-[#E5C568]
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-white
                  "
                >
                  <MessageCircle size={17} />
                  Chat on WhatsApp
                  <ArrowUpRight size={14} />
                </a>
              )}

              <a
                href="#contact-form"
                className="
                  inline-flex min-h-11
                  items-center justify-center
                  gap-2 rounded-lg
                  border border-white/25
                  px-5 py-3
                  text-xs font-semibold
                  text-white
                  transition-colors
                  hover:border-[#D4AF37]
                  hover:text-[#D4AF37]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#D4AF37]
                "
              >
                <Send size={16} />
                Send an Enquiry
              </a>
            </div>
          </div>

          {/* HERO CUSTOMER CARE CARD */}

          <div
            className="
              hidden min-w-0
              rounded-2xl
              border border-[#D4AF37]/20
              bg-white/5 p-6
              backdrop-blur-sm
              lg:block
            "
          >
            <div className="flex items-center gap-4">
              <div
                className="
                  flex h-14 w-14 shrink-0
                  items-center justify-center
                  rounded-full
                  border border-[#D4AF37]/30
                  bg-[#D4AF37]/10
                  text-[#D4AF37]
                "
              >
                <Headphones size={27} strokeWidth={1.5} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                  Dedicated Support
                </p>

                <h2 className="mt-1 font-serif text-xl">We're Here to Help</h2>
              </div>
            </div>

            <div className="my-5 h-px bg-white/10" />

            <div className="space-y-4">
              {[
                {
                  icon: PackageSearch,
                  text: "Order & Product Assistance",
                },
                {
                  icon: MessageCircle,
                  text: "Direct Customer Communication",
                },
                {
                  icon: ShieldCheck,
                  text: "Privacy-conscious Support",
                },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <Icon
                    size={17}
                    strokeWidth={1.7}
                    className="shrink-0 text-[#D4AF37]"
                  />

                  <span className="text-xs text-white/75">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
      </section>

      {/* ===================================
          MAIN PAGE CONTAINER
      =================================== */}

      <div
        className="
          mx-auto max-w-[1280px]
          space-y-10 px-4 py-6
          sm:space-y-12 sm:px-6 sm:py-8
          lg:space-y-14
        "
      >
        {/* =================================
            QUICK CONTACT METHODS
        ================================= */}

        {quickContacts.length > 0 && (
          <section aria-label="Quick contact options">
            <div
              className="
                grid grid-cols-1 gap-3
                min-[380px]:grid-cols-2
                lg:grid-cols-4
              "
            >
              {quickContacts.map(
                ({
                  icon: Icon,
                  title,
                  description,
                  href,
                  external,
                  iconClass,
                }) => (
                  <a
                    key={title}
                    href={href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="
                      group flex min-w-0
                      items-center gap-3
                      rounded-xl
                      border border-[#DED9D3]
                      bg-white p-3.5
                      transition-all duration-300
                      hover:-translate-y-0.5
                      hover:border-[#B89555]
                      hover:shadow-md
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#B89555]
                    "
                  >
                    <div
                      className={`
                        flex h-10 w-10 shrink-0
                        items-center justify-center
                        rounded-lg
                        ${iconClass}
                      `}
                    >
                      <Icon size={20} strokeWidth={1.7} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="text-xs font-semibold text-[#171717] sm:text-sm">
                        {title}
                      </h2>

                      <p className="mt-1 text-[11px] leading-5 text-[#77716B]">
                        {description}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={14}
                      className="
                        hidden shrink-0
                        text-[#A67C32]
                        transition-transform
                        group-hover:-translate-y-0.5
                        group-hover:translate-x-0.5
                        xl:block
                      "
                    />
                  </a>
                ),
              )}
            </div>
          </section>
        )}

        {/* =================================
            CONTACT DETAILS & FORM
        ================================= */}

        <section
          id="contact-information"
          aria-label="Contact information and enquiry form"
          className="
            grid min-w-0 scroll-mt-28
            items-start gap-6
            lg:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)]
            lg:gap-8
          "
        >
          <ContactDetails contact={contact} />

          <ContactForm />
        </section>

        {/* =================================
            GOOGLE MAP LOCATION
        ================================= */}

        <ContactMap address={contact.address} />

        {/* =================================
            QUICK HELP CENTRE
        ================================= */}

        <section aria-labelledby="quick-help-heading">
          <div className="mb-6 text-center">
            <div className="mb-3 flex items-center justify-center gap-3">
              <span className="h-px w-8 bg-[#B89555]" />

              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A67C32]">
                Customer Help Centre
              </p>

              <span className="h-px w-8 bg-[#B89555]" />
            </div>

            <h2
              id="quick-help-heading"
              className="font-serif text-3xl sm:text-4xl"
            >
              Need Quick Help?
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#77716B]">
              Find helpful information about your Ruby Watch shopping
              experience.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {helpLinks.map(({ icon: Icon, title, description, href }) => (
              <Link
                key={title}
                href={href}
                className="
                    group flex min-w-0
                    flex-col rounded-xl
                    border border-[#DED9D3]
                    bg-white p-5
                    transition-all duration-300
                    hover:-translate-y-1
                    hover:border-[#B89555]
                    hover:shadow-md
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#B89555]
                  "
              >
                <div
                  className="
                      mb-4 flex h-11 w-11
                      items-center justify-center
                      rounded-xl
                      bg-[#F7F1E5]
                      text-[#A67C32]
                      transition-colors
                      duration-300
                      group-hover:bg-[#800020]
                      group-hover:text-white
                    "
                >
                  <Icon size={22} strokeWidth={1.7} />
                </div>

                <h3 className="text-sm font-semibold text-[#171717]">
                  {title}
                </h3>

                <p className="mb-4 mt-2 flex-1 text-xs leading-6 text-[#77716B]">
                  {description}
                </p>

                <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#800020]">
                  Learn More
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* =================================
            FREQUENTLY ASKED QUESTIONS
        ================================= */}

        <section
          aria-labelledby="contact-faq-heading"
          className="
            grid min-w-0 items-start gap-6
            lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)]
            lg:gap-10
          "
        >
          {/* FAQ INTRODUCTION */}

          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-3">
              <span className="h-px w-8 bg-[#B89555]" />

              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A67C32]">
                Helpful Answers
              </p>
            </div>

            <h2
              id="contact-faq-heading"
              className="font-serif text-3xl leading-tight sm:text-4xl"
            >
              Frequently Asked Questions
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#77716B]">
              Find answers to common customer enquiries about orders, shipping,
              returns and support.
            </p>

            <Link
              href="/faq"
              className="
                mt-5 inline-flex items-center
                gap-2 text-sm font-semibold
                text-[#800020]
                hover:underline
              "
            >
              View All FAQs
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* FAQ ACCORDION */}

          <div className="min-w-0 space-y-3">
            {contactFaqs.map((faq) => (
              <details
                key={faq.question}
                className="
                  group overflow-hidden
                  rounded-xl
                  border border-[#DED9D3]
                  bg-white
                  transition-colors
                  open:border-[#B89555]
                "
              >
                <summary
                  className="
                    flex min-h-14
                    cursor-pointer list-none
                    items-center justify-between
                    gap-4 px-4 py-4
                    text-sm font-semibold
                    text-[#171717]
                    sm:px-5
                    [&::-webkit-details-marker]:hidden
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-inset
                    focus-visible:ring-[#B89555]
                  "
                >
                  <span className="min-w-0">{faq.question}</span>

                  <div
                    className="
                      flex h-7 w-7 shrink-0
                      items-center justify-center
                      rounded-full
                      bg-[#F5F1EC]
                      text-[#800020]
                      transition-colors
                      group-open:bg-[#800020]
                      group-open:text-white
                    "
                  >
                    <Plus
                      size={16}
                      className="
                        transition-transform
                        duration-300
                        group-open:rotate-45
                      "
                    />
                  </div>
                </summary>

                <div className="border-t border-[#EEE9E2] px-4 pb-5 pt-4 sm:px-5">
                  <p className="text-sm leading-7 text-[#77716B]">
                    {faq.answer}
                  </p>

                  <Link
                    href={faq.href}
                    className="
                      mt-3 inline-flex items-center
                      gap-1.5 text-xs
                      font-semibold text-[#800020]
                      hover:underline
                    "
                  >
                    {faq.linkText}

                    <ArrowUpRight size={13} />
                  </Link>
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* =================================
            BOTTOM SUPPORT BANNER
        ================================= */}

        <section
          className="
            relative isolate overflow-hidden
            rounded-2xl
            border border-[#D4AF37]/20
            bg-gradient-to-r
            from-[#101010]
            via-[#251217]
            to-[#590016]
            px-5 py-7 text-white
            sm:px-8 sm:py-9
          "
        >
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -right-20 -top-28
              h-64 w-64 rounded-full
              border border-[#D4AF37]/15
            "
          />

          <div
            className="
              relative flex flex-col
              items-center justify-between
              gap-5 text-center
              md:flex-row md:text-left
            "
          >
            <div className="flex min-w-0 flex-col items-center gap-4 md:flex-row">
              <div
                className="
                  flex h-12 w-12 shrink-0
                  items-center justify-center
                  rounded-full
                  border border-[#D4AF37]/30
                  bg-[#D4AF37]/10
                  text-[#D4AF37]
                "
              >
                <Headphones size={24} strokeWidth={1.6} />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#D4AF37]">
                  Personal Assistance
                </p>

                <h2 className="mt-1 font-serif text-2xl">
                  Still Need Assistance?
                </h2>

                <p className="mt-2 text-xs leading-6 text-white/65">
                  Connect with our customer support team.
                </p>
              </div>
            </div>

            <a
              href={whatsappUrl || "#contact-form"}
              target={whatsappUrl ? "_blank" : undefined}
              rel={whatsappUrl ? "noopener noreferrer" : undefined}
              className="
                inline-flex min-h-11
                shrink-0 items-center
                justify-center gap-2
                rounded-lg bg-[#D4AF37]
                px-5 py-3
                text-xs font-semibold
                text-[#171717]
                transition-colors
                hover:bg-[#E5C568]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-white
              "
            >
              {whatsappUrl ? <MessageCircle size={17} /> : <Send size={17} />}
              Contact Our Team
              <ArrowUpRight size={14} />
            </a>
          </div>
        </section>
      </div>

      {/* ===================================
          FLOATING WHATSAPP BUTTON
      =================================== */}

      {whatsappUrl && (
        <div
          className="
            fixed bottom-24 right-4
            z-40 sm:bottom-6 sm:right-6
          "
        >
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with Ruby Watch on WhatsApp"
            title="Chat on WhatsApp"
            className="
              group flex h-12
              items-center justify-center
              gap-2.5 rounded-full
              bg-[#128C7E]
              px-3.5 text-white
              shadow-lg
              transition-all duration-300
              hover:-translate-y-1
              hover:bg-[#08796D]
              hover:shadow-xl
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#128C7E]
              focus-visible:ring-offset-2
              sm:px-4
            "
          >
            {/* WHATSAPP BRAND ICON */}

            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-6 w-6 shrink-0"
              aria-hidden="true"
            >
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.447-.52.149-.174.198-.298.297-.497.1-.198.05-.372-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.372-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.693.626.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64.001 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884M20.465 3.49A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.478-8.411Z" />
            </svg>

            <span className="hidden text-xs font-semibold md:inline">
              Chat With Us
            </span>
          </a>
        </div>
      )}
    </main>
  );
}
