"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import { FieldLabel, StudioCard, selectClass } from "@/components/ui/StudioPrimitives";
import { GeminiKeyValidatorCard } from "@/components/views/GeminiKeyValidatorCard";

export function AppSettingsView() {
  const { t } = useTranslation();
  const { settings, updateSettings, showToast } = useStudioStore();

  return (
    <div className="space-y-6">
      <StudioCard
        title={t.appSettings.langTitle}
        subtitle={t.appSettings.langSub}
        rightSlot={<Globe className="h-4 w-4 text-blue-400" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel label={t.appSettings.uiLangLabel} />
            <select
              value={settings.uiLanguage || "id"}
              onChange={(e) => {
                const nextLang = e.target.value as "id" | "en";
                updateSettings({ uiLanguage: nextLang });
                showToast(
                  nextLang === "en"
                    ? "Application interface language switched to English."
                    : "Bahasa antarmuka diubah ke Bahasa Indonesia."
                );
              }}
              className={selectClass}
            >
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English</option>
            </select>
          </div>

          <div>
            <FieldLabel label={t.appSettings.promptLangLabel} />
            <div className="rounded-lg border border-zinc-800 bg-[#0b0e14] px-3 py-2 text-sm font-medium text-emerald-300">
              {t.appSettings.promptLangFixed}
            </div>
          </div>
        </div>
      </StudioCard>

      <GeminiKeyValidatorCard />
    </div>
  );
}
