import { websiteSettings } from "@/data/settings";
import { siteConfig } from "@/config/site";

import type { PolicySection } from "@/components/policies/PolicyLayout";

const businessName = websiteSettings.general.name;

const { shipping, features } = websiteSettings;

const contactEmail =
  websiteSettings.contact.email || siteConfig.contact.email;

const contactPhone =
  websiteSettings.contact.phone || siteConfig.contact.phone;

const contactAddress =
  websiteSettings.contact.address || siteConfig.contact.address;

const contactPoints = [
  `Business Name: ${businessName}`,
  "Owner: Mehboob Alam",
  ...(contactEmail ? [`Email: ${contactEmail}`] : []),
  ...(contactPhone ? [`Phone: ${contactPhone}`] : []),
  ...(contactAddress ? [`Business Address: ${contactAddress}`] : []),
  ...(websiteSettings.contact.businessHours
    ? [`Business Hours: ${websiteSettings.contact.businessHours}`]
    : []),
];

const formatPrice = (amount: number) =>
  new Intl.NumberFormat(websiteSettings.general.locale, {
    style: "currency",
    currency: websiteSettings.general.currency,
    maximumFractionDigits: 2,
  }).format(amount);

const standardCharge =
  shipping.chargeType === "percentage"
    ? `${shipping.defaultCharge}%`
    : formatPrice(shipping.defaultCharge);

const expressCharge =
  shipping.expressCharge === undefined
    ? "As displayed during checkout"
    : shipping.expressChargeType === "percentage"
      ? `${shipping.expressCharge}%`
      : formatPrice(shipping.expressCharge);

// ==========================================
// PRIVACY POLICY
// ==========================================

