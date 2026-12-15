import { AlertCircle, Database, ShieldAlert } from 'lucide-react';
import type { Translations } from '../lib/i18n.ts';
import { SeverityBadge } from './SeverityBadge.tsx';

interface AboutLimitsScreenProps {
  t: Translations;
}

export function AboutLimitsScreen({ t }: AboutLimitsScreenProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-teal-950">
          {t.about.title}
        </h1>
        <p className="text-sm sm:text-base text-teal-900/75">
          {t.about.subtitle}
        </p>
      </div>

      <section className="rounded-3xl bg-white border border-teal-950/10 p-5 sm:p-7 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5 text-teal-950">
          <ShieldAlert className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
          <h2 className="text-lg font-semibold">{t.about.screeningTitle}</h2>
        </div>
        <p className="text-sm sm:text-base leading-relaxed text-teal-950/80">
          {t.about.screeningBody}
        </p>
      </section>

      <section className="rounded-3xl bg-white border border-teal-950/10 p-5 sm:p-7 shadow-xs space-y-4">
        <h2 className="text-lg font-semibold text-teal-950">
          {t.about.tiersTitle}
        </h2>
        <ul className="divide-y divide-teal-950/10">
          {t.about.tiers.map((item) => (
            <li
              key={item.tier}
              className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4"
            >
              <div className="flex items-center gap-3 sm:w-48 shrink-0">
                <SeverityBadge
                  severity={item.tier}
                  label={t.severity[item.tier]}
                />
                <span className="text-sm font-semibold text-teal-950 tabular-nums">
                  {item.range}
                </span>
              </div>
              <p className="text-sm text-teal-950/75 leading-relaxed">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-white border border-teal-950/10 p-5 sm:p-7 shadow-xs space-y-4">
        <h2 className="text-lg font-semibold text-teal-950">
          {t.about.weightsTitle}
        </h2>
        <ul className="divide-y divide-teal-950/10">
          {t.about.weightsList.map((item) => (
            <li
              key={item.label}
              className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-4"
            >
              <span className="w-12 shrink-0 text-base font-bold text-teal-800 tabular-nums">
                {item.weight}
              </span>
              <div className="space-y-0.5 min-w-0">
                <div className="text-sm sm:text-base font-semibold text-teal-950">
                  {item.label}
                </div>
                <p className="text-sm text-teal-950/75 leading-relaxed">
                  {item.detail}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-white border border-teal-950/10 p-5 sm:p-7 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5 text-teal-950">
          <AlertCircle className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
          <h2 className="text-lg font-semibold">{t.about.limitsTitle}</h2>
        </div>
        <ul className="space-y-2.5 text-sm sm:text-base leading-relaxed text-teal-950/80 list-disc ps-5">
          {t.about.limitsNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-white border border-teal-950/10 p-5 sm:p-7 shadow-xs space-y-2.5">
        <div className="flex items-center gap-2.5 text-teal-950">
          <Database className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
          <h2 className="text-lg font-semibold">{t.about.dataTitle}</h2>
        </div>
        <p className="text-sm sm:text-base leading-relaxed text-teal-950/80">
          {t.about.dataBody}
        </p>
        <p className="text-sm sm:text-base leading-relaxed text-teal-950 font-medium">
          {t.about.serverStorageNote}
        </p>
      </section>
    </div>
  );
}
