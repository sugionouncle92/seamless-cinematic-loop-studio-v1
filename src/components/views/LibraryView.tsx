"use client";

import React from "react";
import { Copy, Edit3, FolderOpen, Search, Star, Trash2 } from "lucide-react";
import { SCENE_CATEGORIES } from "@/data/knowledge-base";
import { useTranslation } from "@/lib/i18n";
import { useStudioStore } from "@/store/useStudioStore";
import { CopyButton, StudioCard, inputClass, selectClass } from "@/components/ui/StudioPrimitives";
import type { PromptLibraryItem } from "@/types/studio";

export function LibraryView() {
  const { t } = useTranslation();
  const {
    library,
    toggleFavorite,
    deleteLibraryItem,
    duplicateLibraryItem,
    updateLibraryItem,
    loadLibraryItem,
    showToast,
  } = useStudioStore();

  const [query, setQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("ALL");
  const [onlyFavorites, setOnlyFavorites] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editTitle, setEditTitle] = React.useState("");

  const filtered = React.useMemo(() => {
    return library.filter((item) => {
      if (onlyFavorites && !item.isFavorite) return false;
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.output.finalGenerationPrompt.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [library, onlyFavorites, categoryFilter, query]);

  const copyComplete = async (item: PromptLibraryItem) => {
    const complete = [
      `TITLE: ${item.title}`,
      `CATEGORY: ${item.category}`,
      `MODEL: ${item.output.technicalSpecification.targetModel}`,
      `ASPECT RATIO: ${item.output.technicalSpecification.aspectRatio} | DURATION: ${item.output.temporalStructure.duration}`,
      `\nMAIN PROMPT:\n${item.output.finalGenerationPrompt}`,
      `\nNEGATIVE PROMPT:\n${item.output.negativePrompt}`,
    ].join("\n");
    await navigator.clipboard.writeText(complete);
    showToast("Prompt lengkap disalin ke clipboard.");
  };

  return (
    <div className="space-y-6">
      <StudioCard
        title={t.library.title}
        subtitle={t.library.sub}
      >
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              className={`${inputClass} pl-9`}
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={selectClass}
            >
              <option value="ALL">{t.library.allCategories}</option>
              {SCENE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                onlyFavorites
                  ? "border-amber-500/60 bg-amber-500/20 text-amber-200"
                  : "border-zinc-800 bg-[#0b0e14] text-zinc-400"
              }`}
            >
              <Star className="h-3.5 w-3.5" />
              {t.library.favorites}
            </button>
          </div>
        </div>
      </StudioCard>

      {filtered.length === 0 ? (
        <StudioCard>
          <p className="py-8 text-center text-xs text-zinc-500">
            {t.library.empty}
          </p>
        </StudioCard>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((item) => (
            <StudioCard
              key={item.id}
              title={editingId === item.id ? undefined : item.title}
              subtitle={`${item.category} · ${item.output.technicalSpecification.targetModel} · ${item.output.temporalStructure.duration}`}
              rightSlot={
                <button
                  type="button"
                  onClick={() => toggleFavorite(item.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800"
                  title="Tandai Favorit"
                >
                  <Star
                    className={`h-4 w-4 ${
                      item.isFavorite ? "fill-amber-400 text-amber-400" : "text-zinc-500"
                    }`}
                  />
                </button>
              }
            >
              {editingId === item.id && (
                <div className="mb-3 flex gap-2">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      updateLibraryItem(item.id, { title: editTitle.trim() || item.title });
                      setEditingId(null);
                    }}
                    className="cursor-pointer rounded-lg bg-amber-500 px-3 text-xs font-semibold text-zinc-950"
                  >
                    Simpan
                  </button>
                </div>
              )}

              <p className="line-clamp-4 rounded-lg border border-zinc-800 bg-[#0b0e14] p-3 font-mono text-xs text-zinc-200">
                {item.output.finalGenerationPrompt}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <CopyButton
                  text={item.output.finalGenerationPrompt}
                  label="Copy Main"
                  variant="primary"
                />
                <CopyButton text={item.output.negativePrompt} label="Copy Negative" />
                <button
                  type="button"
                  onClick={() => copyComplete(item)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-zinc-700"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Complete
                </button>
                <button
                  type="button"
                  onClick={() => loadLibraryItem(item.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1.5 text-xs text-cyan-200 hover:bg-cyan-500/25"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Muat
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(item.id);
                    setEditTitle(item.title);
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => duplicateLibraryItem(item.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800"
                >
                  Duplikat
                </button>
                <button
                  type="button"
                  onClick={() => deleteLibraryItem(item.id)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </StudioCard>
          ))}
        </div>
      )}
    </div>
  );
}
