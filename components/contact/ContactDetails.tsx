import {
  Phone,
  Mail,
  MessageCircle,
  MapPin,
  Clock,
  Headphones,
  ArrowUpRight,
} from "lucide-react";

import type { ContactSettings } from "@/types/settings";

interface ContactDetailsProps {
  contact: ContactSettings;
}

// ==========================================
// RUBY WATCH - CONTACT DETAILS
// ==========================================

export default function ContactDetails({ contact }: ContactDetailsProps) {
  const phone = contact.phone?.trim() || "";

  const email = contact.email?.trim() || "";

  const whatsapp = contact.whatsapp?.trim() || "";

  const address = contact.address?.trim() || "";

  const businessHours = contact.businessHours?.trim() || "";

  const whatsappNumber = whatsapp.replace(/\D/g, "");

  const phoneNumber = phone.replace(/[^\d+]/g, "");

  const whatsappMessage =
    contact.whatsappMessage?.trim() ||
    "Hello Ruby Watch, I need some assistance.";

  // ========================================
  // CONTACT METHODS
  // ========================================

  const details = [
    {
      id: "whatsapp",
      icon: MessageCircle,
      title: "WhatsApp Support",
      value: whatsapp,
      description: "Connect with our customer care team.",
      action: "Start Conversation",
      href: whatsappNumber
        ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            whatsappMessage,
          )}`
        : "",
      external: true,
      iconClass: "bg-[#E8F7ED] text-[#168C45]",
      actionClass: "text-[#168C45]",
    },
    {
      id: "phone",
      icon: Phone,
      title: "Call Us",
      value: phone,
      description: "Speak directly with our support team.",
      action: "Call Now",
      href: phoneNumber ? `tel:${phoneNumber}` : "",
      external: false,
      iconClass: "bg-[#F5E9ED] text-[#800020]",
      actionClass: "text-[#800020]",
    },
    {
      id: "email",
      icon: Mail,
      title: "Email Support",
      value: email,
      description: "Send us your questions and enquiries.",
      action: "Send Email",
      href: email
        ? `mailto:${email}?subject=${encodeURIComponent(
            "Ruby Watch Customer Enquiry",
          )}`
        : "",
      external: false,
      iconClass: "bg-[#F7F1E5] text-[#A67C32]",
      actionClass: "text-[#800020]",
    },
    {
      id: "address",
      icon: MapPin,
      title: "Visit Our Store",
      value: address,
      description: "Discover our collection in person.",
      action: "Get Directions",
      href: address
        ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
            address,
          )}`
        : "",
      external: true,
      iconClass: "bg-[#F5E9ED] text-[#800020]",
      actionClass: "text-[#800020]",
    },
    {
      id: "hours",
      icon: Clock,
      title: "Business Hours",
      value: businessHours,
      description: "Customer support availability.",
      action: "",
      href: "",
      external: false,
      iconClass: "bg-[#F7F1E5] text-[#A67C32]",
      actionClass: "text-[#800020]",
    },
  ].filter((item) => item.value.length > 0);

  // ========================================
  // FINAL RENDER
  // ========================================

  return (
    <aside
      aria-label="Ruby Watch contact information"
      className="min-w-0 space-y-3"
    >
      {/* ===================================
          SECTION HEADING
      =================================== */}

      <div className="mb-5">
        <div className="mb-3 flex items-center gap-2.5">
          <span className="h-px w-7 bg-[#B89555]" />

          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#A67C32]">
            Personal Assistance
          </p>
        </div>

        <h2 className="font-serif text-2xl leading-tight text-[#171717] sm:text-3xl">
          We're Here for You
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-[#77716B]">
          Connect with Ruby Watch for product enquiries, shopping assistance and
          order-related support.
        </p>
      </div>

      {/* ===================================
          CONTACT METHODS
      =================================== */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {details.map((item) => {
          const Icon = item.icon;

          const isWhatsApp = item.id === "whatsapp";

          const content = (
            <>
              {/* CONTACT ICON */}

              <div
                className={`
                  flex h-11 w-11 shrink-0
                  items-center justify-center
                  rounded-xl
                  transition-transform duration-300
                  group-hover:scale-105
                  ${item.iconClass}
                `}
              >
                <Icon size={21} strokeWidth={1.7} aria-hidden="true" />
              </div>

              {/* CONTACT INFORMATION */}

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-semibold text-[#171717]">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-[#77716B]">
                  {item.description}
                </p>

                <p className="mt-2 whitespace-pre-line break-words text-sm font-medium leading-5 text-[#292929]">
                  {item.value}
                </p>

                {item.href && item.action && (
                  <span
                    className={`
                      mt-2.5 inline-flex items-center
                      gap-1.5 text-xs font-semibold
                      ${item.actionClass}
                    `}
                  >
                    {item.action}

                    <ArrowUpRight
                      size={14}
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                )}
              </div>
            </>
          );

          const cardClass = `
            group relative flex min-w-0
            items-start gap-3.5
            overflow-hidden rounded-xl
            border bg-white p-4
            transition-all duration-300

            ${
              isWhatsApp
                ? `
                  border-[#CDE7D5]
                  hover:border-[#168C45]
                `
                : `
                  border-[#DED9D3]
                  hover:border-[#B89555]
                `
            }

            ${
              item.href
                ? `
                  cursor-pointer
                  hover:-translate-y-0.5
                  hover:shadow-md
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#B89555]
                `
                : ""
            }
          `;

          return item.href ? (
            <a
              key={item.id}
              href={item.href}
              target={item.external ? "_blank" : undefined}
              rel={item.external ? "noopener noreferrer" : undefined}
              aria-label={`${item.action}: ${item.value}`}
              className={cardClass}
            >
              {content}
            </a>
          ) : (
            <article key={item.id} className={cardClass}>
              {content}
            </article>
          );
        })}
      </div>

      {/* ===================================
          NO CONTACT INFORMATION
      =================================== */}

      {details.length === 0 && (
        <div className="rounded-xl border border-[#DED9D3] bg-white p-5">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5F1EC] text-[#800020]">
            <Headphones size={22} />
          </div>

          <h3 className="text-sm font-semibold text-[#171717]">
            Ruby Watch Customer Care
          </h3>

          <p className="mt-2 text-xs leading-6 text-[#77716B]">
            Our direct contact details will be available soon. Please explore
            our help centre for further assistance.
          </p>
        </div>
      )}

      {/* ===================================
          PREMIUM CUSTOMER CARE CARD
      =================================== */}

      <div className="relative isolate overflow-hidden rounded-xl border border-[#B89555]/20 bg-gradient-to-br from-[#101010] via-[#1B1516] to-[#35000E] p-5 text-white">
        {/* DECORATIVE ELEMENTS */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full border border-[#D4AF37]/15"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-8 h-44 w-44 rounded-full border border-[#D4AF37]/10"
        />

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#D4AF37]">
              <Headphones size={20} strokeWidth={1.6} />
            </div>

            <div>
              <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#D4AF37]">
                Ruby Watch
              </p>

              <h3 className="mt-1 font-serif text-lg">
                Dedicated Customer Care
              </h3>
            </div>
          </div>

          <div className="my-3 h-px bg-white/10" />

          <p className="text-xs leading-6 text-white/65">
            From choosing your favourite product to receiving your order, our
            team is here to assist you throughout your shopping journey.
          </p>

          {whatsappNumber && (
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                whatsappMessage,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="
                mt-4 inline-flex min-h-10
                w-full items-center justify-center
                gap-2 rounded-lg
                bg-[#D4AF37] px-4 py-2.5
                text-xs font-semibold text-[#171717]
                transition-colors duration-300
                hover:bg-[#E5C568]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-white
              "
            >
              <MessageCircle size={16} />
              Connect With Us
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