export const privacyPolicySections: PolicySection[] = [
  {
    id: "introduction",
    title: "Introduction",
    paragraphs: [
      `Welcome to ${businessName}. This Privacy Policy describes how personal information may be collected, used and handled when you browse our website, create an account, place an order or contact us.`,
      "We aim to respect your privacy and provide clear information about the handling of your personal data.",
    ],
  },
  {
    id: "information-we-collect",
    title: "Information We Collect",
    paragraphs: [
      "Depending on the services you use, we may collect the following categories of information.",
    ],
    points: [
      "Personal information, including your name, email address and mobile number.",
      "Account registration and profile information.",
      "Shipping and billing addresses, including postal codes.",
      "Order details, purchased products and transaction references.",
      "Shopping preferences, wishlist items and recently viewed products.",
      "Search activity and customer support communications.",
      "Technical information, such as browser and device information, where collected by our website or service providers.",
    ],
  },
  {
    id: "information-usage",
    title: "How We Use Your Information",
    paragraphs: [
      "Personal information may be used for purposes connected with providing and improving our shopping services.",
    ],
    points: [
      "Creating and managing customer accounts.",
      "Processing orders and coordinating deliveries.",
      "Providing order tracking and transaction updates.",
      "Managing returns, cancellations and refund requests.",
      "Responding to customer enquiries and complaints.",
      "Maintaining shopping carts and customer preferences.",
      "Preventing fraud and unauthorized activity.",
      "Sending promotional communications where permitted and applicable.",
      "Meeting applicable legal and regulatory obligations.",
    ],
  },
  {
    id: "account-information",
    title: "Account & Registration Data",
    paragraphs: [
      "When you create an account, we may process the information required to provide account-related services.",
      "You are responsible for providing accurate account information and keeping your login credentials confidential.",
      "Available account settings may allow you to update your profile, manage addresses and change notification preferences.",
    ],
  },
  {
    id: "payment-information",
    title: "Orders & Payment Information",
    paragraphs: [
      "Information relating to your purchases may be processed to confirm orders, manage deliveries and provide customer support.",
      "Where third-party payment services are used, payment information may be handled according to the relevant provider's privacy and security practices.",
      "Please do not share passwords, OTPs, card PINs or other confidential payment credentials through customer support forms or messages.",
    ],
  },
  {
    id: "cookies-and-storage",
    title: "Cookies & Browser Storage",
    paragraphs: [
      "Our website may use cookies, local storage, session storage and similar technologies to support website functionality.",
      "You can manage browser storage and cookie preferences through your browser settings. Disabling or clearing certain storage may affect website functionality.",
    ],
    points: [
      "Maintaining shopping cart and wishlist information.",
      "Remembering customer preferences.",
      "Supporting account and session functionality.",
      "Storing recently viewed products and search history.",
      "Maintaining checkout and order-related information where applicable.",
    ],
  },
  {
    id: "information-sharing",
    title: "Information Sharing",
    paragraphs: [
      "Personal information may be shared where necessary to provide requested services or meet applicable legal obligations.",
    ],
    points: [
      "Delivery and logistics partners for order fulfilment.",
      "Payment service providers for transaction processing.",
      "Technology and hosting providers supporting website operations.",
      "Customer support service providers where applicable.",
      "Government authorities where disclosure is legally required.",
    ],
  },
  {
    id: "data-security",
    title: "Data Security",
    paragraphs: [
      "We aim to use appropriate technical and organizational measures to protect personal information against unauthorized access, misuse and disclosure.",
      "No internet-based service or electronic storage system can guarantee absolute security.",
      "Customers should use strong passwords, protect their devices and report suspected unauthorized account activity.",
    ],
  },
  {
    id: "data-retention",
    title: "Data Retention",
    paragraphs: [
      "Personal information may be retained for as long as necessary to provide services, maintain transaction records, resolve disputes and meet applicable legal obligations.",
      "Retention requirements may vary depending on the type of information and the purpose for which it is processed.",
    ],
  },
  {
    id: "privacy-rights",
    title: "Customer Privacy Rights",
    paragraphs: [
      "Depending on applicable law, you may have rights relating to your personal information.",
      "Requests may be subject to identity verification and applicable legal requirements.",
    ],
    points: [
      "Request access to your personal information.",
      "Request correction or updating of inaccurate information.",
      "Request deletion of personal information where applicable.",
      "Withdraw consent where processing relies on consent.",
      "Manage available promotional communication preferences.",
      "Raise privacy-related concerns through our contact page.",
    ],
  },
  {
    id: "third-party-services",
    title: "Third-Party Services",
    paragraphs: [
      "Our website may contain links to external websites or integrate services operated by third parties, including payment, mapping, communication and social media services.",
      "Third-party services may have their own privacy policies. We encourage customers to review the relevant policies before providing personal information.",
    ],
  },
  {
    id: "children-privacy",
    title: "Children's Privacy",
    paragraphs: [
      "Our shopping services are not specifically directed at children.",
      "Parents or legal guardians may contact us if they believe a child has provided personal information in circumstances requiring their involvement or consent.",
    ],
  },
  {
    id: "policy-updates",
    title: "Changes to This Privacy Policy",
    paragraphs: [
      "This Privacy Policy may be updated to reflect changes in website functionality, business practices or applicable legal requirements.",
      "Where required, customers will be informed of significant changes through appropriate communication methods.",
      "We encourage customers to review this page periodically.",
    ],
  },
  {
    id: "contact-information",
    title: "Contact Information",
    paragraphs: [
      "For questions about this Privacy Policy or concerns relating to your personal information, please visit our Contact Us page.",
    ],
    points: contactPoints,
  },
];

// ==========================================
// TERMS & CONDITIONS
// ==========================================

