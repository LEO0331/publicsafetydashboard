"use client";
import Link from "next/link";
import { ArrowLeft, KeyRound, ListRestart } from "lucide-react";
import { FormEvent, useState } from "react";
import LanguageToggle from "../../src/components/LanguageToggle";
import AdminWorkspace from "../../src/components/AdminWorkspace";
import {
  adminCopy,
  usePersistedLanguage,
} from "../../src/components/uiLanguage";
import { useAdminSession } from "../../src/components/adminSession";

export default function AdminPage() {
  const { language, chooseLanguage } = usePersistedLanguage();
  const [token, setToken] = useState("");
  const auth = useAdminSession();
  const t = adminCopy[language];

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await auth.login(token)) setToken("");
  }

  return (
    <main className="min-h-screen text-[var(--ink)]" data-testid="admin-page">
      <header className="border-b border-[var(--line)] bg-[var(--paper-strong)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-7 md:flex-row md:items-end md:justify-between md:px-8">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 border border-[var(--civic-green)] px-2 py-1 text-xs font-semibold text-[var(--civic-green)]">
              <ListRestart size={14} />
              {t.badge}
            </div>
            <h1 className="font-display text-3xl font-semibold md:text-4xl">
              {t.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">
              {t.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <LanguageToggle
              language={language}
              label={t.languageLabel}
              onChange={chooseLanguage}
              testIdPrefix="admin-language"
            />
            <Link
              href="/"
              className="focus-ring inline-flex items-center justify-center gap-2 border border-[var(--ink)] px-4 py-2 text-sm font-medium transition hover:bg-[var(--ink)] hover:text-white"
            >
              <ArrowLeft size={16} />
              {t.back}
            </Link>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        {auth.session ? (
          <section className="ledger-panel flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <span
              role="status"
              data-testid="admin-auth-status"
              className="inline-flex items-center gap-2 font-medium"
            >
              <KeyRound size={16} />
              {t.authenticated}
            </span>
            <button
              type="button"
              onClick={() => void auth.logout()}
              disabled={auth.busy}
              className="focus-ring border border-[var(--ink)] px-4 py-2 disabled:opacity-50"
              data-testid="admin-logout"
            >
              {t.logout}
            </button>
          </section>
        ) : (
          <form onSubmit={login} className="ledger-panel space-y-3 p-4 text-sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label
                htmlFor="admin-token"
                className="inline-flex shrink-0 items-center gap-2 font-medium md:w-40"
              >
                <KeyRound size={16} />
                {t.adminToken}
              </label>
              <input
                id="admin-token"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                disabled={auth.checking || auth.busy}
                className="focus-ring min-w-0 flex-1 border border-[var(--line)] bg-white p-2"
                type="password"
                autoComplete="off"
                maxLength={4096}
                required
                placeholder={t.tokenPlaceholder}
                data-testid="admin-token"
              />
              <button
                disabled={auth.checking || auth.busy || !token}
                className="focus-ring shrink-0 bg-[var(--ink)] px-4 py-2 text-white disabled:opacity-50"
                data-testid="admin-login"
              >
                {auth.busy ? t.authBusy : t.login}
              </button>
            </div>
            <p
              role="status"
              data-testid="admin-auth-status"
              className="text-[var(--muted)]"
            >
              {auth.checking
                ? t.authChecking
                : auth.error
                  ? t.authErrors[auth.error]
                  : t.authPrompt}
            </p>
          </form>
        )}
        {auth.session && (
          <AdminWorkspace
            language={language}
            request={auth.request}
            signal={auth.session.controller.signal}
          />
        )}
      </div>
    </main>
  );
}
