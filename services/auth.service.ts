
import api from "@/lib/api";
import { ApiError } from "@/lib/apiError";
import { apiConfig } from "@/config/api";
import { isApiMode, isLocalMode } from "@/config/dataSource";
import { STORAGE_KEYS } from "@/config/storageKeys";
import { localDatabase } from "@/lib/localDatabase";

import {
  normalizeEmail,
  validateLogin,
  validateRegister,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword,
  validateProfile,
} from "@/lib/validations/auth.schema";

import type {
  User,
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  ChangePasswordPayload,
  UpdateProfilePayload,
} from "@/types/auth";

import type {
  LocalUserRecord,
  LocalPasswordVerifier,
} from "@/types/user";

// ==========================================
// CONFIGURATION
// ==========================================

interface MessageResponse {
  message?: string;
}

type UserResponse = User | { user: User };

const endpoints = apiConfig.endpoints.auth;

const requestOptions = {
  credentials: "include" as const,
};

const PASSWORD_ITERATIONS = 600_000;

// ==========================================
// API MODE VALIDATION
// ==========================================

function ensureApiMode(): void {
  if (!isApiMode) {
    throw new ApiError(
      "Authentication requires a configured backend API.",
      503
    );
  }

  if (!apiConfig.baseUrl) {
    throw new ApiError(
      "Authentication API URL is not configured.",
      503
    );
  }
}

// ==========================================
// FORM VALIDATION
// ==========================================

function assertValid(errors: object): void {
  const entries = Object.entries(errors);

  if (entries.length === 0) return;

  const fieldErrors = Object.fromEntries(
    entries.map(([field, message]) => [
      field,
      [String(message)],
    ])
  );

  throw new ApiError(
    String(entries[0][1]),
    422,
    fieldErrors
  );
}

// ==========================================
// USER VALIDATION
// ==========================================

function validateUser(user: User): User {
  if (
    !user ||
    typeof user.id !== "string" ||
    !user.id ||
    typeof user.email !== "string" ||
    typeof user.firstName !== "string" ||
    typeof user.lastName !== "string" ||
    !["customer", "admin"].includes(user.role)
  ) {
    throw new ApiError(
      "Invalid user information.",
      502
    );
  }

  if (!user.isActive) {
    throw new ApiError(
      "Your account is inactive.",
      403
    );
  }

  return user;
}

function extractUser(response: UserResponse): User {
  if (!response || typeof response !== "object") {
    throw new ApiError(
      "Invalid authentication response.",
      502
    );
  }

  return validateUser(
    "user" in response ? response.user : response
  );
}

function normalizeAuthResponse(
  response: AuthResponse
): AuthResponse {
  if (!response?.user) {
    throw new ApiError(
      "User information is missing.",
      502
    );
  }

  return {
    user: validateUser(response.user),
    message: response.message,
  };
}

// ==========================================
// LOCAL MODE VALIDATION
// ==========================================

function ensureLocalMode(): void {
  if (!isLocalMode || typeof window === "undefined") {
    throw new ApiError(
      "Local authentication is unavailable.",
      503
    );
  }
}

function getBrowserCrypto(): Crypto {
  ensureLocalMode();

  if (!window.crypto?.subtle) {
    throw new ApiError(
      "Local authentication requires HTTPS or localhost.",
      503
    );
  }

  return window.crypto;
}

// ==========================================
// PASSWORD HASHING HELPERS
// ==========================================

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  if (
    !hex ||
    hex.length % 2 !== 0 ||
    !/^[a-f0-9]+$/i.test(hex)
  ) {
    throw new ApiError(
      "Invalid password verifier.",
      500
    );
  }

  const bytes = new Uint8Array(hex.length / 2);

  for (let index = 0; index < bytes.length; index++) {
    bytes[index] = parseInt(
      hex.slice(index * 2, index * 2 + 2),
      16
    );
  }

  return bytes;
}

async function derivePassword(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number
): Promise<string> {
  const browserCrypto = getBrowserCrypto();

  const key = await browserCrypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await browserCrypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt,
      iterations,
    },
    key,
    256
  );

  return bytesToHex(new Uint8Array(bits));
}

// ==========================================
// CREATE PASSWORD VERIFIER
// ==========================================

