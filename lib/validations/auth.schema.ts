import type {
  LoginPayload,
  RegisterPayload,
  ForgotPasswordPayload,
  ResetPasswordPayload,
  ChangePasswordPayload,
  UpdateProfilePayload,
} from "@/types/auth";

export type ValidationErrors<T> = Partial<
  Record<keyof T, string>
>;

export const normalizeEmail = (email: string) =>
  email.trim().toLowerCase();

export const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const isValidPhone = (phone: string) =>
  /^[6-9]\d{9}$/.test(phone.trim());

export function validatePassword(
  password: string
): string | undefined {
  if (!password) return "Password is required.";

  if (password.length < 8)
    return "Password must contain at least 8 characters.";

  if (password.length > 128)
    return "Password cannot exceed 128 characters.";

  return undefined;
}

export function validateLogin(
  data: LoginPayload
): ValidationErrors<LoginPayload> {
  const errors: ValidationErrors<LoginPayload> = {};

  if (!isValidEmail(data.email))
    errors.email = "Enter a valid email address.";

  if (!data.password)
    errors.password = "Password is required.";

  return errors;
}

export function validateRegister(
  data: RegisterPayload
): ValidationErrors<RegisterPayload> {
  const errors: ValidationErrors<RegisterPayload> = {};

  if (!data.firstName.trim())
    errors.firstName = "First name is required.";
  else if (data.firstName.trim().length > 50)
    errors.firstName = "Maximum 50 characters allowed.";

  if (!data.lastName.trim())
    errors.lastName = "Last name is required.";
  else if (data.lastName.trim().length > 50)
    errors.lastName = "Maximum 50 characters allowed.";

  if (!isValidEmail(data.email))
    errors.email = "Enter a valid email address.";

  if (data.phone?.trim() && !isValidPhone(data.phone))
    errors.phone = "Enter a valid 10-digit mobile number.";

  const passwordError = validatePassword(data.password);

  if (passwordError)
    errors.password = passwordError;

  if (!data.confirmPassword)
    errors.confirmPassword = "Confirm your password.";
  else if (data.password !== data.confirmPassword)
    errors.confirmPassword = "Passwords do not match.";

  if (!data.acceptTerms)
    errors.acceptTerms = "Please accept the terms and conditions.";

  return errors;
}

export function validateForgotPassword(
  data: ForgotPasswordPayload
): ValidationErrors<ForgotPasswordPayload> {
  const errors: ValidationErrors<ForgotPasswordPayload> = {};

  if (!isValidEmail(data.email))
    errors.email = "Enter a valid email address.";

  return errors;
}

export function validateResetPassword(
  data: ResetPasswordPayload
): ValidationErrors<ResetPasswordPayload> {
  const errors: ValidationErrors<ResetPasswordPayload> = {};

  if (!data.token.trim())
    errors.token = "Invalid password reset token.";

  const passwordError = validatePassword(data.password);

  if (passwordError)
    errors.password = passwordError;

  if (data.password !== data.confirmPassword)
    errors.confirmPassword = "Passwords do not match.";

  return errors;
}

export function validateChangePassword(
  data: ChangePasswordPayload
): ValidationErrors<ChangePasswordPayload> {
  const errors: ValidationErrors<ChangePasswordPayload> = {};

  if (!data.currentPassword)
    errors.currentPassword = "Current password is required.";

  const passwordError = validatePassword(data.newPassword);

  if (passwordError)
    errors.newPassword = passwordError;
  else if (data.currentPassword === data.newPassword)
    errors.newPassword = "Choose a different password.";

  if (data.newPassword !== data.confirmPassword)
    errors.confirmPassword = "Passwords do not match.";

  return errors;
}

export function validateProfile(
  data: UpdateProfilePayload
): ValidationErrors<UpdateProfilePayload> {
  const errors: ValidationErrors<UpdateProfilePayload> = {};

  if (
    data.firstName !== undefined &&
    (!data.firstName.trim() ||
      data.firstName.trim().length > 50)
  ) {
    errors.firstName = "Enter a valid first name.";
  }

  if (
    data.lastName !== undefined &&
    (!data.lastName.trim() ||
      data.lastName.trim().length > 50)
  ) {
    errors.lastName = "Enter a valid last name.";
  }

  if (data.phone?.trim() && !isValidPhone(data.phone))
    errors.phone = "Enter a valid mobile number.";

  return errors;
}

export function hasValidationErrors<T extends object>(
  errors: ValidationErrors<T>
): boolean {
  return Object.keys(errors).length > 0;
}

export const authValidation = {
  login: validateLogin,
  register: validateRegister,
  forgotPassword: validateForgotPassword,
  resetPassword: validateResetPassword,
  changePassword: validateChangePassword,
  profile: validateProfile,
};

export default authValidation;