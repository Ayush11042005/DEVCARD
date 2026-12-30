const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

const integerFormatter = new Intl.NumberFormat('en-US');

const monthYearFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
});

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const resetTimeFormatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
});

export function formatCount(value: number): string {
  if (value >= 10000) {
    return compactFormatter.format(value);
  }
  return integerFormatter.format(value);
}

export function formatExactCount(value: number): string {
  return integerFormatter.format(value);
}

export function formatPercentage(value: number): string {
  if (value > 0 && value < 0.1) return '<0.1%';
  if (value >= 10 || Math.abs(value - Math.round(value)) < 0.05) {
    return `${Math.round(value)}%`;
  }
  return `${value.toFixed(1)}%`;
}

export function formatMemberSince(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return monthYearFormatter.format(date);
}

export function formatUpdatedDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return shortDateFormatter.format(date);
}

export function formatResetTime(resetAtMs: number | undefined): string {
  if (!resetAtMs || Number.isNaN(resetAtMs)) {
    return 'shortly';
  }

  const date = new Date(resetAtMs);
  const timeText = resetTimeFormatter.format(date);
  const diffMs = resetAtMs - Date.now();

  if (diffMs <= 0) {
    return `at ${timeText} (ready now)`;
  }

  const diffMinutes = Math.ceil(diffMs / 60000);
  if (diffMinutes === 1) {
    return `at ${timeText} (in about 1 minute)`;
  }
  if (diffMinutes < 60) {
    return `at ${timeText} (in about ${diffMinutes} minutes)`;
  }

  return `at ${timeText}`;
}