async function createPasswordVerifier(
  password: string
): Promise<LocalPasswordVerifier> {
  const browserCrypto = getBrowserCrypto();

  const salt = browserCrypto.getRandomValues(
    new Uint8Array(16)
  );

  const digest = await derivePassword(
    password,
    salt,
    PASSWORD_ITERATIONS
  );

  return {
    algorithm: "PBKDF2",
    hash: "SHA-256",
    iterations: PASSWORD_ITERATIONS,
    salt: bytesToHex(salt),
    digest,
  };
}

// ==========================================
// VERIFY PASSWORD
// ==========================================

async function verifyPassword(
  password: string,
  verifier: LocalPasswordVerifier
): Promise<boolean> {
  if (
    !verifier ||
    verifier.algorithm !== "PBKDF2" ||
    verifier.hash !== "SHA-256" ||
    verifier.iterations !== PASSWORD_ITERATIONS ||
    typeof verifier.salt !== "string" ||
    !/^[a-f0-9]{32}$/i.test(verifier.salt) ||
    typeof verifier.digest !== "string" ||
    !/^[a-f0-9]{64}$/i.test(verifier.digest)
  ) {
    return false;
  }

  const digest = await derivePassword(
    password,
    hexToBytes(verifier.salt),
    verifier.iterations
  );

  let difference = 0;

  for (let index = 0; index < digest.length; index++) {
    difference |=
      digest.charCodeAt(index) ^
      verifier.digest.charCodeAt(index);
  }

  return difference === 0;
}

// ==========================================
// PUBLIC CUSTOMER PROFILE
// ==========================================