export const termsConditionsSections: PolicySection[] = [
  {
    id: "introduction",
    title: "Introduction",
    paragraphs: [
      `Welcome to ${businessName}. These Terms and Conditions describe the terms applicable to browsing our website, creating an account and purchasing products.`,
      "Please review these terms before placing an order. Nothing in these terms limits your statutory consumer rights.",
    ],
  },
  {
    id: "eligibility",
    title: "Eligibility",
    points: [
      "Customers must have the legal capacity to enter into a purchase agreement.",
      "Minors should use the website under appropriate parental or guardian supervision.",
      "Customers must provide accurate and complete information.",
    ],
  },
  {
    id: "customer-account",
    title: "Customer Account",
    paragraphs: [
      "Customers are responsible for maintaining the confidentiality of their account credentials.",
    ],
    points: [
      "Provide accurate registration information.",
      "Keep your contact and delivery details updated.",
      "Do not share your password or OTP.",
      "Report suspected unauthorized account activity.",
    ],
  },
  {
    id: "products",
    title: "Products & Availability",
    paragraphs: [
      "Ruby Watch offers watches, clocks, goggles, caps, belts, wallets, bags, lights and lifestyle accessories.",
      "Product availability is subject to stock levels. Product images are provided for reference, and minor visual differences may occur due to lighting or screen settings.",
      "Please review product specifications, variants, dimensions and other available information before purchasing.",
    ],
  },
  {
    id: "pricing",
    title: "Pricing & Charges",
    paragraphs: [
      `Product prices are displayed in ${websiteSettings.general.currency}.`,
      "Applicable discounts, taxes, delivery charges and other charges will be displayed during checkout.",
      "Prices may change before an order is placed. Customers should review the final payable amount before confirming their purchase.",
    ],
  },
  {
    id: "orders",
    title: "Order Placement & Confirmation",
    points: [
      "Select your preferred products and variants.",
      "Review product quantities and pricing.",
      "Provide accurate shipping and billing information.",
      "Select an available delivery and payment method.",
      "Review the final order summary before confirmation.",
    ],
    paragraphs: [
      "Orders are subject to availability, payment verification where applicable and successful order processing.",
    ],
  },
  {
    id: "payment",
    title: "Payment Terms",
    paragraphs: [
      "Customers may use the payment methods available during checkout.",
      shipping.codEnabled
        ? "Cash on Delivery is available for eligible orders, subject to applicable conditions."
        : "Cash on Delivery is currently unavailable.",
      "If a payment fails or an amount is deducted without order confirmation, check your transaction status and contact customer support before attempting another payment.",
    ],
  },
  {
    id: "coupons",
    title: "Coupons, Discounts & Offers",
    points: [
      "Offers may be available for a limited period.",
      "Coupons may have minimum purchase requirements.",
      "Certain products or categories may be excluded.",
      "Coupon usage limits and expiry dates may apply.",
      "Multiple discounts may be combined only where permitted.",
      "Applicable offer conditions will be displayed with the offer or during checkout.",
    ],
  },
  {
    id: "shipping",
    title: "Shipping & Delivery",
    paragraphs: [
      "Delivery availability depends on the customer's location, product availability and applicable shipping options.",
      "Estimated delivery dates are indicative and may vary due to logistics or other circumstances.",
      "Customers should provide accurate delivery addresses and contact information.",
      "Please refer to our Shipping Policy for additional details.",
    ],
  },
  {
    id: "cancellation",
    title: "Order Cancellation",
    paragraphs: [
      "Eligible orders may be cancelled through the My Orders section of your account.",
      "Cancellation availability depends on the order status, payment status and applicable cancellation conditions.",
      "If online cancellation is unavailable, contact customer support for assistance.",
    ],
  },
  {
    id: "returns",
    title: "Returns, Refunds & Replacements",
    paragraphs: [
      "Return and replacement eligibility depends on the product, its condition and applicable return requirements.",
      "Customers should review product-specific return information before placing an order.",
      "Refund requests will be handled according to the applicable Return and Refund Policy and consumer protection requirements.",
    ],
  },
  {
    id: "warranty",
    title: "Product Warranty",
    paragraphs: [
      "Warranty coverage, where available, depends on the individual product and applicable manufacturer or seller warranty terms.",
      "Please review product-specific warranty information before purchasing.",
      "Contact customer support for assistance with warranty-related questions.",
    ],
  },
  {
    id: "reviews",
    title: "Customer Reviews & Feedback",
    points: [
      "Reviews should reflect genuine customer experiences.",
      "Do not submit false or misleading information.",
      "Do not publish abusive or unlawful content.",
      "Do not disclose confidential or personal information belonging to others.",
      "Content that violates applicable rules may be moderated.",
    ],
  },
  {
    id: "intellectual-property",
    title: "Intellectual Property",
    paragraphs: [
      "Website designs, branding, logos, text, images and other materials may be protected by applicable intellectual property laws.",
      "Customers must not reproduce or commercially distribute protected content without appropriate authorization.",
      "Third-party trademarks and product branding remain subject to their respective owners' rights.",
    ],
  },
  {
    id: "prohibited-activities",
    title: "Prohibited Activities",
    points: [
      "Fraudulent orders or payment activities.",
      "Unauthorized access to customer accounts.",
      "Misuse of coupons or promotional offers.",
      "Uploading malicious software or harmful content.",
      "Interfering with website functionality or security.",
      "Using the website for unlawful activities.",
    ],
  },
  {
    id: "privacy",
    title: "Privacy & Personal Information",
    paragraphs: [
      "Personal information may be processed to provide account, shopping, delivery and customer support services.",
      "Please review our Privacy Policy for information about personal data handling and available privacy choices.",
    ],
  },
  {
    id: "website-availability",
    title: "Website Availability",
    paragraphs: [
      "Website functionality may occasionally be affected by maintenance, technical issues or circumstances outside our control.",
      "Product information and website content may be updated to correct errors or reflect changes.",
      "These provisions do not exclude responsibilities or remedies required by applicable law.",
    ],
  },
  {
    id: "governing-law",
    title: "Applicable Law & Disputes",
    paragraphs: [
      "Transactions are subject to applicable Indian laws, including relevant consumer protection requirements.",
      "Customers are encouraged to contact customer support to resolve concerns.",
      "Nothing in these terms restricts a customer's right to approach an appropriate consumer authority or other competent legal forum.",
    ],
  },
  {
    id: "terms-updates",
    title: "Changes to These Terms",
    paragraphs: [
      "These Terms and Conditions may be updated to reflect changes in business practices, website functionality or applicable legal requirements.",
      "Changes will apply subject to applicable law and will not automatically remove rights relating to previously confirmed purchases.",
    ],
  },
  {
    id: "contact-information",
    title: "Contact Information",
    paragraphs: [
      "For questions, complaints or assistance regarding these Terms and Conditions, please visit our Contact Us page.",
    ],
    points: contactPoints,
  },
];

