"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface PaletteCommand {
  readonly id: string;
  readonly label: string;
  readonly category: string;
  readonly shortcut?: string;
  readonly onSelect: () => void;
}

export interface CommandPaletteProps {
  readonly isOpen: boolean;
  readonly commands: readonly PaletteCommand[];
  readonly forceReducedMotion?: boolean;
  readonly onClose: () => void;
}

function CommandPaletteDialog({
  commands,
  shouldReduceMotion,
  onClose,
}: {
  readonly commands: readonly PaletteCommand[];
  readonly shouldReduceMotion: boolean;
  readonly onClose: () => void;
}) {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredCommands = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(normalized) ||
        cmd.category.toLowerCase().includes(normalized),
    );
  }, [commands, query]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const activeIdx =
    filteredCommands.length > 0
      ? Math.min(selectedIndex, filteredCommands.length - 1)
      : 0;

  const runCommand = (cmd: PaletteCommand | undefined) => {
    if (!cmd) return;
    onClose();
    cmd.onSelect();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-16 sm:pt-24">
      <motion.div
        key="cmdk-backdrop"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.16 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/78"
      />

      <motion.section
        key="cmdk-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -10, scale: 0.98 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -6, scale: 0.98 }
        }
        transition={{ duration: shouldReduceMotion ? 0.01 : 0.18 }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#ff0f39]/55 bg-neutral-950/98 shadow-[0_24px_70px_rgba(0,0,0,0.94),0_0_32px_rgba(255,15,57,0.18)]"
      >
        <h2 id={titleId} className="sr-only">
          Stage command palette
        </h2>

        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <span
            aria-hidden="true"
            className="font-mono text-xs tracking-[0.16em] text-[#ff4d6d] uppercase"
          >
            CMD {"//"}
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setSelectedIndex((prev) =>
                  filteredCommands.length > 0
                    ? (prev + 1) % filteredCommands.length
                    : 0,
                );
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setSelectedIndex((prev) =>
                  filteredCommands.length > 0
                    ? (prev - 1 + filteredCommands.length) %
                      filteredCommands.length
                    : 0,
                );
              } else if (event.key === "Enter") {
                event.preventDefault();
                runCommand(filteredCommands[activeIdx]);
              }
            }}
            placeholder="Jump to Project 01, Services, Q&A, Inquiry..."
            aria-label="Filter stage commands"
            className="w-full bg-transparent font-sans text-sm text-white placeholder:text-neutral-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded border border-white/15 px-2 py-0.5 font-mono text-[10px] text-neutral-400 uppercase hover:text-white"
          >
            ESC
          </button>
        </div>

        <ul
          role="listbox"
          aria-label="Available commands"
          className="case-study-scroll max-h-72 overflow-y-auto p-2"
        >
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <li key={cmd.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => runCommand(cmd)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition ${
                      isSelected
                        ? "bg-[#ff0f39]/20 text-white"
                        : "text-neutral-200 hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="shrink-0 font-mono text-[10px] tracking-[0.14em] text-[#ff4d6d] uppercase">
                        {cmd.category}
                      </span>
                      <span className="truncate font-sans text-sm font-medium">
                        {cmd.label}
                      </span>
                    </div>
                    {cmd.shortcut && (
                      <span className="shrink-0 rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-neutral-300">
                        {cmd.shortcut}
                      </span>
                    )}
                  </button>
                </li>
              );
            })
          ) : (
            <li className="px-3.5 py-6 text-center font-sans text-sm text-neutral-400">
              No matching commands.
            </li>
          )}
        </ul>
      </motion.section>
    </div>
  );
}

/**
 * B3 Keyboard Command Palette (Cmd/Ctrl + K) for instant stage navigation & client actions.
 */
export function CommandPalette({
  isOpen,
  commands,
  forceReducedMotion = false,
  onClose,
}: CommandPaletteProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const shouldReduceMotion = prefersReducedMotion || forceReducedMotion;

  return (
    <AnimatePresence>
      {isOpen && (
        <CommandPaletteDialog
          key="cmdk-open"
          commands={commands}
          shouldReduceMotion={shouldReduceMotion}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}
