"use client";

import React from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Info } from "lucide-react";

export interface TooltipDropdownOption<T extends string = string> {
  value: T;
  label: string;
  description: string;
}

interface MenuPosition {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxListHeight: number;
  resolvedTooltipSide: "left" | "right";
}

export function TooltipDropdown<T extends string>({
  value,
  options,
  onChange,
  tooltipSide = "right",
  ariaLabel,
  disabled = false,
  disabledReason,
}: {
  value: T;
  options: Array<TooltipDropdownOption<T>>;
  onChange: (value: T) => void;
  tooltipSide?: "right" | "left";
  ariaLabel?: string;
  disabled?: boolean;
  disabledReason?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [hoveredVal, setHoveredVal] = React.useState<T | null>(null);
  const [tooltipTop, setTooltipTop] = React.useState<number>(0);
  const [menuPos, setMenuPos] = React.useState<MenuPosition | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const updatePosition = React.useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;
    const gap = 6;

    const width = Math.min(Math.max(rect.width, 210), vw - margin * 2);
    const left = Math.min(Math.max(margin, rect.left), vw - width - margin);

    const spaceBelow = vh - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - gap;
    const openUpward = spaceBelow < 200 && spaceAbove > spaceBelow;
    const availableVertical = openUpward ? spaceAbove : spaceBelow;
    const maxListHeight = Math.max(110, Math.min(256, availableVertical - 12));

    const tooltipWidth = 288 + 12;
    let resolvedTooltipSide: "left" | "right" = tooltipSide;
    if (tooltipSide === "right" && left + width + tooltipWidth > vw - margin) {
      resolvedTooltipSide = left - tooltipWidth >= margin ? "left" : "right";
    } else if (tooltipSide === "left" && left - tooltipWidth < margin) {
      resolvedTooltipSide = left + width + tooltipWidth <= vw - margin ? "right" : "left";
    }

    setMenuPos({
      left,
      width,
      top: openUpward ? undefined : rect.bottom + gap,
      bottom: openUpward ? vh - rect.top + gap : undefined,
      maxListHeight,
      resolvedTooltipSide,
    });
  }, [tooltipSide]);

  React.useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleScrollOrResize = () => {
      updatePosition();
    };
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("scroll", handleScrollOrResize, true);
    return () => {
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("scroll", handleScrollOrResize, true);
    };
  }, [open, updatePosition]);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const clickedTrigger = triggerRef.current?.contains(target);
      const clickedMenu = menuRef.current?.contains(target);
      if (!clickedTrigger && !clickedMenu) {
        setOpen(false);
        setHoveredVal(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setHoveredVal(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const selectedOption = options.find((o) => o.value === value);
  const hoveredOption = hoveredVal ? options.find((o) => o.value === hoveredVal) : null;

  const menuContent =
    open && menuPos ? (
      <div
        ref={menuRef}
        role="listbox"
        onMouseLeave={() => setHoveredVal(null)}
        style={{
          position: "fixed",
          left: `${menuPos.left}px`,
          width: `${menuPos.width}px`,
          top: menuPos.top !== undefined ? `${menuPos.top}px` : undefined,
          bottom: menuPos.bottom !== undefined ? `${menuPos.bottom}px` : undefined,
          zIndex: 9999,
        }}
        className="rounded-xl border border-zinc-700/90 bg-[#0e1219] p-1 shadow-[0_18px_45px_rgba(0,0,0,0.75)]"
      >
        <div
          style={{ maxHeight: `${menuPos.maxListHeight}px` }}
          className="overflow-y-auto pr-0.5"
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            const isHovered = opt.value === hoveredVal;
            return (
              <div
                key={opt.value}
                onMouseEnter={(e) => {
                  setHoveredVal(opt.value);
                  setTooltipTop(e.currentTarget.offsetTop);
                }}
                className={`flex items-center justify-between gap-1 rounded-lg transition ${
                  selected
                    ? "bg-amber-500/15 font-semibold text-amber-300"
                    : isHovered
                      ? "bg-zinc-800/80 text-zinc-100"
                      : "text-zinc-300 hover:bg-zinc-800/60"
                }`}
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onFocus={(e) => {
                    setHoveredVal(opt.value);
                    setTooltipTop(e.currentTarget.parentElement?.offsetTop ?? 0);
                  }}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                    setHoveredVal(null);
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left text-xs"
                >
                  <span className="truncate">{opt.label}</span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />}
                </button>

                {/* Touch-friendly info tap trigger for mobile */}
                <button
                  type="button"
                  aria-label={`Info ${opt.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setHoveredVal((prev) => (prev === opt.value ? null : opt.value));
                  }}
                  className="mr-1 cursor-pointer rounded p-1 text-zinc-500 hover:text-amber-300 md:hidden"
                >
                  <Info className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Mobile non-overlapping tooltip bar docked at bottom */}
        {hoveredOption && (
          <div className="mt-1 rounded-lg border border-amber-500/40 bg-[#151a24] p-2.5 text-xs md:hidden">
            <p className="font-semibold text-amber-300">{hoveredOption.label}</p>
            <p className="mt-0.5 leading-relaxed text-zinc-200">
              {hoveredOption.description}
            </p>
          </div>
        )}

        {/* Desktop side tooltip (never covers other dropdown options) */}
        {hoveredOption && (
          <div
            role="tooltip"
            style={{
              top: `${Math.min(Math.max(tooltipTop - 4, 4), Math.max(4, menuPos.maxListHeight - 80))}px`,
            }}
            className={`pointer-events-none absolute z-[10000] hidden w-72 rounded-xl border border-amber-500/40 bg-[#141923] p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.7)] md:block ${
              menuPos.resolvedTooltipSide === "left"
                ? "right-[calc(100%+10px)]"
                : "left-[calc(100%+10px)]"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span>{hoveredOption.label}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-200">
              {hoveredOption.description}
            </p>
          </div>
        )}
      </div>
    ) : null;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        title={disabled ? disabledReason : undefined}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={disabled ? false : open}
        onClick={() => {
          if (disabled) return;
          setOpen((o) => !o);
          setHoveredVal(null);
        }}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-800 bg-[#0b0e14] px-3 py-2 text-left text-sm text-zinc-100 transition focus:border-amber-500/60 focus:outline-none focus:ring-1 focus:ring-amber-500/30 ${
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:border-zinc-700"
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {typeof document !== "undefined" && menuContent
        ? createPortal(menuContent, document.body)
        : null}
    </div>
  );
}