// ==========================================
// SHIPPING POLICY
// ==========================================

export const shippingPolicySections: PolicySection[] = [
  {
    id: "introduction",
    title: "Shipping & Delivery Overview",
    paragraphs: [
      `${businessName} aims to provide a convenient shopping and delivery experience.`,
      "Shipping availability, charges and estimated delivery dates depend on product availability, delivery location and the selected shipping method.",
      shipping.isEnabled !== false
        ? "Shipping is currently enabled in our website settings."
        : "Shipping is currently unavailable.",
    ],
  },
  {
    id: "delivery-availability",
    title: "Delivery Availability",
    paragraphs: [
      "Delivery is subject to serviceability at the customer's shipping address.",
      shipping.requirePincode
        ? "Customers must provide a valid PIN code to check delivery availability."
        : "Delivery availability will be confirmed during order processing.",
    ],
    points: [
      "Provide a complete and accurate delivery address.",
      "Enter a valid contact number.",
      "Include apartment, house or building details.",
      "Review delivery availability before confirming your order.",
    ],
  },
  {
    id: "standard-delivery",
    title: "Standard Delivery",
    paragraphs: [
      "Standard delivery is subject to product and location eligibility.",
    ],
    points: [
      `Configured shipping charge: ${standardCharge}.`,
      `Estimated delivery: ${shipping.estimatedDeliveryMin}–${shipping.estimatedDeliveryMax} days.`,
      "Final shipping charges are displayed during checkout.",
      "Actual delivery times may vary.",
    ],
  },
  {
    id: "express-delivery",
    title: "Express Delivery",
    paragraphs: [
      shipping.expressEnabled
        ? "Express delivery is available for eligible orders and delivery locations."
        : "Express delivery is currently unavailable.",
    ],
    points: shipping.expressEnabled
      ? [
          `Configured express charge: ${expressCharge}.`,
          ...(shipping.expressEstimatedDeliveryMin !== undefined &&
          shipping.expressEstimatedDeliveryMax !== undefined
            ? [
                `Estimated delivery: ${shipping.expressEstimatedDeliveryMin}–${shipping.expressEstimatedDeliveryMax} days.`,
              ]
            : []),
          "Availability depends on the delivery location.",
          "Final charges and estimates are displayed during checkout.",
        ]
      : [],
  },
  {
    id: "free-shipping",
    title: "Free Shipping",
    paragraphs: [
      shipping.freeShippingEnabled
        ? `Eligible orders meeting the configured threshold of ${formatPrice(
            shipping.freeShippingAbove
          )} may qualify for free standard shipping.`
        : "Free standard shipping is currently unavailable.",
      shipping.expressEnabled &&
      shipping.expressFreeShippingEnabled
        ? `Eligible express orders meeting the configured threshold of ${formatPrice(
            shipping.expressFreeShippingAbove ?? 0
          )} may qualify for free express shipping.`
        : "Free express shipping is currently unavailable.",
      "Final eligibility depends on the applicable delivery rules and checkout calculation.",
    ],
  },
  {
    id: "shipping-charges",
    title: "Shipping Charges",
    paragraphs: [
      "Shipping charges may vary depending on the delivery method, order value and delivery location.",
      "Applicable shipping discounts and additional charges are displayed before order confirmation.",
    ],
    points: [
      `Standard shipping: ${standardCharge}.`,
      ...(shipping.expressEnabled
        ? [`Express shipping: ${expressCharge}.`]
        : []),
      "Review the final payable amount during checkout.",
    ],
  },
  {
    id: "minimum-order",
    title: "Minimum Order Requirements",
    paragraphs: [
      (shipping.minimumOrderAmount ?? 0) > 0
        ? `The configured minimum order amount is ${formatPrice(
            shipping.minimumOrderAmount ?? 0
          )}.`
        : "There is currently no general minimum order amount configured.",
      "Individual products, offers or delivery methods may have additional eligibility requirements.",
    ],
  },
  {
    id: "cash-on-delivery",
    title: "Cash on Delivery",
    paragraphs: [
      shipping.codEnabled
        ? "Cash on Delivery is available for eligible orders."
        : "Cash on Delivery is currently unavailable.",
    ],
    points: shipping.codEnabled
      ? [
          `COD charge: ${formatPrice(shipping.codCharge)}.`,
          `Minimum COD order amount: ${formatPrice(
            shipping.codMinOrderAmount ?? 0
          )}.`,
          ...(shipping.codMaxOrderAmount != null
            ? [
                `Maximum COD order amount: ${formatPrice(
                  shipping.codMaxOrderAmount
                )}.`,
              ]
            : []),
          shipping.codRequirePincodeVerification
            ? "PIN code verification is required."
            : "Availability is confirmed during checkout.",
          shipping.expressCodEnabled
            ? "COD may be available for eligible express orders."
            : "COD is unavailable for express delivery.",
        ]
      : [],
  },
  {
    id: "order-processing",
    title: "Order Processing & Dispatch",
    paragraphs: [
      "Orders are processed subject to product availability, successful confirmation and payment verification where applicable.",
      "Dispatch and delivery information will be provided through available order updates.",
    ],
  },
  {
    id: "order-tracking",
    title: "Order Tracking",
    paragraphs: [
      features.orderTracking
        ? "Registered customers can view available tracking information through the My Orders section of their account."
        : "Online order tracking is currently unavailable.",
      "Courier information and tracking references may be provided when available.",
      "Contact customer support if you require additional delivery assistance.",
    ],
  },
  {
    id: "delivery-delays",
    title: "Delivery Delays",
    paragraphs: [
      "Delivery estimates are indicative and may be affected by circumstances such as weather conditions, public holidays, logistics disruptions or product availability.",
      "Contact customer support if your order is delayed beyond its estimated delivery period.",
      "Nothing in this policy limits remedies available under applicable consumer protection laws.",
    ],
  },
  {
    id: "incorrect-address",
    title: "Incorrect Address & Failed Delivery",
    paragraphs: [
      "Customers should verify their delivery address and contact details before confirming an order.",
      "If delivery cannot be completed, contact customer support to discuss available options.",
      "Address corrections, redelivery and related charges, where applicable, will depend on the order status and circumstances.",
    ],
  },
  {
    id: "damaged-delivery",
    title: "Damaged or Incorrect Deliveries",
    paragraphs: [
      "If you receive a damaged, defective or incorrect product, contact customer support promptly with your order details.",
      "Photographs of the product and packaging may help with assessment.",
      "Available remedies will be determined according to the applicable return policy and consumer protection requirements.",
    ],
  },
  {
    id: "contact-information",
    title: "Shipping Support",
    paragraphs: [
      "For questions regarding shipping charges, delivery availability or order tracking, please visit our Contact Us page.",
    ],
    points: contactPoints,
  },
];

