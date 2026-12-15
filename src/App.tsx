import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutLimitsScreen } from './components/AboutLimitsScreen.tsx';
import { AdminScreen } from './components/AdminScreen.tsx';
import { AiResultScreen } from './components/AiResultScreen.tsx';
import { HomeScreen } from './components/HomeScreen.tsx';
import { MobileTabBar } from './components/MobileTabBar.tsx';
import { PriorityListScreen } from './components/PriorityListScreen.tsx';
import { ReportFormScreen, type ReportSubmissionPayload } from './components/ReportFormScreen.tsx';
import { ReportListScreen } from './components/ReportListScreen.tsx';
import { StaffLoginScreen } from './components/StaffLoginScreen.tsx';
import { TopBar } from './components/TopBar.tsx';
import { VisitorTipsScreen } from './components/VisitorTipsScreen.tsx';
import { ZoneDetailScreen } from './components/ZoneDetailScreen.tsx';
import { buildFallbackAssessment, normalizeAiAssessment } from './lib/aiSchema.ts';
import { TRANSLATIONS } from './lib/i18n.ts';
import {
  AL_DHAFRA_ZONES,
  buildZoneRanking,
  findNearestZone,
  getZoneLinkedReports,
} from './lib/zoneRisk.ts';
import type {
  AiAssessment,
  Language,
  MangroveReport,
  PublicUser,
  ScreenId,
  VerificationStatus,
} from './types/report.ts';

const LANG_STORAGE_KEY = 'mangrove_watch_lang_v1';
const AUTH_TOKEN_STORAGE_KEY = 'mangrove_pulse_auth_token_v1';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
  return stored === 'ar' ? 'ar' : 'en';
}

