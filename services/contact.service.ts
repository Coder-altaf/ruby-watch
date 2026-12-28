import api from "@/lib/api";
import { ApiError } from "@/lib/apiError";

import {
  normalizeContact,
  validateContact,
  type ContactPayload,
} from "@/lib/validations/contact.schema";

interface ContactResponse {
  success?: boolean;
  message?: string;
}

export function isContactConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_API_URL?.trim() &&
    process.env.NEXT_PUBLIC_CONTACT_ENDPOINT?.trim()
  );
}

export async function submitContact(
  payload: ContactPayload
): Promise<ContactResponse> {
  const data = normalizeContact(payload);
  const errors = validateContact(data);

  if (Object.keys(errors).length > 0) {
    throw new ApiError(
      Object.values(errors)[0] ||
        "Please check your details.",
      422
    );
  }

  const endpoint =
    process.env.NEXT_PUBLIC_CONTACT_ENDPOINT?.trim();

  if (!isContactConfigured() || !endpoint) {
    throw new ApiError(
      "Online enquiry service is currently unavailable.",
      503
    );
  }

  const response = await api.post<ContactResponse>(
    endpoint,
    data
  );

  if (response?.success === false) {
    throw new ApiError(
      response.message || "Unable to send your message.",
      400
    );
  }

  return {
    success: true,
    message:
      response?.message ||
      "Your message has been submitted successfully.",
  };
}

export function getContactErrorMessage(
  error: unknown
): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export const contactService = {
  submitContact,
  isContactConfigured,
  getContactErrorMessage,
};

export default contactService;