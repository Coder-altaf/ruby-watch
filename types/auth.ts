export type UserRole = "customer" | "admin";

export interface User {
  id: string;

  firstName: string;
  lastName: string;

  email: string;
  phone?: string;

  avatar?: string;

  role: UserRole;

  isActive: boolean;
  isEmailVerified: boolean;

  createdAt?: string;
  updatedAt?: string;
}

// ==========================================
// LOGIN
// ==========================================

export interface LoginPayload {
  email: string;
  password: string;
  rememberMe?: boolean;
}

// ==========================================
// REGISTER
// ==========================================

export interface RegisterPayload {
  firstName: string;
  lastName: string;

  email: string;
  phone?: string;

  password: string;
  confirmPassword: string;

  acceptTerms: boolean;
}

// ==========================================
// AUTH RESPONSE
// ==========================================

export interface AuthResponse {
  user: User;
  token?: string;
  message?: string;
}

// ==========================================
// UPDATE PROFILE
// ==========================================

export interface UpdateProfilePayload {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string;
}

// ==========================================
// FORGOT PASSWORD
// ==========================================

export interface ForgotPasswordPayload {
  email: string;
}

// ==========================================
// RESET PASSWORD
// ==========================================

export interface ResetPasswordPayload {
  token: string;
  password: string;
  confirmPassword: string;
}

// ==========================================
// CHANGE PASSWORD
// ==========================================

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// ==========================================
// AUTH STATE
// ==========================================

export interface AuthState {
  user: User | null;

  isAuthenticated: boolean;
  isInitialized: boolean;

  rememberMe: boolean;

  loading: boolean;
  error: string | null;
  successMessage: string | null;
}