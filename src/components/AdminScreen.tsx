import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { FlaskConical, KeyRound, Loader2, Shield, Trash2, UserPlus, Users } from 'lucide-react';
import type { Translations } from '../lib/i18n.ts';
import type { MangroveReport, PublicUser } from '../types/report.ts';

interface AdminScreenProps {
  t: Translations;
  token: string;
  reports: MangroveReport[];
  onLoadSamples: () => Promise<void>;
  onClearSamples: () => Promise<void>;
  onAuthExpired: () => void;
}

export function AdminScreen({
  t,
  token,
  reports,
  onLoadSamples,
  onClearSamples,
  onAuthExpired,
}: AdminScreenProps) {
  const [staffList, setStaffList] = useState<PublicUser[]>([]);
  const [isLoadingStaff, setIsLoadingStaff] = useState(true);
  const [staffError, setStaffError] = useState('');

  const [newUsername, setNewUsername] = useState('');
  const [newDisplayName, setNewDisplayName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createMessage, setCreateMessage] = useState('');
  const [createError, setCreateError] = useState('');

  const [resetTargetId, setResetTargetId] = useState<string | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [busyStaffId, setBusyStaffId] = useState<string | null>(null);
  const [rowMessage, setRowMessage] = useState('');

  const [isDemoBusy, setIsDemoBusy] = useState(false);
  const [demoNotice, setDemoNotice] = useState('');

  const sampleCount = reports.filter(
    (r) => r.isSample || r.id.startsWith('sample-')
  ).length;

  const fetchStaff = useCallback(async () => {
    setIsLoadingStaff(true);
    setStaffError('');
    try {
      const res = await fetch('/api/staff', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { staff?: PublicUser[]; error?: string };
      if (!res.ok || !Array.isArray(data.staff)) {
        setStaffError(data.error || 'Could not load staff list.');
        return;
      }
      setStaffList(data.staff);
    } catch {
      setStaffError('Could not load staff list.');
    } finally {
      setIsLoadingStaff(false);
    }
  }, [onAuthExpired, token]);

  useEffect(() => {
    void fetchStaff();
  }, [fetchStaff]);

  async function handleCreateStaff(e: FormEvent) {
    e.preventDefault();
    setCreateError('');
    setCreateMessage('');
    setIsCreating(true);
    try {
      const res = await fetch('/api/staff', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: newUsername.trim(),
          displayName: newDisplayName.trim(),
          password: newPassword,
        }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setCreateError(data.error || 'Could not create staff account.');
        return;
      }
      setStaffList((prev) => [...prev, data.user!]);
      setNewUsername('');
      setNewDisplayName('');
      setNewPassword('');
      setCreateMessage(t.admin.createdNotice);
    } catch {
      setCreateError('Could not create staff account.');
    } finally {
      setIsCreating(false);
    }
  }

  async function handleToggleActive(staffUser: PublicUser) {
    setBusyStaffId(staffUser.id);
    setRowMessage('');
    setStaffError('');
    try {
      const res = await fetch(`/api/staff/${staffUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ active: !staffUser.active }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setStaffError(data.error || 'Could not update staff account.');
        return;
      }
      setStaffList((prev) =>
        prev.map((u) => (u.id === staffUser.id ? data.user! : u))
      );
    } catch {
      setStaffError('Could not update staff account.');
    } finally {
      setBusyStaffId(null);
    }
  }

  async function handleSaveResetPassword(e: FormEvent, staffId: string) {
    e.preventDefault();
    setBusyStaffId(staffId);
    setRowMessage('');
    setStaffError('');
    try {
      const res = await fetch(`/api/staff/${staffId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: resetPasswordValue }),
      });
      if (res.status === 401) {
        onAuthExpired();
        return;
      }
      const data = (await res.json()) as { user?: PublicUser; error?: string };
      if (!res.ok || !data.user) {
        setStaffError(data.error || 'Could not reset password.');
        return;
      }
      setResetTargetId(null);
      setResetPasswordValue('');
      setRowMessage(t.admin.passwordUpdatedNotice);
    } catch {
      setStaffError('Could not reset password.');
    } finally {
      setBusyStaffId(null);
    }
  }

  async function handleLoadDemo() {
    setIsDemoBusy(true);
    setDemoNotice('');
    try {
      await onLoadSamples();
      setDemoNotice(t.admin.samplesLoadedNotice);
    } finally {
      setIsDemoBusy(false);
    }
  }

  async function handleClearDemo() {
    setIsDemoBusy(true);
    setDemoNotice('');
    try {
      await onClearSamples();
      setDemoNotice(t.admin.samplesClearedNotice);
    } finally {
      setIsDemoBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-teal-800">
          <Shield className="h-5 w-5 shrink-0" aria-hidden="true" />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-teal-950">
            {t.admin.title}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-teal-900/75">{t.admin.subtitle}</p>
      </div>

      {/* Demo Mode Section (Admin Only) */}
      <section className="rounded-3xl bg-white border border-teal-950/10 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-teal-950">{t.admin.demoTitle}</h2>
          <p className="text-sm text-teal-900/70">{t.admin.demoSubtitle}</p>
          <p className="text-xs font-semibold text-teal-800 tabular-nums">
            {t.admin.sampleCountLabel(sampleCount)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void handleLoadDemo()}
            disabled={isDemoBusy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-teal-900/20 bg-white px-4 py-2 text-sm font-semibold text-teal-900 hover:bg-teal-50 disabled:opacity-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <FlaskConical className="h-4 w-4 text-teal-700 shrink-0" aria-hidden="true" />
            <span>{t.admin.loadSamplesBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleClearDemo()}
            disabled={isDemoBusy || sampleCount === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-teal-900/15 bg-white px-4 py-2 text-sm font-semibold text-teal-900 hover:bg-rose-50 hover:text-rose-900 hover:border-rose-200 disabled:opacity-45 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.admin.clearSamplesBtn}</span>
          </button>
        </div>

        {demoNotice && (
          <p className="text-sm font-medium text-emerald-800">{demoNotice}</p>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Staff Account */}
        <section className="lg:col-span-5 rounded-3xl bg-white border border-teal-950/10 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-teal-950">
              {t.admin.createTitle}
            </h2>
          </div>

          <form onSubmit={handleCreateStaff} noValidate className="space-y-3.5">
            <div className="space-y-1">
              <label
                htmlFor="new-staff-username"
                className="block text-xs font-semibold text-teal-950"
              >
                {t.admin.usernameLabel}
              </label>
              <input
                id="new-staff-username"
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder={t.admin.usernamePlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-teal-950/15 bg-white px-3.5 py-2 text-sm text-teal-950 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-staff-display"
                className="block text-xs font-semibold text-teal-950"
              >
                {t.admin.displayNameLabel}
              </label>
              <input
                id="new-staff-display"
                type="text"
                value={newDisplayName}
                onChange={(e) => setNewDisplayName(e.target.value)}
                placeholder={t.admin.displayNamePlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-teal-950/15 bg-white px-3.5 py-2 text-sm text-teal-950 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="new-staff-password"
                className="block text-xs font-semibold text-teal-950"
              >
                {t.admin.tempPasswordLabel}
              </label>
              <input
                id="new-staff-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t.admin.tempPasswordPlaceholder}
                className="w-full min-h-[44px] rounded-xl border border-teal-950/15 bg-white px-3.5 py-2 text-sm text-teal-950 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
              />
            </div>

            {createError && (
              <p role="alert" className="text-xs font-medium text-rose-800">
                {createError}
              </p>
            )}
            {createMessage && (
              <p className="text-xs font-medium text-emerald-800">{createMessage}</p>
            )}

            <button
              type="submit"
              disabled={isCreating}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
            >
              {isCreating && (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              )}
              <span>
                {isCreating ? t.admin.creatingButton : t.admin.createButton}
              </span>
            </button>
          </form>
        </section>

        {/* Staff Accounts List */}
        <section className="lg:col-span-7 rounded-3xl bg-white border border-teal-950/10 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-teal-700 shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-teal-950">
              {t.admin.staffListTitle}
            </h2>
          </div>

          {staffError && (
            <p role="alert" className="text-sm font-medium text-rose-800">
              {staffError}
            </p>
          )}
          {rowMessage && (
            <p className="text-sm font-medium text-emerald-800">{rowMessage}</p>
          )}

          {isLoadingStaff ? (
            <div className="flex items-center gap-2 text-sm text-teal-900/70">
              <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              <span>{t.admin.loadingStaff}</span>
            </div>
          ) : (
            <ul className="divide-y divide-teal-950/10" data-testid="admin-staff-list">
              {staffList.map((member) => {
                const isResetting = resetTargetId === member.id;
                const isBusy = busyStaffId === member.id;

                return (
                  <li key={member.id} className="py-3.5 first:pt-1 last:pb-1 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-teal-950">
                            {member.displayName}
                          </span>
                          <span className="inline-flex items-center rounded-md border border-teal-950/15 bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-900">
                            {t.staffLogin.signedInRole[member.role]}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                              member.active
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                : 'border-rose-200 bg-rose-50 text-rose-900'
                            }`}
                          >
                            {member.active
                              ? t.admin.statusActive
                              : t.admin.statusDisabled}
                          </span>
                        </div>
                        <p className="text-xs text-teal-900/65">@{member.username}</p>
                      </div>

                      {member.role !== 'admin' && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleActive(member)}
                            className="inline-flex min-h-[38px] items-center rounded-lg border border-teal-900/20 bg-white px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                          >
                            {member.active ? t.admin.disableBtn : t.admin.enableBtn}
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setResetTargetId(isResetting ? null : member.id);
                              setResetPasswordValue('');
                            }}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-teal-900/20 bg-white px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
                          >
                            <KeyRound className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{t.admin.resetPasswordBtn}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {isResetting && (
                      <form
                        onSubmit={(e) => void handleSaveResetPassword(e, member.id)}
                        className="flex flex-wrap items-end gap-2 rounded-2xl bg-teal-50/50 border border-teal-950/10 p-3"
                      >
                        <div className="flex-1 min-w-[180px] space-y-1">
                          <label
                            htmlFor={`reset-pw-${member.id}`}
                            className="block text-xs font-semibold text-teal-950"
                          >
                            {t.admin.newPasswordLabel} ({member.displayName})
                          </label>
                          <input
                            id={`reset-pw-${member.id}`}
                            type="password"
                            value={resetPasswordValue}
                            onChange={(e) => setResetPasswordValue(e.target.value)}
                            placeholder={t.admin.tempPasswordPlaceholder}
                            className="w-full min-h-[38px] rounded-lg border border-teal-950/15 bg-white px-3 py-1.5 text-sm text-teal-950 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/20"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isBusy}
                          className="min-h-[38px] rounded-lg bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                        >
                          {t.admin.savePasswordBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setResetTargetId(null);
                            setResetPasswordValue('');
                          }}
                          className="min-h-[38px] rounded-lg border border-teal-950/15 bg-white px-3 py-1.5 text-xs font-semibold text-teal-900 hover:bg-teal-50"
                        >
                          {t.admin.cancelBtn}
                        </button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