// ==========================================
// RETURN & REFUND POLICY
// ==========================================

export const returnPolicySections: PolicySection[] = [
  {
    id: "introduction",
    title: "Return & Refund Overview",
    paragraphs: [
      `${businessName} aims to provide a clear process for handling eligible returns, cancellations and refund requests.`,
      "Return eligibility may vary depending on the purchased product and applicable consumer protection requirements.",
      "Nothing in this policy limits your statutory consumer rights.",
    ],
  },
  {
    id: "return-eligibility",
    title: "Return Eligibility",
    paragraphs: [
      "Return eligibility depends on the applicable product-specific conditions and the reason for requesting a return.",
    ],
    points: [
      "The product should be identifiable against the original order.",
      "Product condition may be assessed where relevant.",
      "Applicable product-specific return periods must be considered.",
      "Accessories and packaging may be required where appropriate.",
      "Defective, damaged, incorrect or misdescribed products will be assessed according to applicable consumer rights.",
    ],
  },
  {
    id: "return-period",
    title: "Return Request Period",
    paragraphs: [
      "Applicable return periods may vary by product.",
      "Customers should review the product-specific return information provided before purchase and in their order details.",
      "If no return period is displayed, contact customer support for clarification.",
      "Applicable statutory remedies remain unaffected.",
    ],
  },
  {
    id: "non-returnable-products",
    title: "Products With Return Restrictions",
    paragraphs: [
      "Certain products may have return restrictions based on their nature, condition or applicable product-specific terms.",
      "Any applicable restrictions should be disclosed before purchase.",
      "Return restrictions do not remove statutory remedies for defective, incorrect or misdescribed products.",
    ],
  },
  {
    id: "return-process",
    title: "How to Request a Return",
    points: [
      "Sign in to your Ruby Watch account.",
      "Open the My Orders section.",
      "Select the relevant delivered order.",
      "Check the product's return eligibility.",
      "Select the product and return quantity.",
      "Provide the reason and relevant information.",
      "Submit the return request where available.",
      "Review available updates in your order details.",
    ],
    paragraphs: [
      "If online return functionality is unavailable, contact customer support for assistance.",
    ],
  },
  {
    id: "return-assessment",
    title: "Return Assessment",
    paragraphs: [
      "Return requests may be reviewed to determine the appropriate resolution.",
      "Additional information or photographs may be requested where necessary.",
      "Approval, rejection or other available remedies will depend on the circumstances and applicable consumer protection requirements.",
    ],
  },
  {
    id: "return-shipping",
    title: "Return Pickup & Shipping",
    paragraphs: [
      "Return pickup or shipping instructions will depend on the product, delivery location and available logistics services.",
      "Any applicable return shipping charges should be communicated before the return is arranged.",
      "Customers should follow the instructions provided for the relevant return request.",
    ],
  },
  {
    id: "damaged-products",
    title: "Damaged, Defective or Incorrect Products",
    paragraphs: [
      "If you receive a damaged, defective, incorrect or misdescribed product, contact customer support promptly.",
      "Provide the order number and a description of the issue. Photographs may assist with assessment.",
      "Available remedies may include repair, replacement, return or refund as appropriate under applicable law.",
    ],
  },
  {
    id: "replacement",
    title: "Product Replacement",
    paragraphs: [
      "Replacement availability depends on the nature of the issue, product availability and applicable requirements.",
      "Where replacement is unavailable, other appropriate remedies may be considered.",
      "Contact customer support to confirm the available resolution.",
    ],
  },
  {
    id: "order-cancellation",
    title: "Order Cancellation",
    paragraphs: [
      "Eligible orders may be cancelled through the My Orders section before applicable cancellation restrictions take effect.",
      "Cancellation availability depends on order and payment status.",
      "If the cancellation option is unavailable, contact customer support.",
    ],
  },
  {
    id: "refund-eligibility",
    title: "Refund Eligibility",
    paragraphs: [
      "Refund eligibility depends on the circumstances of the cancellation, return, payment issue or other applicable remedy.",
      "The applicable refund amount will be determined using the relevant order information and legal requirements.",
    ],
    points: [
      "Eligible cancelled orders.",
      "Approved product returns.",
      "Confirmed payment-related issues.",
      "Other circumstances requiring a refund under applicable law.",
    ],
  },
  {
    id: "refund-method",
    title: "Refund Method",
    paragraphs: [
      "Refunds may be processed through the original payment method or another appropriate method where permitted and agreed.",
      "The available refund method depends on the payment provider and transaction details.",
      "Customers should not share OTPs, card PINs or account passwords to receive a refund.",
    ],
  },
  {
    id: "refund-timeline",
    title: "Refund Processing Time",
    paragraphs: [
      "Refund processing times depend on the applicable return assessment, payment method and payment service provider.",
      "The applicable processing timeline should be communicated when the refund is arranged.",
      "Contact customer support if a confirmed refund has not been received within the communicated timeline.",
    ],
  },
  {
    id: "refund-status",
    title: "Checking Refund Status",
    paragraphs: [
      "Customers can review available refund information in their order details.",
      "If additional assistance is required, provide the order number and relevant transaction reference to customer support.",
    ],
  },
  {
    id: "warranty",
    title: "Warranty Claims",
    paragraphs: [
      "Product warranties, where available, are subject to the relevant product-specific warranty terms.",
      "Warranty claims may follow a separate assessment process.",
      "Please review the warranty information provided with the purchased product.",
    ],
  },
  {
    id: "policy-updates",
    title: "Policy Updates",
    paragraphs: [
      "This policy may be updated to reflect changes in business practices or applicable legal requirements.",
      "Updates will not automatically remove rights relating to previously confirmed purchases.",
    ],
  },
  {
    id: "contact-information",
    title: "Return & Refund Support",
    paragraphs: [
      "For assistance with returns, cancellations, replacements or refunds, please visit our Contact Us page.",
    ],
    points: contactPoints,
  },
];

// ==========================================
// DEFAULT EXPORT
// ==========================================

export default privacyPolicySections;