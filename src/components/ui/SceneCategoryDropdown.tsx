"use client";

import React from "react";
import { Check, ChevronDown, Info } from "lucide-react";
import {
  SCENE_CATEGORIES,
  SCENE_CATEGORY_DESCRIPTIONS,
} from "@/data/knowledge-base";
import { useTranslation } from "@/lib/i18n";
import type { SceneCategory } from "@/types/studio";

export function SceneCategoryDropdown({
  value,
  onChange,
}: {
  value: SceneCategory;
  onChange: (category: SceneCategory) => void;
}) {
  const { lang } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [hoveredCategory, setHoveredCategory] = React.useState<SceneCategory | null>(null);
  const [tooltipTop, setTooltipTop] = React.useState<number>(0);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setHoveredCategory(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setHoveredCategory(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const hoveredDesc = hoveredCategory
    ? SCENE_CATEGORY_DESCRIPTIONS[hoveredCategory][lang]
    : null;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          setHoveredCategory(null);
        }}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-[#0b0e14] px-3 py-2 text-left text-sm text-zinc-100 transition hover:border-zinc-700 focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/30"
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="relative z-50">
          {/* Dropdown Menu */}
          <div
            role="listbox"
            onMouseLeave={() => setHoveredCategory(null)}
            className="absolute left-0 mt-1.5 w-full rounded-xl border border-zinc-700/90 bg-[#0e1219] p-1 shadow-2xl"
          >
            <div className="max-h-64 overflow-y-auto pr-0.5">
              {SCENE_CATEGORIES.map((cat) => {
                const selected = cat === value;
                const isHovered = cat === hoveredCategory;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={(e) => {
                      setHoveredCategory(cat);
                      setTooltipTop(e.currentTarget.offsetTop);
                    }}
                    onFocus={(e) => {
                      setHoveredCategory(cat);
                      setTooltipTop(e.currentTarget.offsetTop);
                    }}
                    onClick={() => {
                      onChange(cat);
                      setOpen(false);
                      setHoveredCategory(null);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      selected
                        ? "bg-amber-500/15 font-semibold text-amber-300"
                        : isHovered
                          ? "bg-zinc-800/80 text-zinc-100"
                          : "text-zinc-300 hover:bg-zinc-800/60"
                    }`}
                  >
                    <span className="truncate">{cat}</span>
                    {selected && <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />}
                  </button>
                );
              })}
            </div>

            {/* Mobile non-overlapping tooltip bar docked at bottom (no layout shift) */}
            {hoveredCategory && hoveredDesc && (
              <div className="mt-1 rounded-lg border border-amber-500/40 bg-[#151a24] p-2.5 text-xs md:hidden">
                <p className="font-semibold text-amber-300">{hoveredCategory}</p>
                <p className="mt-0.5 leading-relaxed text-zinc-200">{hoveredDesc}</p>
              </div>
            )}

            {/* Desktop side tooltip (never covers other dropdown options) */}
            {hoveredCategory && hoveredDesc && (
              <div
                role="tooltip"
                style={{ top: `${Math.min(Math.max(tooltipTop - 4, 4), 175)}px` }}
                className="pointer-events-none absolute left-[calc(100%+10px)] z-50 hidden w-72 rounded-xl border border-amber-500/40 bg-[#141923] p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.6)] md:block"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  <span>{hoveredCategory}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
                  {hoveredDesc}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
