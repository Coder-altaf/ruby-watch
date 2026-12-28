export const contactSubjects = [
  "General Enquiry",
  "Product Enquiry",
  "Order Related",
  "Payment Issue",
  "Shipping & Delivery",
  "Return & Refund",
  "Complaint",
  "Feedback",
  "Other",
] as const;

export type ContactSubject =
  (typeof contactSubjects)[number];

export interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  orderId: string;
  subject: string;
  message: string;
}

export type ContactErrors = Partial<
  Record<keyof ContactPayload, string>
>;

export function normalizeContact(
  data: ContactPayload
): ContactPayload {
  return {
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone.trim(),
    orderId: data.orderId.trim(),
    subject: data.subject.trim(),
    message: data.message.trim(),
  };
}

export function validateContact(
  payload: ContactPayload
): ContactErrors {
  const data = normalizeContact(payload);
  const errors: ContactErrors = {};

  if (data.name.length < 2) {
    errors.name = "Please enter your full name.";
  } else if (data.name.length > 100) {
    errors.name = "Name cannot exceed 100 characters.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Please enter a valid email address.";
  } else if (data.email.length > 254) {
    errors.email = "Email address is too long.";
  }

  if (
    data.phone &&
    !/^[6-9]\d{9}$/.test(data.phone)
  ) {
    errors.phone = "Enter a valid 10-digit mobile number.";
  }

  if (data.orderId.length > 100) {
    errors.orderId = "Order ID is too long.";
  }

  if (
    !contactSubjects.some(
      (subject) => subject === data.subject
    )
  ) {
    errors.subject = "Please select an enquiry type.";
  }

  if (data.message.length < 10) {
    errors.message = "Enter at least 10 characters.";
  } else if (data.message.length > 2000) {
    errors.message = "Message cannot exceed 2000 characters.";
  }

  return errors;
}