function toPublicUser(record: LocalUserRecord): User {
  return {
    id: record.id,
    firstName: record.firstName,
    lastName: record.lastName,
    email: record.email,
    phone: record.phone,
    avatar: record.avatar,

    // Local registration never grants admin access.
    role: "customer",

    isActive: record.isActive,
    isEmailVerified: record.isEmailVerified,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

// ==========================================
// LOCAL SESSION
// ==========================================

interface LocalSession {
  userId: string;
  createdAt: string;
}

function saveLocalSession(userId: string): void {
  ensureLocalMode();

  const session: LocalSession = {
    userId,
    createdAt: new Date().toISOString(),
  };

  localDatabase.write(
    STORAGE_KEYS.USER,
    session
  );
}

function clearLocalSession(): void {
  ensureLocalMode();

  localDatabase.clear(STORAGE_KEYS.USER);
}

// ==========================================
// GET LOCAL CUSTOMER RECORD
// ==========================================

function getLocalUserRecord(): LocalUserRecord {
  ensureLocalMode();

  const session = localDatabase.read<LocalSession | null>(
    STORAGE_KEYS.USER,
    null
  );

  if (
    !session ||
    typeof session.userId !== "string" ||
    !session.userId
  ) {
    throw new ApiError(
      "Please sign in to continue.",
      401
    );
  }

  const record =
    localDatabase.getById<LocalUserRecord>(
      STORAGE_KEYS.USERS,
      session.userId
    );

  if (!record || record.role !== "customer") {
    clearLocalSession();

    throw new ApiError(
      "Your session has expired. Please sign in again.",
      401
    );
  }

  if (!record.isActive) {
    clearLocalSession();

    throw new ApiError(
      "Your account is inactive.",
      403
    );
  }

  return record;
}

// ==========================================
// LOCAL LOGIN
// ==========================================

async function loginLocal(
  payload: LoginPayload
): Promise<AuthResponse> {
  ensureLocalMode();

  const email = normalizeEmail(payload.email);

  const record = localDatabase.find<LocalUserRecord>(
    STORAGE_KEYS.USERS,
    (user) => user.email === email
  );

  if (
    !record ||
    record.role !== "customer" ||
    !(await verifyPassword(
      payload.password,
      record.passwordVerifier
    ))
  ) {
    throw new ApiError(
      "Invalid email or password.",
      401
    );
  }

  const user = validateUser(toPublicUser(record));

  saveLocalSession(user.id);

  return {
    user,
    message: "Login successful.",
  };
}

// ==========================================
// LOCAL REGISTRATION
// ==========================================

async function registerLocal(
  payload: RegisterPayload
): Promise<AuthResponse> {
  ensureLocalMode();

  const email = normalizeEmail(payload.email);

  const existingUser =
    localDatabase.find<LocalUserRecord>(
      STORAGE_KEYS.USERS,
      (user) => user.email === email
    );

  if (existingUser) {
    throw new ApiError(
      "An account with this email already exists.",
      409
    );
  }

  const passwordVerifier =
    await createPasswordVerifier(payload.password);

  const now = new Date().toISOString();

  const record: LocalUserRecord = {
    id: localDatabase.generateId("customer"),

    firstName: payload.firstName.trim(),
    lastName: payload.lastName.trim(),

    email,
    phone: payload.phone?.trim() || undefined,

    role: "customer",

    isActive: true,
    isEmailVerified: false,

    createdAt: now,
    updatedAt: now,

    passwordVerifier,
  };

  await localDatabase.transaction(
    [STORAGE_KEYS.USERS],
    (database) => {
      const duplicate =
        database.find<LocalUserRecord>(
          STORAGE_KEYS.USERS,
          (user) => user.email === email
        );

      if (duplicate) {
        throw new ApiError(
          "An account with this email already exists.",
          409
        );
      }

      database.create(
        STORAGE_KEYS.USERS,
        record
      );
    }
  );

  saveLocalSession(record.id);

  return {
    user: toPublicUser(record),
    message: "Account created successfully.",
  };
}

// ==========================================
// LOGIN
// ==========================================

export async function login(
  payload: LoginPayload
): Promise<AuthResponse> {
  assertValid(validateLogin(payload));

  if (isLocalMode) {
    return loginLocal(payload);
  }

  ensureApiMode();

  const response = await api.post<AuthResponse>(
    endpoints.login,
    {
      email: normalizeEmail(payload.email),
      password: payload.password,
      rememberMe: payload.rememberMe ?? false,
    },
    requestOptions
  );

  return normalizeAuthResponse(response);
}

// ==========================================
// REGISTER
// ==========================================

export async function register(
  payload: RegisterPayload
): Promise<AuthResponse> {
  assertValid(validateRegister(payload));

  if (isLocalMode) {
    return registerLocal(payload);
  }

  ensureApiMode();

  const response = await api.post<AuthResponse>(
    endpoints.register,
    {
      firstName: payload.firstName.trim(),
      lastName: payload.lastName.trim(),
      email: normalizeEmail(payload.email),
      phone: payload.phone?.trim() || undefined,
      password: payload.password,
      confirmPassword: payload.confirmPassword,
      acceptTerms: payload.acceptTerms,
    },
    requestOptions
  );

  return normalizeAuthResponse(response);
}

// ==========================================
// LOGOUT
// ==========================================

export async function logout(): Promise<void> {
  if (isLocalMode) {
    clearLocalSession();
    return;
  }

  ensureApiMode();

  try {
    await api.post<void>(
      endpoints.logout,
      undefined,
      requestOptions
    );
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 401
    ) {
      return;
    }

    throw error;
  }
}

// ==========================================
// CURRENT USER
// ==========================================

export async function getCurrentUser(): Promise<User> {
  if (isLocalMode) {
    return toPublicUser(getLocalUserRecord());
  }

  ensureApiMode();

  const response = await api.get<UserResponse>(
    endpoints.profile,
    requestOptions
  );

  return extractUser(response);
}

// ==========================================
// RESTORE SESSION
// ==========================================

export async function restoreSession(): Promise<User | null> {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return await getCurrentUser();
  } catch (error) {
    if (
      error instanceof ApiError &&
      [401, 403].includes(error.status)
    ) {
      return null;
    }

    throw error;
  }
}

// ==========================================
// AUTHENTICATION STATUS
// ==========================================

export async function isAuthenticated(): Promise<boolean> {
  return Boolean(await restoreSession());
}

// ==========================================
// NORMALIZE PROFILE UPDATE
// ==========================================

