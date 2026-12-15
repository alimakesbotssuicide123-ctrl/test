import { Camera, ClipboardList, ExternalLink, MapPin } from 'lucide-react';
import { buildGoogleMapsUrl, formatReportTimestamp } from '../lib/reportUtils.ts';
import type { Translations } from '../lib/i18n.ts';
import type { Language, MangroveReport } from '../types/report.ts';
import { SeverityBadge } from './SeverityBadge.tsx';

interface ReportListScreenProps {
  language: Language;
  t: Translations;
  reports: MangroveReport[];
  onStartReport: () => void;
}

export function ReportListScreen({
  language,
  t,
  reports,
  onStartReport,
}: ReportListScreenProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-teal-950">
          {t.reportList.title}
        </h1>
        <p className="text-sm sm:text-base text-teal-900/70">
          {t.reportList.subtitle}
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="rounded-3xl bg-white border border-teal-950/10 p-8 sm:p-12 text-center space-y-4 shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
            <ClipboardList className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-teal-950">
            {t.reportList.emptyTitle}
          </h2>
          <p className="mx-auto max-w-md text-sm sm:text-base text-teal-900/70">
            {t.reportList.emptySubtitle}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartReport}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.reportList.emptyCta}</span>
            </button>
          </div>
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="report-list">
          {reports.map((report) => {
            const mapsUrl = buildGoogleMapsUrl(report.location);
            const formattedTime = formatReportTimestamp(report.createdAt, language);
            const issueLabel = report.assessment.issue || t.issues[report.issueType];

            return (
              <li
                key={report.id}
                className="rounded-2xl bg-white border border-teal-950/10 overflow-hidden shadow-xs flex flex-col"
              >
                <div className="flex items-start gap-4 p-4 sm:p-5">
                  <img
                    src={report.photoDataUrl}
                    alt={issueLabel}
                    className="h-24 w-24 shrink-0 rounded-xl object-cover bg-teal-50 border border-teal-950/10"
                  />

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h2 className="text-base font-semibold text-teal-950 leading-snug">
                        {issueLabel}
                      </h2>
                      <SeverityBadge
                        severity={report.assessment.severity}
                        label={t.severity[report.assessment.severity]}
                      />
                    </div>

                    <div className="text-xs text-teal-900/65 tabular-nums flex flex-wrap items-center gap-1.5">
                      <time dateTime={report.createdAt}>{formattedTime}</time>
                      {report.usedFallback && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{t.reportList.fallbackTag}</span>
                        </>
                      )}
                    </div>

                    {report.note && (
                      <p className="text-sm text-teal-950/80 line-clamp-2">
                        {t.reportList.notePrefix} {report.note}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-teal-950/10 bg-teal-50/40 px-4 py-2.5 sm:px-5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-900/80 truncate">
                    <MapPin className="h-3.5 w-3.5 text-teal-700 shrink-0" aria-hidden="true" />
                    <span className="truncate">{report.location.label}</span>
                  </span>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100/70 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                  >
                    <span>{t.reportList.openMaps}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
