import { useEffect, useState } from 'react';
import { AiResultScreen } from './components/AiResultScreen.tsx';
import { HomeScreen } from './components/HomeScreen.tsx';
import { MobileTabBar } from './components/MobileTabBar.tsx';
import { ReportFormScreen, type ReportSubmissionPayload } from './components/ReportFormScreen.tsx';
import { ReportListScreen } from './components/ReportListScreen.tsx';
import { TopBar } from './components/TopBar.tsx';
import { VisitorTipsScreen } from './components/VisitorTipsScreen.tsx';
import { buildFallbackAssessment, normalizeAiAssessment } from './lib/aiSchema.ts';
import { TRANSLATIONS } from './lib/i18n.ts';
import { loadReportsFromStorage, saveReportToStorage } from './lib/reportUtils.ts';
import type { AiAssessment, Language, MangroveReport, ScreenId } from './types/report.ts';

const LANG_STORAGE_KEY = 'mangrove_watch_lang_v1';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
  return stored === 'ar' ? 'ar' : 'en';
}

export default function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [reports, setReports] = useState<MangroveReport[]>(() =>
    loadReportsFromStorage()
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [latestReport, setLatestReport] = useState<MangroveReport | null>(null);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language]);

  function handleNavigate(nextScreen: ScreenId) {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleToggleLanguage() {
    setLanguage((prev) => (prev === 'en' ? 'ar' : 'en'));
  }

  async function handleSubmitReport(payload: ReportSubmissionPayload) {
    setIsAnalyzing(true);
    setScreen('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const fallback = buildFallbackAssessment(
      payload.issueType,
      payload.note,
      language
    );

    let assessment: AiAssessment = fallback;
    let usedFallback = false;

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);

    try {
      const response = await fetch('/api/analyze-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          imageBase64: payload.imageBase64,
          mimeType: payload.mimeType,
          issueType: payload.issueType,
          note: payload.note,
          language,
        }),
      });

      if (!response.ok) {
        usedFallback = true;
      } else {
        const data = (await response.json()) as unknown;
        const normalized = normalizeAiAssessment(
          data,
          fallback.issue,
          fallback.severity
        );
        if (normalized) {
          assessment = normalized;
        } else {
          usedFallback = true;
        }
      }
    } catch {
      usedFallback = true;
    } finally {
      window.clearTimeout(timeoutId);
    }

    const savedReport: MangroveReport = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `mw-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      issueType: payload.issueType,
      photoDataUrl: payload.photoDataUrl,
      note: payload.note,
      location: payload.location,
      createdAt: new Date().toISOString(),
      assessment,
      usedFallback,
    };

    const updatedReports = saveReportToStorage(savedReport);
    setReports(updatedReports);
    setLatestReport(savedReport);
    setIsAnalyzing(false);
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f8f6] text-teal-950">
      <TopBar
        activeScreen={screen}
        language={language}
        t={t}
        onNavigate={handleNavigate}
        onToggleLanguage={handleToggleLanguage}
      />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-12">
        {screen === 'home' && (
          <HomeScreen
            language={language}
            t={t}
            reportCount={reports.length}
            onStartReport={() => handleNavigate('report')}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'report' && (
          <ReportFormScreen
            t={t}
            isSubmitting={isAnalyzing}
            onSubmitReport={handleSubmitReport}
          />
        )}

        {screen === 'result' && (
          <AiResultScreen
            t={t}
            isLoading={isAnalyzing}
            report={latestReport}
            onViewReports={() => handleNavigate('reports')}
            onReportAnother={() => handleNavigate('report')}
          />
        )}

        {screen === 'reports' && (
          <ReportListScreen
            language={language}
            t={t}
            reports={reports}
            onStartReport={() => handleNavigate('report')}
          />
        )}

        {screen === 'tips' && <VisitorTipsScreen t={t} />}
      </main>

      <footer className="hidden md:block border-t border-teal-950/10 bg-white/60 py-5">
        <div className="mx-auto max-w-5xl px-6 text-center text-xs text-teal-900/65">
          {t.footerNote}
        </div>
      </footer>

      <MobileTabBar
        activeScreen={screen}
        t={t}
        onNavigate={handleNavigate}
      />
    </div>
  );
}