function normalizeProfile(
  payload: UpdateProfilePayload
): UpdateProfilePayload {
  return {
    ...(payload.firstName !== undefined && {
      firstName: payload.firstName.trim(),
    }),

    ...(payload.lastName !== undefined && {
      lastName: payload.lastName.trim(),
    }),

    ...(payload.phone !== undefined && {
      phone: payload.phone.trim(),
    }),

    ...(payload.avatar !== undefined && {
      avatar: payload.avatar,
    }),
  };
}

// ==========================================
// UPDATE PROFILE
// ==========================================

export async function updateProfile(
  payload: UpdateProfilePayload
): Promise<User> {
  assertValid(validateProfile(payload));

  const changes = normalizeProfile(payload);

  if (isLocalMode) {
    const currentUser = getLocalUserRecord();

    const updated =
      await localDatabase.transaction(
        [STORAGE_KEYS.USERS],
        (database) =>
          database.update<LocalUserRecord>(
            STORAGE_KEYS.USERS,
            currentUser.id,
            {
              ...changes,
              updatedAt: new Date().toISOString(),
            }
          )
      );

    return toPublicUser(updated);
  }

  ensureApiMode();

  const response = await api.patch<UserResponse>(
    endpoints.profile,
    changes,
    requestOptions
  );

  return extractUser(response);
}

// ==========================================
// FORGOT PASSWORD
// ==========================================

export async function forgotPassword(
  payload: ForgotPasswordPayload
): Promise<MessageResponse> {
  assertValid(validateForgotPassword(payload));

  if (isLocalMode) {
    throw new ApiError(
      "Email password recovery requires a backend connection.",
      503
    );
  }

  ensureApiMode();

  await api.post<MessageResponse>(
    endpoints.forgotPassword,
    {
      email: normalizeEmail(payload.email),
    },
    requestOptions
  );

  return {
    message:
      "If an account exists for this email, password reset instructions will be sent.",
  };
}

// ==========================================
// RESET PASSWORD
// ==========================================

export async function resetPassword(
  payload: ResetPasswordPayload
): Promise<MessageResponse> {
  assertValid(validateResetPassword(payload));

  if (isLocalMode) {
    throw new ApiError(
      "Password recovery requires a verified backend reset token.",
      503
    );
  }

  ensureApiMode();

  const response = await api.post<MessageResponse>(
    endpoints.resetPassword,
    payload,
    requestOptions
  );

  return {
    message:
      response?.message ||
      "Password reset successfully.",
  };
}

// ==========================================
// CHANGE PASSWORD
// ==========================================

export async function changePassword(
  payload: ChangePasswordPayload
): Promise<MessageResponse> {
  assertValid(validateChangePassword(payload));

  if (isLocalMode) {
    const currentUser = getLocalUserRecord();

    const valid = await verifyPassword(
      payload.currentPassword,
      currentUser.passwordVerifier
    );

    if (!valid) {
      throw new ApiError(
        "Current password is incorrect.",
        422
      );
    }

    const passwordVerifier =
      await createPasswordVerifier(payload.newPassword);

    await localDatabase.transaction(
      [STORAGE_KEYS.USERS],
      (database) => {
        const latest =
          database.getById<LocalUserRecord>(
            STORAGE_KEYS.USERS,
            currentUser.id
          );

        if (
          !latest ||
          !latest.isActive ||
          latest.passwordVerifier.digest !==
            currentUser.passwordVerifier.digest ||
          latest.passwordVerifier.salt !==
            currentUser.passwordVerifier.salt
        ) {
          throw new ApiError(
            "Account information changed. Please try again.",
            409
          );
        }

        database.update<LocalUserRecord>(
          STORAGE_KEYS.USERS,
          currentUser.id,
          {
            passwordVerifier,
            updatedAt: new Date().toISOString(),
          }
        );
      }
    );

    return {
      message: "Password changed successfully.",
    };
  }

  ensureApiMode();

  throw new ApiError(
    "Change password endpoint is not configured.",
    501
  );
}

// ==========================================
// ERROR HELPER
// ==========================================

export function getAuthErrorMessage(
  error: unknown
): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

// ==========================================
// SERVICE EXPORT
// ==========================================

export const authService = {
  login,
  register,
  logout,
  getCurrentUser,
  restoreSession,
  isAuthenticated,
  updateProfile,
  forgotPassword,
  resetPassword,
  changePassword,
  getAuthErrorMessage,
};

export default authService;
