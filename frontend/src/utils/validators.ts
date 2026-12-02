const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-z0-9_]+$/;
const DIGITS_ONLY_REGEX = /^\d+$/;

export function validateFullName(fullName: string): string | undefined {
  const trimmed = fullName.trim();

  if (!trimmed) {
    return 'Please enter your full name.';
  }

  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters.';
  }

  return undefined;
}

export function validateUsername(username: string): string | undefined {
  const trimmed = username.trim();

  if (!trimmed) {
    return 'Please choose a username.';
  }

  if (trimmed.length < 3 || trimmed.length > 24) {
    return 'Username must be between 3 and 24 characters.';
  }

  if (!USERNAME_REGEX.test(trimmed)) {
    return 'Use lowercase letters, numbers, or underscores only.';
  }

  return undefined;
}

export function validateEmail(email: string): string | undefined {
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    return 'Please enter your email address.';
  }

  if (!EMAIL_REGEX.test(trimmedEmail)) {
    return 'Please enter a valid email address.';
  }

  return undefined;
}

export function validatePassword(
  password: string,
  options?: { minLength?: number },
): string | undefined {
  if (!password) {
    return 'Please enter your password.';
  }

  if (options?.minLength && password.length < options.minLength) {
    return `Password must be at least ${options.minLength} characters.`;
  }

  return undefined;
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (!confirmPassword) {
    return 'Please confirm your password.';
  }

  if (password !== confirmPassword) {
    return 'Passwords do not match.';
  }

  return undefined;
}

export function validateOtpCode(code: string, length = 6): string | undefined {
  const trimmed = code.trim();

  if (!trimmed || trimmed.length < length) {
    return `Please enter the ${length}-digit verification code.`;
  }

  if (!DIGITS_ONLY_REGEX.test(trimmed)) {
    return 'Verification code must contain digits only.';
  }

  return undefined;
}

export type PasswordStrengthLevel = 'empty' | 'weak' | 'good' | 'strong';

export type PasswordStrengthResult = {
  level: PasswordStrengthLevel;
  label: '' | 'Weak' | 'Good' | 'Strong';
  score: 0 | 1 | 2 | 3;
};

export function validatePasswordStrength(
  password: string,
): PasswordStrengthResult {
  if (!password) {
    return { level: 'empty', label: '', score: 0 };
  }

  if (password.length < 6) {
    return { level: 'weak', label: 'Weak', score: 1 };
  }

  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  const diversityCount = [hasLower, hasUpper, hasNumber, hasSpecial].filter(
    Boolean,
  ).length;

  if (password.length >= 8 && diversityCount >= 3) {
    return { level: 'strong', label: 'Strong', score: 3 };
  }

  if (password.length >= 6 && diversityCount >= 2) {
    return { level: 'good', label: 'Good', score: 2 };
  }

  return { level: 'weak', label: 'Weak', score: 1 };
}

export type LoginValidationResult = {
  emailError?: string;
  passwordError?: string;
  isValid: boolean;
};

export function validateLoginForm(
  email: string,
  password: string,
): LoginValidationResult {
  const emailError = validateEmail(email);
  const passwordError = validatePassword(password);

  return {
    emailError,
    passwordError,
    isValid: !emailError && !passwordError,
  };
}

export type SignupValidationResult = {
  fullNameError?: string;
  usernameError?: string;
  emailError?: string;
  passwordError?: string;
  confirmPasswordError?: string;
  isValid: boolean;
};

export function validateSignupForm(values: {
  fullName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}): SignupValidationResult {
  const fullNameError = validateFullName(values.fullName);
  const usernameError = validateUsername(values.username);
  const emailError = validateEmail(values.email);
  const passwordError = validatePassword(values.password, { minLength: 8 });
  const confirmPasswordError = validateConfirmPassword(
    values.password,
    values.confirmPassword,
  );

  return {
    fullNameError,
    usernameError,
    emailError,
    passwordError,
    confirmPasswordError,
    isValid:
      !fullNameError &&
      !usernameError &&
      !emailError &&
      !passwordError &&
      !confirmPasswordError,
  };
}
