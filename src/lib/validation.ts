const GITHUB_USERNAME_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export interface ValidationResult {
  valid: boolean;
  username: string;
  error: string | null;
}

export function normalizeUsernameInput(raw: string): string {
  return raw.trim().replace(/^@/, '').trim();
}

export function validateGitHubUsername(raw: string): ValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      valid: false,
      username: '',
      error: 'Enter a GitHub username to look up.',
    };
  }

  const withoutAt = trimmed.startsWith('@') ? trimmed.slice(1).trim() : trimmed;
  if (!withoutAt) {
    return {
      valid: false,
      username: '',
      error: 'Enter a username after the @ symbol.',
    };
  }

  if (withoutAt.length > 39) {
    return {
      valid: false,
      username: withoutAt,
      error: 'GitHub usernames can be at most 39 characters long.',
    };
  }

  if (withoutAt.startsWith('-') || withoutAt.endsWith('-')) {
    return {
      valid: false,
      username: withoutAt,
      error: 'GitHub usernames cannot start or end with a hyphen.',
    };
  }

  if (withoutAt.includes('--')) {
    return {
      valid: false,
      username: withoutAt,
      error: 'GitHub usernames cannot contain consecutive hyphens.',
    };
  }

  if (!GITHUB_USERNAME_REGEX.test(withoutAt)) {
    return {
      valid: false,
      username: withoutAt,
      error: 'Use only letters, numbers, and single hyphens.',
    };
  }

  return {
    valid: true,
    username: withoutAt,
    error: null,
  };
}
