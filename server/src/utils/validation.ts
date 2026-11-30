export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

// Returns a list of problems. An empty list means the input is valid.
export function validateSignup(input: Partial<Record<keyof SignupInput, unknown>>): string[] {
  const errors: string[] = [];
  const { name, email, password } = input;

  if (typeof name !== "string" || name.trim().length < 2) {
    errors.push("Name must be at least 2 characters.");
  } else if (name.trim().length > 50) {
    errors.push("Name must be 50 characters or fewer.");
  }

  if (typeof email !== "string" || !EMAIL_PATTERN.test(email.trim())) {
    errors.push("Please enter a valid email address.");
  }

  if (typeof password !== "string" || password.length < 8) {
    errors.push("Password must be at least 8 characters.");
  } else if (password.length > 72) {
    errors.push("Password must be 72 characters or fewer.");
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.push("Password must include at least one letter and one number.");
  }

  return errors;
}
