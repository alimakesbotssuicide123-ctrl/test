import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGoogleMapsUrl,
  parseStoredReports,
  saveReportToStorage,
  validateReportInput,
} from './reportUtils.ts';
import type { MangroveReport } from '../types/report.ts';

test('buildGoogleMapsUrl prefers coordinates when present', () => {
  const url = buildGoogleMapsUrl({
    label: 'Marawah Reserve',
    lat: 24.281234,
    lng: 53.265432,
  });
  assert.equal(
    url,
    'https://www.google.com/maps/search/?api=1&query=24.281234,53.265432'
  );
});

test('buildGoogleMapsUrl falls back to encoded text query when coordinates missing', () => {
  const url = buildGoogleMapsUrl({ label: 'Mirfa Mangrove Lagoon' });
  assert.equal(
    url,
    'https://www.google.com/maps/search/?api=1&query=Mirfa%20Mangrove%20Lagoon'
  );
});

test('validateReportInput requires photo and either coordinates or manual location', () => {
  assert.deepEqual(
    validateReportInput({
      issueType: 'litter',
      photoDataUrl: '',
      locationLabel: '',
    }),
    ['missing_photo', 'missing_location']
  );

  assert.deepEqual(
    validateReportInput({
      issueType: 'oil_sheen',
      photoDataUrl: 'data:image/jpeg;base64,abc',
      locationLabel: '',
      lat: 24.1,
      lng: 53.2,
    }),
    []
  );
});

test('saveReportToStorage persists and parseStoredReports restores valid reports', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
  };

  const report: MangroveReport = {
    id: 'r1',
    issueType: 'litter',
    photoDataUrl: 'data:image/jpeg;base64,xyz',
    note: 'Bags near boardwalk',
    location: { label: 'Mirfa Lagoon' },
    createdAt: '2026-12-15T10:00:00.000Z',
    assessment: {
      issue: 'Coastal Litter',
      severity: 'medium',
      summary: 'Plastic waste near boardwalk.',
      suggestedAction: 'Notify cleanup crew.',
    },
    usedFallback: false,
  };

  const saved = saveReportToStorage(report, mockStorage);
  assert.equal(saved.length, 1);

  const restored = parseStoredReports(mockStorage.getItem('mangrove_watch_reports_v1'));
  assert.equal(restored.length, 1);
  assert.equal(restored[0].id, 'r1');
  assert.equal(restored[0].assessment.severity, 'medium');
});
