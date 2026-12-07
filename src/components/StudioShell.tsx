"use client";

import React from "react";
import {
  AlertCircle,
  Clapperboard,
  Cpu,
  Film,
  Image as ImageIcon,
  Infinity as InfinityIcon,
  LayoutDashboard,
  Library,
  Loader2,
  Menu,
  Settings,
  Wand2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { useTranslation } from "@/lib/i18n";
import { DashboardView } from "@/components/views/DashboardView";
import { CreatorView } from "@/components/views/CreatorView";
import { LoopEngineerView } from "@/components/views/LoopEngineerView";
import { OptimizerView } from "@/components/views/OptimizerView";
import { ReferenceAnalyzerView } from "@/components/views/ReferenceAnalyzerView";
import { LibraryView } from "@/components/views/LibraryView";
import { ModelSettingsView } from "@/components/views/ModelSettingsView";
import { AppSettingsView } from "@/components/views/AppSettingsView";
import type { NavSection } from "@/types/studio";

const NAV_ICONS: Array<{
  id: NavSection;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "dashboard", icon: LayoutDashboard },
  { id: "creator", icon: Clapperboard },
  { id: "loop-engineer", icon: InfinityIcon },
  { id: "optimizer", icon: Wand2 },
  { id: "reference-analyzer", icon: ImageIcon },
  { id: "library", icon: Library },
  { id: "model-settings", icon: Cpu },
  { id: "app-settings", icon: Settings },
];

export function StudioShell() {
  const { t, lang } = useTranslation();
  const {
    activeNav,
    setActiveNav,
    aiStatus,
    isInitializingEngine,
    syncSavedGeminiKeyToServer,
    savedGeminiApiKey,
    isProcessing,
    processingLabel,
    errorMessage,
    lastDiagnostic,
    lastFallbackInfo,
    clearError,
    toastMessage,
  } = useStudioStore();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [urlSynced, setUrlSynced] = React.useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get("tab") as NavSection | null;
    if (tabParam && NAV_ICONS.some((n) => n.id === tabParam)) {
      setActiveNav(tabParam);
    }
    setUrlSynced(true);
  }, [setActiveNav]);

  React.useEffect(() => {
    if (!urlSynced) return;
    const nextUrl = activeNav === "dashboard" ? "/" : `/?tab=${activeNav}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [activeNav, urlSynced]);

  React.useEffect(() => {
    syncSavedGeminiKeyToServer();
  }, [syncSavedGeminiKeyToServer, savedGeminiApiKey]);

  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const activeNavLabel = t.nav[activeNav] ?? t.nav.dashboard;

  const renderView = () => {
    switch (activeNav) {
      case "dashboard":
        return <DashboardView />;
      case "creator":
        return <CreatorView />;
      case "loop-engineer":
        return <LoopEngineerView />;
      case "optimizer":
        return <OptimizerView />;
      case "reference-analyzer":
        return <ReferenceAnalyzerView />;
      case "library":
        return <LibraryView />;
      case "model-settings":
        return <ModelSettingsView />;
      case "app-settings":
        return <AppSettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-zinc-800/80 bg-[#0d1016]/95 lg:flex">
        <div className="border-b border-zinc-800/80 px-5 py-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/40">
              <Film className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <h1 className="text-xs font-bold tracking-wider text-zinc-100 uppercase">
                Seamless Cinematic
              </h1>
              <p className="text-[11px] font-medium tracking-widest text-amber-400 uppercase">
                Loop Studio V1.0
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ICONS.map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium tracking-wide transition ${
                  active
                    ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                    : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100 border border-transparent"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{t.nav[item.id]}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800/80 p-4">
          <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-[#0a0c10] px-3 py-2.5 text-[11px]">
            {aiStatus?.connected ? (
              <Wifi className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <WifiOff className="h-4 w-4 shrink-0 text-amber-400" />
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-zinc-200">
                {isInitializingEngine
                  ? "AI ENGINE INITIALIZING"
                  : aiStatus?.connected && aiStatus?.validated
                    ? "AI ENGINE CONNECTED / VALIDATED"
                    : aiStatus?.engineState || t.shell.offline}
              </p>
              <p className="truncate text-zinc-500">
                {aiStatus?.connected && aiStatus?.validated
                  ? aiStatus.model || t.shell.modelDetected
                  : aiStatus?.engineError || t.shell.notValidated}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-800/80 bg-[#0d1016]/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <Film className="h-5 w-5 text-amber-400" />
          <span className="text-xs font-bold tracking-wider text-zinc-100 uppercase">
            Loop Studio V1.0
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          className="cursor-pointer rounded-lg border border-zinc-800 p-2 text-zinc-300"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 top-[57px] z-30 border-b border-zinc-800 bg-[#0d1016]/98 p-3 shadow-2xl backdrop-blur lg:hidden">
          <div className="grid gap-1 sm:grid-cols-2">
            {NAV_ICONS.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                    active
                      ? "bg-amber-500/15 text-amber-300"
                      : "text-zinc-400 hover:bg-zinc-800/60"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{t.nav[item.id]}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden">
        <div className="border-b border-zinc-800/80 bg-[#0e1219]/70 px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium tracking-widest text-zinc-500 uppercase">
                SEAMLESS CINEMATIC LOOP STUDIO V1.0
              </p>
              <h2 className="text-base font-semibold tracking-wide text-zinc-100">
                {activeNavLabel}
              </h2>
            </div>
            <div className="text-xs text-zinc-400">
              {t.shell.outputLangBadge}{" "}
              <span className="font-semibold text-zinc-200">{t.shell.outputLangValue}</span>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1440px] space-y-5 p-4 sm:p-6 lg:p-8">
          {isProcessing && (
            <div className="flex items-center gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
              <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
              <span>{processingLabel || "Memproses..."}</span>
            </div>
          )}

          {lastFallbackInfo?.usedFallback && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-4 py-2.5 text-xs text-cyan-200">
              <span>
                <strong className="uppercase">FALLBACK ACTIVE:</strong> Model{" "}
                <code className="font-mono">{lastFallbackInfo.originalModel}</code> dialihkan ke{" "}
                <code className="font-mono">{lastFallbackInfo.fallbackModel}</code> (
                {lastFallbackInfo.reason})
              </span>
            </div>
          )}

          {errorMessage && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <div className="space-y-1">
                  <p className="font-semibold">
                    {lastDiagnostic ? `[API ERROR · ${lastDiagnostic.category}] ` : ""}
                    {errorMessage}
                  </p>
                  {lastDiagnostic && (
                    <p className="text-[11px] text-rose-300/90">
                      {lastDiagnostic.modelId ? `Model: ${lastDiagnostic.modelId} · ` : ""}
                      Saran: {lastDiagnostic.recommendedAction}
                      {lastDiagnostic.fallbackStatus ? ` · ${lastDiagnostic.fallbackStatus}` : ""}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={clearError}
                className="cursor-pointer text-rose-300 hover:text-rose-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {renderView()}
        </div>
      </main>

      {toastMessage && (
        <div className="fixed right-5 bottom-5 z-50 rounded-xl border border-emerald-500/40 bg-[#10161e]/95 px-4 py-2.5 text-xs font-medium text-emerald-200 shadow-2xl">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
