import type {
  IssueType,
  Language,
  MangroveReport,
  ReportLocation,
} from '../types/report.ts';

export const REPORTS_STORAGE_KEY = 'mangrove_watch_reports_v1';

export function buildGoogleMapsUrl(location: ReportLocation): string {
  if (
    typeof location.lat === 'number' &&
    Number.isFinite(location.lat) &&
    typeof location.lng === 'number' &&
    Number.isFinite(location.lng)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${location.lat.toFixed(6)},${location.lng.toFixed(6)}`;
  }
  const query = location.label.trim() || 'Al Dhafra, Abu Dhabi, UAE';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function formatReportTimestamp(iso: string, language: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  const locale = language === 'ar' ? 'ar-AE' : 'en-AE';
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function parseStoredReports(raw: string | null): MangroveReport[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is MangroveReport => {
      if (!item || typeof item !== 'object') return false;
      const r = item as Record<string, unknown>;
      return (
        typeof r.id === 'string' &&
        typeof r.issueType === 'string' &&
        typeof r.photoDataUrl === 'string' &&
        typeof r.createdAt === 'string' &&
        typeof r.location === 'object' &&
        r.location !== null &&
        typeof r.assessment === 'object' &&
        r.assessment !== null
      );
    });
  } catch {
    return [];
  }
}

export function loadReportsFromStorage(
  storage: Pick<Storage, 'getItem'> | undefined = typeof window !== 'undefined'
    ? window.localStorage
    : undefined
): MangroveReport[] {
  if (!storage) {
    return [];
  }
  return parseStoredReports(storage.getItem(REPORTS_STORAGE_KEY));
}

export function saveReportToStorage(
  report: MangroveReport,
  storage: Pick<Storage, 'getItem' | 'setItem'> | undefined = typeof window !== 'undefined'
    ? window.localStorage
    : undefined
): MangroveReport[] {
  const existing = loadReportsFromStorage(storage);
  const next = [report, ...existing].slice(0, 50);
  if (storage) {
    try {
      storage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // If storage quota is tight with large photos, trim older items and retry once.
      const trimmed = next.slice(0, 12);
      try {
        storage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(trimmed));
        return trimmed;
      } catch {
        return next;
      }
    }
  }
  return next;
}

export type ReportValidationError = 'missing_photo' | 'missing_location';

export function validateReportInput(params: {
  issueType: IssueType | '';
  photoDataUrl: string;
  locationLabel: string;
  lat?: number;
  lng?: number;
}): ReportValidationError[] {
  const errors: ReportValidationError[] = [];
  if (!params.photoDataUrl.trim()) {
    errors.push('missing_photo');
  }
  const hasCoords =
    typeof params.lat === 'number' &&
    Number.isFinite(params.lat) &&
    typeof params.lng === 'number' &&
    Number.isFinite(params.lng);
  if (!hasCoords && !params.locationLabel.trim()) {
    errors.push('missing_location');
  }
  return errors;
}
