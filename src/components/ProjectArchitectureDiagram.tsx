"use client";

import { useState } from "react";

interface BlueprintNode {
  readonly id: "state-controller" | "in-place-morph" | "avatar-canvas";
  readonly step: string;
  readonly label: string;
  readonly summary: string;
  readonly detail: string;
  readonly x: number;
}

const BLUEPRINT_NODES: readonly [BlueprintNode, BlueprintNode, BlueprintNode] =
  [
  {
    id: "state-controller",
    step: "01",
    label: "State Controller",
    summary: "Views & Shortcuts",
    detail:
      "Coordinates Overview, Services, and Q&A tabs, project inspection, inquiry pre-selection, Cmd/Ctrl+K palette, and Escape dismissal.",
    x: 20,
  },
  {
    id: "in-place-morph",
    step: "02",
    label: "In-Place Morph",
    summary: "Shared Layout Frame",
    detail:
      "Expands the selected project card directly into the case-study panel on GPU transforms instead of triggering heavy full-page route swaps.",
    x: 226,
  },
  {
    id: "avatar-canvas",
    step: "03",
    label: "Budgeted Canvas",
    summary: "Scoped 60fps Engine",
    detail:
      "Caps pixel ratio at 1.5 and total particles at 35 inside the portrait edge, pausing immediately on hidden tabs, open case studies, or reduced motion.",
    x: 432,
  },
] as const;

/**
 * Interactive SVG System Architecture Diagram rendered inside Project 01's Case Study.
 */
export function ProjectArchitectureDiagram() {
  const [activeNodeId, setActiveNodeId] =
    useState<BlueprintNode["id"]>("state-controller");

  const activeNode =
    BLUEPRINT_NODES.find((node) => node.id === activeNodeId) ??
    BLUEPRINT_NODES[0];

  return (
    <section
      aria-label="Interactive system architecture diagram"
      className="rounded-xl border border-white/12 bg-white/[0.025] p-4 sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-mono text-[14px] tracking-[0.14em] text-[#ff4d6d] uppercase">
          System Architecture
        </h3>
        <span className="font-mono text-[12px] tracking-[0.1em] text-neutral-300 uppercase">
          Hover or focus node
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 640 124"
          role="img"
          aria-label="Data flow from State Controller to In-Place Morph to Budgeted Canvas"
          className="h-auto w-full min-w-[460px]"
        >
          {/* Connector lines */}
          <line
            x1="208"
            y1="58"
            x2="226"
            y2="58"
            stroke="#ff0f39"
            strokeOpacity="0.65"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <polygon points="224,53 232,58 224,63" fill="#ff4d6d" />

          <line
            x1="414"
            y1="58"
            x2="432"
            y2="58"
            stroke="#ff0f39"
            strokeOpacity="0.65"
            strokeWidth="2"
            strokeDasharray="4 3"
          />
          <polygon points="430,53 438,58 430,63" fill="#ff4d6d" />

          {BLUEPRINT_NODES.map((node) => {
            const isActive = node.id === activeNode.id;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}: ${node.summary}`}
                aria-pressed={isActive}
                onMouseEnter={() => setActiveNodeId(node.id)}
                onFocus={() => setActiveNodeId(node.id)}
                onClick={() => setActiveNodeId(node.id)}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x={node.x}
                  y="14"
                  width="188"
                  height="88"
                  rx="12"
                  fill={isActive ? "rgba(255, 15, 57, 0.14)" : "rgba(10, 10, 12, 0.9)"}
                  stroke={isActive ? "#ff0f39" : "rgba(255, 255, 255, 0.2)"}
                  strokeWidth={isActive ? "1.75" : "1"}
                />
                <text
                  x={node.x + 14}
                  y="36"
                  fill={isActive ? "#ff4d6d" : "#d4d4d8"}
                  fontSize="11"
                  fontFamily="var(--font-mono), ui-monospace, SFMono-Regular, Menlo, monospace"
                  letterSpacing="1.4"
                >
                  NODE {node.step}
                </text>
                <text
                  x={node.x + 14}
                  y="58"
                  fill="#ffffff"
                  fontSize="13.5"
                  fontWeight="700"
                  fontFamily="var(--font-sans), ui-sans-serif, system-ui, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={node.x + 14}
                  y="80"
                  fill="#d4d4d8"
                  fontSize="11.5"
                  fontFamily="var(--font-sans), ui-sans-serif, system-ui, sans-serif"
                >
                  {node.summary}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-2 rounded-lg border border-white/10 bg-neutral-950/85 px-4 py-3">
        <p className="font-mono text-[13px] tracking-[0.12em] text-[#ff4d6d] uppercase">
          {activeNode.label}: Role
        </p>
        <p className="mt-1.5 font-sans text-[16px] leading-relaxed text-neutral-200">
          {activeNode.detail}
        </p>
      </div>
    </section>
  );
}
