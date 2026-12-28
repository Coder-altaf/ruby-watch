import { apiConfig } from "@/config/api";
import { ApiError } from "@/lib/apiError";
import type { ApiErrorResponse } from "@/types/api";

export interface RequestOptions extends RequestInit {
  timeout?: number;
}

async function request<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  if (!apiConfig.baseUrl) {
    throw new ApiError(
      "API base URL is not configured.",
      500
    );
  }

  const {
    timeout = apiConfig.timeout,
    signal: externalSignal,
    headers: customHeaders,
    ...requestOptions
  } = options;

  const controller = new AbortController();

  let timedOut = false;

  const handleExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal?.aborted) {
    controller.abort();
  } else {
    externalSignal?.addEventListener(
      "abort",
      handleExternalAbort,
      { once: true }
    );
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeout);

  const headers = new Headers(customHeaders);

  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const isFormData =
    typeof FormData !== "undefined" &&
    requestOptions.body instanceof FormData;

  if (
    requestOptions.body &&
    !isFormData &&
    !headers.has("Content-Type")
  ) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;

  const url =
    `${apiConfig.baseUrl}${normalizedEndpoint}`;

  try {
    const response = await fetch(url, {
      ...requestOptions,
      headers,
      signal: controller.signal,
      cache: requestOptions.cache ?? "no-store",
    });

    if (!response.ok) {
      let errorData: ApiErrorResponse | null = null;

      try {
        errorData = await response.json();
      } catch {
        errorData = null;
      }

      throw new ApiError(
        errorData?.message ||
          response.statusText ||
          "Something went wrong.",
        response.status,
        errorData?.errors
      );
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();

    if (!text) {
      return undefined as T;
    }

    try {
      return JSON.parse(text) as T;
    } catch {
      throw new ApiError(
        "Invalid JSON response from server.",
        502
      );
    }
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    if (controller.signal.aborted) {
      throw new ApiError(
        timedOut
          ? "Request timeout. Please try again."
          : "Request was cancelled.",
        timedOut ? 408 : 499
      );
    }

    throw new ApiError(
      "Unable to connect to the server.",
      503
    );
  } finally {
    clearTimeout(timeoutId);

    externalSignal?.removeEventListener(
      "abort",
      handleExternalAbort
    );
  }
}

function prepareBody(data?: unknown): BodyInit | undefined {
  if (data === undefined) {
    return undefined;
  }

  if (
    typeof FormData !== "undefined" &&
    data instanceof FormData
  ) {
    return data;
  }

  return JSON.stringify(data);
}

export const api = {
  get<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    return request<T>(endpoint, {
      ...options,
      method: "GET",
    });
  },

  post<T>(
    endpoint: string,
    data?: unknown,
    options: RequestOptions = {}
  ): Promise<T> {
    return request<T>(endpoint, {
      ...options,
      method: "POST",
      body: prepareBody(data),
    });
  },

  put<T>(
    endpoint: string,
    data?: unknown,
    options: RequestOptions = {}
  ): Promise<T> {
    return request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: prepareBody(data),
    });
  },

  patch<T>(
    endpoint: string,
    data?: unknown,
    options: RequestOptions = {}
  ): Promise<T> {
    return request<T>(endpoint, {
      ...options,
      method: "PATCH",
      body: prepareBody(data),
    });
  },

  delete<T = void>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    return request<T>(endpoint, {
      ...options,
      method: "DELETE",
    });
  },
};

export default api;