function getInitialToken(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [screen, setScreen] = useState<ScreenId>('home');
  const [reports, setReports] = useState<MangroveReport[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState<boolean>(true);
  const [reportsLoadError, setReportsLoadError] = useState<boolean>(false);

  const [authToken, setAuthToken] = useState<string>(getInitialToken);
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(null);
  const [loginEnabled, setLoginEnabled] = useState<boolean>(true);

  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    AL_DHAFRA_ZONES[0]?.id ?? 'mirfa-lagoon'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [latestReport, setLatestReport] = useState<MangroveReport | null>(null);
  const [saveError, setSaveError] = useState<'rate_limit' | 'too_large' | 'generic' | null>(
    null
  );

  const t = TRANSLATIONS[language];

  const zoneRanking = useMemo(
    () => buildZoneRanking(AL_DHAFRA_ZONES, reports),
    [reports]
  );

  const selectedZoneEntry = useMemo(
    () =>
      zoneRanking.find((entry) => entry.zone.id === selectedZoneId) ??
      zoneRanking[0],
    [zoneRanking, selectedZoneId]
  );

  const selectedZoneReports = useMemo(
    () =>
      selectedZoneEntry
        ? getZoneLinkedReports(selectedZoneEntry.zone.id, reports)
        : [],
    [selectedZoneEntry, reports]
  );

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem(LANG_STORAGE_KEY, language);
  }, [language]);

  const fetchReports = useCallback(async () => {
    setIsLoadingReports(true);
    setReportsLoadError(false);
    try {
      const res = await fetch('/api/reports');
      if (!res.ok) {
        setReportsLoadError(true);
        return;
      }
      const data = (await res.json()) as { reports?: MangroveReport[] };
      if (Array.isArray(data.reports)) {
        setReports(data.reports);
      }
    } catch {
      setReportsLoadError(true);
    } finally {
      setIsLoadingReports(false);
    }
  }, []);

  const clearSession = useCallback(() => {
    setAuthToken('');
    setCurrentUser(null);
    try {
      window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    void fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    let active = true;
    const token = authToken;
    fetch('/api/auth/me', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => res.json())
      .then((data: { loginEnabled?: boolean; user?: PublicUser | null }) => {
        if (!active) return;
        setLoginEnabled(data.loginEnabled !== false);
        if (data.user) {
          setCurrentUser(data.user);
        } else {
          setCurrentUser(null);
          if (token) {
            clearSession();
          }
        }
      })
      .catch(() => {
        // Keep defaults on transient error
      });

    return () => {
      active = false;
    };
  }, [authToken, clearSession]);

  function handleNavigate(nextScreen: ScreenId) {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectZone(zoneId: string) {
    setSelectedZoneId(zoneId);
    handleNavigate('zone-detail');
  }

  function handleToggleLanguage() {
    setLanguage((prev) => (prev === 'en' ? 'ar' : 'en'));
  }

  function handleLoginSuccess(token: string, user: PublicUser) {
    setAuthToken(token);
    setCurrentUser(user);
    try {
      window.sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    } catch {
      // Token stays in memory if sessionStorage unavailable
    }
    handleNavigate(user.role === 'admin' ? 'admin' : 'reports');
  }

  function handleLogout() {
    clearSession();
    if (screen === 'admin') {
      handleNavigate('home');
    }
  }

  function handleAuthExpired() {
    clearSession();
    handleNavigate('staff-login');
  }

  function mergeUpdatedReport(updated: MangroveReport) {
    setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setLatestReport((prev) => (prev && prev.id === updated.id ? updated : prev));
  }

  async function handleToggleRespond(reportId: string) {
    const res = await fetch(`/api/reports/${reportId}/respond`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      handleAuthExpired();
      return;
    }
    if (!res.ok) {
      throw new Error('Respond failed');
    }
    const data = (await res.json()) as { report: MangroveReport };
    mergeUpdatedReport(data.report);
  }

  async function handleUpdateVerification(
    reportId: string,
    status: VerificationStatus
  ) {
    const res = await fetch(`/api/reports/${reportId}/verification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.status === 401) {
      handleAuthExpired();
      return;
    }
    if (!res.ok) {
      throw new Error('Verification update failed');
    }
    const data = (await res.json()) as { report: MangroveReport };
    mergeUpdatedReport(data.report);
  }

  async function handleClearReport(
    reportId: string,
    note: string
  ): Promise<boolean> {
    try {
      const res = await fetch(`/api/reports/${reportId}/clear`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ note }),
      });
      if (res.status === 401) {
        handleAuthExpired();
        return false;
      }
      if (!res.ok) {
        return false;
      }
      const data = (await res.json()) as { report: MangroveReport };
      mergeUpdatedReport(data.report);
      return true;
    } catch {
      return false;
    }
  }

  async function handleReopenReport(reportId: string) {
    const res = await fetch(`/api/reports/${reportId}/reopen`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      handleAuthExpired();
      return;
    }
    if (!res.ok) {
      throw new Error('Reopen failed');
    }
    const data = (await res.json()) as { report: MangroveReport };
    mergeUpdatedReport(data.report);
  }

  async function handleLoadSamples() {
    const res = await fetch('/api/demo/load', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ language }),
    });
    if (res.status === 401) {
      handleAuthExpired();
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { reports?: MangroveReport[] };
      if (Array.isArray(data.reports)) {
        setReports(data.reports);
      }
    }
  }

  async function handleClearSamples() {
    const res = await fetch('/api/demo/clear', {
      method: 'POST',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      handleAuthExpired();
      return;
    }
    if (res.ok) {
      const data = (await res.json()) as { reports?: MangroveReport[] };
      if (Array.isArray(data.reports)) {
        setReports(data.reports);
        setLatestReport((prev) =>
          prev && (prev.isSample || prev.id.startsWith('sample-')) ? null : prev
        );
      }
    }
  }

  async function handleSubmitReport(payload: ReportSubmissionPayload) {
    setIsAnalyzing(true);
    setSaveError(null);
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

    const nearest = findNearestZone(payload.location);
    const localPreviewReport: MangroveReport = {
      id: `pending-${Date.now()}`,
      issueType: payload.issueType,
      photoDataUrl: payload.photoDataUrl,
      note: payload.note,
      location: payload.location,
      zoneId: nearest.zone?.id ?? null,
      verificationStatus: 'unverified',
      status: 'open',
      responders: [],
      createdAt: new Date().toISOString(),
      assessment,
      usedFallback,
    };

    try {
      const saveRes = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueType: payload.issueType,
          photoDataUrl: payload.photoDataUrl,
          note: payload.note,
          location: payload.location,
          assessment,
          usedFallback,
        }),
      });

      if (saveRes.status === 429) {
        setSaveError('rate_limit');
        setLatestReport(localPreviewReport);
      } else if (saveRes.status === 413) {
        setSaveError('too_large');
        setLatestReport(localPreviewReport);
      } else if (!saveRes.ok) {
        setSaveError('generic');
        setLatestReport(localPreviewReport);
      } else {
        const savedData = (await saveRes.json()) as { report: MangroveReport };
        setReports((prev) => [savedData.report, ...prev]);
        setLatestReport(savedData.report);
      }
    } catch {
      setSaveError('generic');
      setLatestReport(localPreviewReport);
    }

    setIsAnalyzing(false);
  }

  return (
    <div className="min-h-dvh flex flex-col bg-[#f4f8f6] text-teal-950">
      <TopBar
        activeScreen={screen}
        language={language}
        t={t}
        currentUser={currentUser}
        onNavigate={handleNavigate}
        onToggleLanguage={handleToggleLanguage}
        onLogout={handleLogout}
      />

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-12">
        {screen === 'home' && (
          <HomeScreen
            language={language}
            t={t}
            reportCount={reports.length}
            zoneCount={AL_DHAFRA_ZONES.length}
            onStartReport={() => handleNavigate('report')}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'priority' && (
          <PriorityListScreen
            language={language}
            t={t}
            ranking={zoneRanking}
            onSelectZone={handleSelectZone}
          />
        )}

        {screen === 'zone-detail' && selectedZoneEntry && (
          <ZoneDetailScreen
            language={language}
            t={t}
            zone={selectedZoneEntry.zone}
            risk={selectedZoneEntry.risk}
            linkedReports={selectedZoneReports}
            onBack={() => handleNavigate('priority')}
            onStartReport={() => handleNavigate('report')}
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
            language={language}
            t={t}
            isLoading={isAnalyzing}
            report={latestReport}
            saveError={saveError}
            onViewReports={() => handleNavigate('reports')}
            onViewZone={handleSelectZone}
            onReportAnother={() => handleNavigate('report')}
          />
        )}

        {screen === 'reports' && (
          <ReportListScreen
            language={language}
            t={t}
            reports={reports}
            isLoading={isLoadingReports}
            loadError={reportsLoadError}
            currentUser={currentUser}
            onStartReport={() => handleNavigate('report')}
            onToggleRespond={handleToggleRespond}
            onUpdateVerification={handleUpdateVerification}
            onClearReport={handleClearReport}
            onReopenReport={handleReopenReport}
          />
        )}

        {screen === 'tips' && <VisitorTipsScreen t={t} />}

        {screen === 'about' && <AboutLimitsScreen t={t} />}

        {screen === 'staff-login' && (
          <StaffLoginScreen
            t={t}
            loginEnabled={loginEnabled}
            currentUser={currentUser}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            onNavigate={handleNavigate}
          />
        )}

        {screen === 'admin' && currentUser?.role === 'admin' && (
          <AdminScreen
            t={t}
            token={authToken}
            reports={reports}
            onLoadSamples={handleLoadSamples}
            onClearSamples={handleClearSamples}
            onAuthExpired={handleAuthExpired}
          />
        )}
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
