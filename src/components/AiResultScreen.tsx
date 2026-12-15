import { CheckCircle2, ClipboardList, ExternalLink, Info, Loader2, MapPin, PlusCircle } from 'lucide-react';
import { buildGoogleMapsUrl } from '../lib/reportUtils.ts';
import type { Translations } from '../lib/i18n.ts';
import type { MangroveReport } from '../types/report.ts';
import { SeverityBadge } from './SeverityBadge.tsx';

interface AiResultScreenProps {
  t: Translations;
  isLoading: boolean;
  report: MangroveReport | null;
  onViewReports: () => void;
  onReportAnother: () => void;
}

export function AiResultScreen({
  t,
  isLoading,
  report,
  onViewReports,
  onReportAnother,
}: AiResultScreenProps) {
  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl bg-white border border-teal-950/10 p-8 sm:p-12 text-center space-y-4 shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
          <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-teal-950">
          {t.result.loadingTitle}
        </h1>
        <p className="text-sm sm:text-base text-teal-900/70">
          {t.result.loadingSubtitle}
        </p>
      </div>
    );
  }

  if (!report) {
    return null;
  }

  const mapsUrl = buildGoogleMapsUrl(report.location);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="rounded-3xl bg-white border border-teal-950/10 overflow-hidden shadow-xs">
        {report.photoDataUrl && (
          <img
            src={report.photoDataUrl}
            alt={report.assessment.issue}
            className="h-52 sm:h-64 w-full object-cover"
          />
        )}

        <div className="p-5 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-teal-950">
              {t.result.title}
            </h1>
            <SeverityBadge
              severity={report.assessment.severity}
              label={`${t.result.severityHeading}: ${t.severity[report.assessment.severity]}`}
            />
          </div>

          {report.usedFallback ? (
            <div className="flex items-start gap-3 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950">
              <Info className="h-5 w-5 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
              <p>{t.result.fallbackNotice}</p>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-950">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5" aria-hidden="true" />
              <p>{t.result.savedNotice}</p>
            </div>
          )}

          <dl className="space-y-4 divide-y divide-teal-950/10">
            <div className="pt-1">
              <dt className="text-xs font-semibold text-teal-900/65">
                {t.result.issueHeading}
              </dt>
              <dd className="mt-1 text-lg font-semibold text-teal-950">
                {report.assessment.issue}
              </dd>
            </div>

            <div className="pt-4">
              <dt className="text-xs font-semibold text-teal-900/65">
                {t.result.summaryHeading}
              </dt>
              <dd className="mt-1 text-base leading-relaxed text-teal-950/85">
                {report.assessment.summary}
              </dd>
            </div>

            <div className="pt-4">
              <dt className="text-xs font-semibold text-teal-900/65">
                {t.result.actionHeading}
              </dt>
              <dd className="mt-1 text-base leading-relaxed text-teal-950/90 font-medium">
                {report.assessment.suggestedAction}
              </dd>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <dt className="text-xs font-semibold text-teal-900/65">
                  {t.result.locationHeading}
                </dt>
                <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-teal-950">
                  <MapPin className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>{report.location.label}</span>
                </dd>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-teal-900/15 bg-teal-50 px-3.5 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                <span>{t.result.openMaps}</span>
                <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </dl>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onViewReports}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.result.viewReportsBtn}</span>
            </button>
            <button
              type="button"
              onClick={onReportAnother}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-teal-900/20 bg-white px-5 py-3 text-sm font-semibold text-teal-950 hover:bg-teal-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.result.reportAnotherBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
