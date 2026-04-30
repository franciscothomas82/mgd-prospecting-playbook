import React, { useState, useEffect, useCallback, useMemo } from 'react';
import ReactFlow, {
  Background,
  Controls,
  Handle,
  Position,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

/* ------------------------------------------------------------------ */
/*  Massive Growth Digital — Outreach & Appointment-Setting Playbook   */
/*  Single-file drop-in for Vite + React.                              */
/*  Deps: react, react-dom, reactflow                                  */
/* ------------------------------------------------------------------ */

const C = {
  bg: '#0B0B0C',
  evergreen: '#0F2D26',
  evergreen2: '#132E2A',
  gold: '#D4AF37',
  goldSoft: '#F3E2B3',
  text: '#EDECE8',
};

const TABS = [
  { id: 'flow', n: '01', label: 'Flow Chart' },
  { id: 'role', n: '02', label: 'Role Overview' },
  { id: 'pipeline', n: '03', label: 'Pipeline' },
  { id: 'scripts', n: '04', label: 'Scripts' },
  { id: 'scorecard', n: '05', label: 'Scorecard' },
  { id: 'workflow', n: '06', label: 'Daily Workflow' },
  { id: 'system', n: '07', label: 'How It Works' },
  { id: 'stop', n: '08', label: 'Stop Doing This' },
];

const SAMPLE_CLINICS = [
  {
    name: 'Example Spine & Rehab',
    location: 'Jacksonville, FL',
    focus: 'General chiropractic',
    status: 'Campaign Started',
    statusKey: 'campaign',
    nextAction: 'Call attempt',
  },
  {
    name: 'Coastal Decompression Center',
    location: 'Tampa, FL',
    focus: 'Spinal decompression and neuropathy',
    status: 'Follow-Up Needed',
    statusKey: 'followup',
    nextAction: 'Answer question and invite to growth call',
  },
  {
    name: 'Legacy Wellness Chiropractic',
    location: 'Orlando, FL',
    focus: 'Personal injury and Spanish-speaking patient growth',
    status: 'Growth Call Booked',
    statusKey: 'booked',
    nextAction: 'Dr. B handles growth call',
  },
];

/* ----------------- Embedded styles (drop-in friendly) -------------- */

const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@300;400;500;600&display=swap');

  .mgd-root, .mgd-root * {
    box-sizing: border-box;
  }
  .mgd-root {
    font-family: 'Geist', system-ui, sans-serif;
    background: ${C.bg};
    color: ${C.text};
    min-height: 100vh;
    font-weight: 400;
    line-height: 1.55;
    -webkit-font-smoothing: antialiased;
  }
  .mgd-serif { font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; }
  .mgd-italic { font-style: italic; }
  .mgd-mono { font-feature-settings: "tnum"; font-variant-numeric: tabular-nums; }

  .mgd-shell {
    max-width: 1240px;
    margin: 0 auto;
    padding: 56px 40px 96px;
  }
  @media (max-width: 720px) {
    .mgd-shell { padding: 32px 20px 72px; }
  }

  /* Header */
  .mgd-header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    border-bottom: 1px solid rgba(243, 226, 179, 0.12);
    padding-bottom: 28px;
    margin-bottom: 40px;
    gap: 32px;
    flex-wrap: wrap;
  }
  .mgd-brand-mark {
    font-size: 11px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: ${C.goldSoft};
    opacity: 0.75;
    margin-bottom: 14px;
  }
  .mgd-brand-mark::before {
    content: "";
    display: inline-block;
    width: 28px;
    height: 1px;
    background: ${C.gold};
    margin-right: 10px;
    vertical-align: middle;
  }
  .mgd-h1 {
    font-family: 'Instrument Serif', serif;
    font-size: clamp(38px, 5.4vw, 64px);
    line-height: 1.02;
    letter-spacing: -0.01em;
    margin: 0;
    color: ${C.text};
  }
  .mgd-h1 em {
    font-style: italic;
    color: ${C.goldSoft};
  }
  .mgd-header-aside {
    text-align: right;
    font-size: 12px;
    color: rgba(237, 236, 232, 0.55);
    line-height: 1.5;
    max-width: 280px;
  }
  .mgd-header-aside strong {
    color: ${C.goldSoft};
    font-weight: 500;
  }

  /* Tabs */
  .mgd-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0;
    border-bottom: 1px solid rgba(243, 226, 179, 0.10);
    margin-bottom: 56px;
    overflow-x: auto;
    scrollbar-width: none;
  }
  .mgd-tabs::-webkit-scrollbar { display: none; }
  .mgd-tab {
    background: none;
    border: none;
    color: rgba(237, 236, 232, 0.55);
    padding: 18px 22px 16px;
    font-family: 'Geist', sans-serif;
    font-size: 13px;
    font-weight: 400;
    letter-spacing: 0.02em;
    cursor: pointer;
    position: relative;
    white-space: nowrap;
    transition: color 0.2s ease;
    display: inline-flex;
    align-items: baseline;
    gap: 10px;
  }
  .mgd-tab:hover { color: ${C.goldSoft}; }
  .mgd-tab[data-active="true"] { color: ${C.text}; }
  .mgd-tab[data-active="true"]::after {
    content: "";
    position: absolute;
    left: 22px; right: 22px; bottom: -1px;
    height: 1px;
    background: ${C.gold};
  }
  .mgd-tab-num {
    font-family: 'Instrument Serif', serif;
    font-style: italic;
    font-size: 11px;
    color: ${C.gold};
    opacity: 0.85;
  }

  /* Section header */
  .mgd-section-head {
    display: flex;
    align-items: baseline;
    gap: 18px;
    margin-bottom: 28px;
  }
  .mgd-section-num {
    font-family: 'Instrument Serif', serif;
    font-style: italic;
    font-size: 22px;
    color: ${C.gold};
    line-height: 1;
  }
  .mgd-section-title {
    font-family: 'Instrument Serif', serif;
    font-size: clamp(28px, 3.6vw, 40px);
    margin: 0;
    line-height: 1.05;
    letter-spacing: -0.005em;
  }
  .mgd-section-sub {
    font-size: 14px;
    color: rgba(237, 236, 232, 0.62);
    max-width: 720px;
    margin: 0 0 36px 0;
    line-height: 1.6;
  }

  /* Cards */
  .mgd-card {
    background: ${C.evergreen};
    border: 1px solid rgba(243, 226, 179, 0.08);
    border-radius: 4px;
    padding: 24px 26px;
    transition: border-color 0.2s ease;
  }
  .mgd-card:hover { border-color: rgba(212, 175, 55, 0.25); }
  .mgd-card-2 {
    background: ${C.evergreen2};
    border: 1px solid rgba(243, 226, 179, 0.06);
    border-radius: 4px;
    padding: 24px 26px;
  }
  .mgd-card-title {
    font-family: 'Instrument Serif', serif;
    font-size: 22px;
    line-height: 1.15;
    margin: 0 0 6px 0;
  }
  .mgd-eyebrow {
    font-size: 10px;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: ${C.gold};
    margin-bottom: 12px;
    display: inline-block;
  }

  .mgd-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  .mgd-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
  }
  .mgd-grid-4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }
  @media (max-width: 880px) {
    .mgd-grid-3, .mgd-grid-4 { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 560px) {
    .mgd-grid-2, .mgd-grid-3, .mgd-grid-4 { grid-template-columns: 1fr; }
  }

  /* Lists */
  .mgd-list { list-style: none; padding: 0; margin: 0; }
  .mgd-list li {
    padding: 12px 0;
    border-bottom: 1px solid rgba(243, 226, 179, 0.06);
    display: flex;
    gap: 14px;
    align-items: flex-start;
    font-size: 14px;
    line-height: 1.55;
  }
  .mgd-list li:last-child { border-bottom: none; }
  .mgd-list-dot {
    flex-shrink: 0;
    width: 5px;
    height: 5px;
    background: ${C.gold};
    border-radius: 50%;
    margin-top: 9px;
  }

  /* Pipeline stage chip */
  .mgd-stage {
    background: ${C.evergreen};
    border: 1px solid rgba(243, 226, 179, 0.08);
    border-radius: 4px;
    padding: 22px 22px 24px;
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .mgd-stage-num {
    font-family: 'Instrument Serif', serif;
    font-style: italic;
    font-size: 14px;
    color: ${C.gold};
  }
  .mgd-stage-name {
    font-family: 'Instrument Serif', serif;
    font-size: 22px;
    line-height: 1.1;
    margin: 0;
  }
  .mgd-stage-desc {
    font-size: 13px;
    color: rgba(237, 236, 232, 0.65);
    line-height: 1.55;
  }

  /* Clinic card */
  .mgd-clinic {
    background: ${C.evergreen};
    border: 1px solid rgba(243, 226, 179, 0.08);
    border-left: 2px solid ${C.gold};
    border-radius: 4px;
    padding: 20px 22px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .mgd-clinic-name {
    font-family: 'Instrument Serif', serif;
    font-size: 20px;
    line-height: 1.15;
  }
  .mgd-clinic-meta {
    font-size: 12px;
    color: rgba(237, 236, 232, 0.55);
    letter-spacing: 0.02em;
  }
  .mgd-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    padding: 4px 10px;
    border: 1px solid rgba(212, 175, 55, 0.4);
    color: ${C.goldSoft};
    border-radius: 2px;
    width: fit-content;
  }
  .mgd-badge[data-tone="win"] {
    background: ${C.gold};
    color: ${C.bg};
    border-color: ${C.gold};
    font-weight: 500;
  }
  .mgd-clinic-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 12px;
    margin-top: 4px;
    flex-wrap: wrap;
  }
  .mgd-next-action {
    font-size: 11px;
    color: rgba(237, 236, 232, 0.5);
  }
  .mgd-next-action strong {
    color: ${C.goldSoft};
    font-weight: 500;
    display: block;
    margin-top: 2px;
    font-size: 13px;
  }

  /* Scorecard stat */
  .mgd-stat {
    background: ${C.evergreen};
    border: 1px solid rgba(243, 226, 179, 0.08);
    border-radius: 4px;
    padding: 26px 24px 28px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .mgd-stat-num {
    font-family: 'Instrument Serif', serif;
    font-size: 56px;
    line-height: 1;
    color: ${C.text};
    letter-spacing: -0.02em;
  }
  .mgd-stat-num em { color: ${C.gold}; font-style: italic; }
  .mgd-stat-label {
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: rgba(237, 236, 232, 0.55);
    margin-top: 8px;
  }
  .mgd-stat-tag {
    font-size: 11px;
    color: ${C.gold};
    margin-top: 4px;
    font-style: italic;
    font-family: 'Instrument Serif', serif;
  }

  /* Callout */
  .mgd-callout {
    border: 1px solid rgba(212, 175, 55, 0.3);
    background: linear-gradient(180deg, rgba(15, 45, 38, 0.8), rgba(19, 46, 42, 0.5));
    border-radius: 4px;
    padding: 28px 30px;
    margin-top: 32px;
  }
  .mgd-callout-title {
    font-family: 'Instrument Serif', serif;
    font-size: 24px;
    line-height: 1.1;
    margin: 0 0 16px 0;
  }
  .mgd-rule-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px 28px;
  }
  @media (max-width: 720px) {
    .mgd-rule-grid { grid-template-columns: 1fr; }
  }
  .mgd-rule {
    display: flex;
    gap: 12px;
    padding: 8px 0;
    align-items: flex-start;
    font-size: 13.5px;
    line-height: 1.5;
  }
  .mgd-rule-icon {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
    border: 1px solid ${C.gold};
    border-radius: 50%;
    color: ${C.gold};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    margin-top: 1px;
  }
  .mgd-rule-icon[data-x="true"] {
    border-color: rgba(243, 226, 179, 0.45);
    color: rgba(243, 226, 179, 0.7);
  }

  /* Workflow priority list */
  .mgd-priority {
    display: flex;
    gap: 22px;
    align-items: flex-start;
    padding: 24px 0;
    border-bottom: 1px solid rgba(243, 226, 179, 0.08);
  }
  .mgd-priority:last-child { border-bottom: none; }
  .mgd-priority-num {
    font-family: 'Instrument Serif', serif;
    font-style: italic;
    font-size: 44px;
    color: ${C.gold};
    line-height: 0.9;
    min-width: 56px;
  }
  .mgd-priority-title {
    font-family: 'Instrument Serif', serif;
    font-size: 22px;
    line-height: 1.2;
    margin: 0 0 6px 0;
  }
  .mgd-priority-body {
    font-size: 14px;
    color: rgba(237, 236, 232, 0.7);
    line-height: 1.55;
  }

  /* Script card */
  .mgd-script {
    background: ${C.evergreen};
    border: 1px solid rgba(243, 226, 179, 0.08);
    border-radius: 4px;
    padding: 28px 30px;
  }
  .mgd-script-quote {
    font-family: 'Instrument Serif', serif;
    font-size: 19px;
    line-height: 1.45;
    color: ${C.goldSoft};
    margin: 14px 0 0 0;
    padding-left: 18px;
    border-left: 1px solid rgba(212, 175, 55, 0.4);
    font-style: italic;
  }
  .mgd-script-meta {
    font-size: 13px;
    color: rgba(237, 236, 232, 0.65);
    margin: 0 0 4px 0;
  }

  /* React Flow overrides */
  .mgd-flow-wrap {
    background: ${C.bg};
    border: 1px solid rgba(243, 226, 179, 0.08);
    border-radius: 4px;
    height: 720px;
    width: 100%;
    overflow: hidden;
  }
  .react-flow__attribution {
    background: transparent !important;
    color: rgba(237, 236, 232, 0.25) !important;
    font-size: 9px !important;
  }
  .react-flow__attribution a { color: rgba(237, 236, 232, 0.4) !important; }
  .react-flow__controls {
    background: ${C.evergreen2} !important;
    border: 1px solid rgba(243, 226, 179, 0.1) !important;
    border-radius: 2px !important;
    overflow: hidden;
  }
  .react-flow__controls-button {
    background: ${C.evergreen2} !important;
    border-bottom: 1px solid rgba(243, 226, 179, 0.08) !important;
    color: ${C.goldSoft} !important;
    fill: ${C.goldSoft} !important;
  }
  .react-flow__controls-button:hover {
    background: ${C.evergreen} !important;
    fill: ${C.gold} !important;
  }
  .react-flow__edge-text {
    fill: ${C.goldSoft} !important;
    font-family: 'Geist', sans-serif !important;
    font-size: 11px !important;
  }
  .react-flow__edge-textbg {
    fill: ${C.bg} !important;
  }
  .mgd-flow-legend {
    margin-top: 14px;
    font-size: 12px;
    color: rgba(237, 236, 232, 0.5);
    display: flex;
    gap: 22px;
    flex-wrap: wrap;
  }
  .mgd-flow-legend span { display: inline-flex; align-items: center; gap: 8px; }
  .mgd-legend-swatch {
    width: 10px; height: 10px; border-radius: 1px;
    display: inline-block;
  }

  /* Definition / what-is panel */
  .mgd-def {
    background: ${C.evergreen2};
    border-left: 2px solid ${C.gold};
    padding: 18px 22px;
    border-radius: 0 4px 4px 0;
    margin-bottom: 32px;
    font-size: 13.5px;
    line-height: 1.6;
    color: rgba(237, 236, 232, 0.78);
  }
  .mgd-def strong {
    color: ${C.goldSoft};
    font-weight: 500;
  }

  /* Triple column responsibilities */
  .mgd-resp-col {
    background: ${C.evergreen};
    border: 1px solid rgba(243, 226, 179, 0.08);
    border-radius: 4px;
    padding: 28px 28px 32px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .mgd-resp-col[data-emphasis="true"] {
    border-color: rgba(212, 175, 55, 0.35);
    background: linear-gradient(180deg, ${C.evergreen}, ${C.evergreen2});
  }
  .mgd-resp-head {
    font-family: 'Instrument Serif', serif;
    font-size: 28px;
    line-height: 1.1;
    margin: 0 0 4px 0;
  }
  .mgd-resp-head em { color: ${C.gold}; font-style: italic; }
  .mgd-resp-sub {
    font-size: 11px;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: rgba(212, 175, 55, 0.7);
    margin-bottom: 18px;
  }

  .mgd-divider {
    height: 1px;
    background: rgba(243, 226, 179, 0.08);
    margin: 48px 0;
  }
`;

/* ----------------------- Custom Flow Nodes ------------------------- */

const HiddenHandle = (props) => (
  <Handle {...props} style={{ background: 'transparent', border: 'none', width: 1, height: 1 }} />
);

const StartNode = ({ data }) => (
  <div style={{
    background: 'transparent',
    color: C.goldSoft,
    padding: '12px 22px',
    border: `1px dashed ${C.gold}`,
    borderRadius: 2,
    fontSize: 11,
    fontFamily: 'Geist, sans-serif',
    minWidth: 240,
    textAlign: 'center',
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
  }}>
    {data.label}
    <HiddenHandle type="source" position={Position.Bottom} />
  </div>
);

const StepNode = ({ data }) => (
  <div style={{
    background: C.evergreen,
    color: C.text,
    padding: '14px 20px',
    border: `1px solid rgba(243, 226, 179, 0.10)`,
    borderRadius: 4,
    fontSize: 13,
    fontFamily: 'Geist, sans-serif',
    width: 280,
    textAlign: 'center',
    lineHeight: 1.4,
  }}>
    <HiddenHandle type="target" position={Position.Top} />
    {data.label}
    <HiddenHandle type="source" position={Position.Bottom} />
  </div>
);

const AutoNode = ({ data }) => (
  <div style={{
    background: C.evergreen2,
    color: C.text,
    padding: '14px 20px',
    border: `1px solid rgba(243, 226, 179, 0.06)`,
    borderRadius: 4,
    fontSize: 13,
    fontFamily: 'Geist, sans-serif',
    width: 280,
    textAlign: 'center',
    lineHeight: 1.4,
    position: 'relative',
  }}>
    <HiddenHandle type="target" position={Position.Top} />
    <div style={{
      position: 'absolute',
      top: -9, left: 14,
      fontFamily: 'Instrument Serif, serif',
      fontStyle: 'italic',
      fontSize: 10,
      color: C.gold,
      background: C.bg,
      padding: '0 6px',
      letterSpacing: '0.04em',
    }}>automation</div>
    {data.label}
    <HiddenHandle type="source" position={Position.Bottom} />
  </div>
);

const HumanNode = ({ data }) => (
  <div style={{
    background: C.evergreen,
    color: C.text,
    padding: '14px 20px',
    border: `1px solid ${C.gold}`,
    borderRadius: 4,
    fontSize: 13,
    fontFamily: 'Geist, sans-serif',
    width: 280,
    textAlign: 'center',
    lineHeight: 1.4,
    position: 'relative',
    boxShadow: '0 0 0 4px rgba(212, 175, 55, 0.08)',
  }}>
    <HiddenHandle type="target" position={Position.Top} />
    <div style={{
      position: 'absolute',
      top: -9, left: 14,
      fontFamily: 'Instrument Serif, serif',
      fontStyle: 'italic',
      fontSize: 10,
      color: C.gold,
      background: C.bg,
      padding: '0 6px',
      letterSpacing: '0.04em',
    }}>you</div>
    {data.label}
    <HiddenHandle type="source" position={Position.Bottom} />
  </div>
);

const DecisionNode = ({ data }) => (
  <div style={{
    background: C.bg,
    color: C.gold,
    padding: '16px 26px',
    border: `1.5px solid ${C.gold}`,
    borderRadius: 2,
    fontSize: 11,
    fontFamily: 'Geist, sans-serif',
    minWidth: 220,
    textAlign: 'center',
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    fontWeight: 500,
  }}>
    <HiddenHandle type="target" position={Position.Top} />
    {data.label}
    <HiddenHandle type="source" position={Position.Bottom} id="a" />
    <HiddenHandle type="source" position={Position.Bottom} id="b" />
    <HiddenHandle type="source" position={Position.Bottom} id="c" />
    <HiddenHandle type="source" position={Position.Bottom} id="d" />
  </div>
);

const OutcomeNode = ({ data }) => {
  const win = data.tone === 'win';
  return (
    <div style={{
      background: win ? C.gold : C.evergreen,
      color: win ? C.bg : C.text,
      padding: '14px 18px',
      border: win ? `1px solid ${C.gold}` : `1px solid rgba(243, 226, 179, 0.12)`,
      borderRadius: 4,
      fontSize: 13,
      fontWeight: win ? 600 : 400,
      fontFamily: 'Geist, sans-serif',
      width: 220,
      textAlign: 'center',
      lineHeight: 1.35,
    }}>
      <HiddenHandle type="target" position={Position.Top} />
      <div>{data.label}</div>
      <div style={{
        fontSize: 10,
        marginTop: 6,
        opacity: win ? 0.75 : 0.6,
        fontFamily: 'Instrument Serif, serif',
        fontStyle: 'italic',
        fontWeight: 400,
        lineHeight: 1.3,
      }}>
        {data.sub}
      </div>
    </div>
  );
};

const NODE_TYPES = {
  start: StartNode,
  step: StepNode,
  auto: AutoNode,
  human: HumanNode,
  decision: DecisionNode,
  outcome: OutcomeNode,
};

/* ------------------------- Section: Flow --------------------------- */

const initialNodes = [
  { id: '1', type: 'start',    position: { x: 280, y: 0 },    data: { label: 'New chiropractor prospect generated' } },
  { id: '2', type: 'step',     position: { x: 260, y: 80 },   data: { label: 'Added into Real Vibe' } },
  { id: '3', type: 'human',    position: { x: 260, y: 165 },  data: { label: 'You review the clinic' } },
  { id: '4', type: 'human',    position: { x: 260, y: 255 },  data: { label: 'You check name, location, specialty, contact info & report' } },
  { id: '5', type: 'human',    position: { x: 260, y: 360 },  data: { label: 'You choose the right campaign' } },
  { id: '6', type: 'step',     position: { x: 260, y: 460 },  data: { label: 'Campaign starts' } },
  { id: '7', type: 'auto',     position: { x: 260, y: 550 },  data: { label: 'Automated emails & voicemail drops begin' } },
  { id: '8', type: 'auto',     position: { x: 260, y: 655 },  data: { label: 'Call task appears for the next business day' } },
  { id: '9', type: 'human',    position: { x: 260, y: 760 },  data: { label: 'You make a call attempt with context' } },
  { id: '10', type: 'decision', position: { x: 295, y: 870 },  data: { label: 'Decision point' } },
  { id: '11', type: 'outcome',  position: { x: -50,  y: 1010 }, data: { label: 'Follow-Up Needed', sub: 'Reply, callback, question, or "send me info"', tone: 'normal' } },
  { id: '12', type: 'outcome',  position: { x: 200,  y: 1010 }, data: { label: 'Growth Call Booked', sub: 'On Dr. B\u2019s calendar', tone: 'win' } },
  { id: '13', type: 'outcome',  position: { x: 450,  y: 1010 }, data: { label: 'Not Interested', sub: 'Clear no — set DND if needed', tone: 'normal' } },
  { id: '14', type: 'outcome',  position: { x: 700,  y: 1010 }, data: { label: 'No Response', sub: 'No signal in 14 days → long-term nurture', tone: 'normal' } },
];

const E = (id, source, target, opts = {}) => ({
  id,
  source,
  target,
  type: 'smoothstep',
  style: { stroke: 'rgba(243, 226, 179, 0.35)', strokeWidth: 1.25 },
  markerEnd: { type: MarkerType.ArrowClosed, color: 'rgba(243, 226, 179, 0.5)', width: 14, height: 14 },
  ...opts,
});

const initialEdges = [
  E('e1-2', '1', '2'),
  E('e2-3', '2', '3'),
  E('e3-4', '3', '4'),
  E('e4-5', '4', '5'),
  E('e5-6', '5', '6'),
  E('e6-7', '6', '7'),
  E('e7-8', '7', '8'),
  E('e8-9', '8', '9'),
  E('e9-10', '9', '10'),
  E('e10-11', '10', '11', { sourceHandle: 'a', label: 'Interest / reply', labelStyle: { fill: C.goldSoft, fontFamily: 'Geist', fontSize: 11 }, labelBgStyle: { fill: C.bg } }),
  E('e10-12', '10', '12', { sourceHandle: 'b', label: 'Booked', style: { stroke: C.gold, strokeWidth: 1.75 }, markerEnd: { type: MarkerType.ArrowClosed, color: C.gold, width: 14, height: 14 } }),
  E('e10-13', '10', '13', { sourceHandle: 'c', label: 'Clear no' }),
  E('e10-14', '10', '14', { sourceHandle: 'd', label: '14 days, no signal' }),
];

function FlowSection() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const onNodesChange = useCallback((changes) => setNodes((nds) => applyNodeChanges(changes, nds)), []);
  const onEdgesChange = useCallback((changes) => setEdges((eds) => applyEdgeChanges(changes, eds)), []);

  return (
    <div>
      <SectionHead num="01" title={<>The <em>flow</em>, end to end</>} />
      <p className="mgd-section-sub">
        From new prospect to booked growth call. Drag, scroll, or pinch to zoom. Gold-bordered steps are yours. Italic-tagged steps are automation.
      </p>
      <div className="mgd-flow-wrap">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.3}
          maxZoom={1.6}
          proOptions={{ hideAttribution: false }}
        >
          <Background color="rgba(243, 226, 179, 0.06)" gap={28} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
      <div className="mgd-flow-legend">
        <span><span className="mgd-legend-swatch" style={{ background: C.evergreen, border: `1px solid ${C.gold}` }} />You (human)</span>
        <span><span className="mgd-legend-swatch" style={{ background: C.evergreen2 }} />Automation</span>
        <span><span className="mgd-legend-swatch" style={{ background: C.evergreen }} />System step</span>
        <span><span className="mgd-legend-swatch" style={{ background: C.gold }} />Win</span>
      </div>
    </div>
  );
}

/* ----------------------- Section: Role ---------------------------- */

function RoleSection() {
  const youItems = [
    'You help keep the prospect bucket full.',
    'You review chiropractor clinics.',
    'You select the correct outreach campaign.',
    'You make call attempts with context.',
    'You handle replies and follow-up needs.',
    'You move clinics through the pipeline.',
    'You book growth calls for Dr. B.',
    'You flag issues when something looks wrong.',
  ];
  const realVibeItems = [
    'Contact storage',
    'Campaigns',
    'Email automation',
    'Voicemail drops',
    'Task creation',
    'Notes',
    'Pipeline stages',
    'Growth call reminders',
    'Dr. B notifications',
    'Pipeline movement after booking',
  ];
  const drBItems = [
    'Growth call',
    'Sales conversation',
    'Close',
    'Reschedules and cancellations after booking',
  ];

  return (
    <div>
      <SectionHead num="02" title={<>What <em>you</em> own — and what you don’t</>} />
      <div className="mgd-def">
        <strong>Real Vibe</strong> is the command center where contacts, campaigns, calls, notes, tasks, and pipeline stages live. You drive it. It does not drive itself.
      </div>
      <div className="mgd-grid-3">
        <div className="mgd-resp-col" data-emphasis="true">
          <div className="mgd-resp-sub">Your Lane</div>
          <h3 className="mgd-resp-head">You <em>own</em></h3>
          <ul className="mgd-list">
            {youItems.map((it) => (
              <li key={it}><span className="mgd-list-dot" />{it}</li>
            ))}
          </ul>
        </div>
        <div className="mgd-resp-col">
          <div className="mgd-resp-sub">The System</div>
          <h3 className="mgd-resp-head">Real Vibe handles</h3>
          <ul className="mgd-list">
            {realVibeItems.map((it) => (
              <li key={it}><span className="mgd-list-dot" />{it}</li>
            ))}
          </ul>
        </div>
        <div className="mgd-resp-col">
          <div className="mgd-resp-sub">The Closer</div>
          <h3 className="mgd-resp-head">Dr. B handles</h3>
          <ul className="mgd-list">
            {drBItems.map((it) => (
              <li key={it}><span className="mgd-list-dot" />{it}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Section: Pipeline ------------------------ */

const STAGES = [
  { n: '01', name: 'New Prospect', desc: 'Fresh clinic added into Real Vibe.' },
  { n: '02', name: 'Lead Review', desc: 'You review the clinic, contact info, specialty, location, and report details.' },
  {
    n: '03',
    name: 'Campaign Started',
    desc: 'You place the clinic into the right outreach campaign. Automated emails and voicemail drops begin.',
    extra: ['General Chiropractor Outreach (start here)', 'Spinal Decompression', 'Neuropathy', 'Shockwave', 'Knee Pain', 'Personal Injury', 'Spanish-Speaking Patient Marketing'],
  },
  { n: '04', name: 'Call Attempted', desc: 'You call the clinic using the script and report context.' },
  { n: '05', name: 'Follow-Up Needed', desc: 'They replied, called back, asked a question, said “send me info,” showed interest, or need a manual response.' },
  { n: '06', name: 'Growth Call Booked', desc: 'They booked a call with Dr. B.', emphasize: true },
  { n: '07', name: 'No Response', desc: '14 calendar days completed with no reply, no callback, no booking, no meaningful signal. Move to long-term nurture.' },
  { n: '08', name: 'Not Interested', desc: 'They said no, asked not to be contacted, or clearly do not fit. Set DND when needed.' },
];

const STATUS_TO_STAGE = {
  campaign: 'Campaign Started',
  followup: 'Follow-Up Needed',
  booked: 'Growth Call Booked',
};

function PipelineSection() {
  return (
    <div>
      <SectionHead num="03" title={<>The <em>pipeline</em></>} />
      <p className="mgd-section-sub">
        Eight stages. A clinic lives in exactly one. The job is to keep them moving.
      </p>

      <div className="mgd-grid-3">
        {STAGES.map((s) => (
          <div key={s.n} className="mgd-stage" style={s.emphasize ? {
            borderColor: 'rgba(212, 175, 55, 0.5)',
            background: 'linear-gradient(180deg, rgba(15, 45, 38, 1), rgba(19, 46, 42, 0.6))',
          } : {}}>
            <span className="mgd-stage-num">{s.n}</span>
            <h4 className="mgd-stage-name">{s.name}</h4>
            <p className="mgd-stage-desc">{s.desc}</p>
            {s.extra && (
              <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0 0', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {s.extra.map((e) => (
                  <li key={e} style={{ fontSize: 11.5, color: 'rgba(243, 226, 179, 0.7)', letterSpacing: '0.02em' }}>
                    — {e}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="mgd-callout">
        <h4 className="mgd-callout-title">Meaningful signal rules</h4>
        <p style={{ fontSize: 13.5, color: 'rgba(237, 236, 232, 0.7)', margin: '0 0 18px 0', lineHeight: 1.6 }}>
          A clinic only moves out of automation when a person makes a real signal. Use this rule to decide.
        </p>
        <div className="mgd-rule-grid">
          <div>
            <div className="mgd-eyebrow" style={{ color: C.gold }}>Meaningful signals</div>
            {[
              'They reply to an email.',
              'They call back.',
              'They book the growth call.',
              'They say something that needs a human response — “Send me info.” “What does this cost?” “How does this work?” “Who is Dr. Busquets?” “Call me next week.”',
            ].map((r, i) => (
              <div key={i} className="mgd-rule">
                <span className="mgd-rule-icon">✓</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
          <div>
            <div className="mgd-eyebrow" style={{ color: 'rgba(243, 226, 179, 0.55)' }}>Not meaningful by itself</div>
            {[
              'Link click',
              'Email open',
              'Booking page visit',
              'Facebook engagement',
              'LinkedIn engagement',
            ].map((r, i) => (
              <div key={i} className="mgd-rule">
                <span className="mgd-rule-icon" data-x="true">×</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{
          marginTop: 24,
          paddingTop: 18,
          borderTop: '1px solid rgba(243, 226, 179, 0.1)',
          fontFamily: 'Instrument Serif, serif',
          fontStyle: 'italic',
          fontSize: 18,
          color: C.goldSoft,
          lineHeight: 1.4,
        }}>
          Simple rule: if they speak, reply, call back, or book, they stay active.
          If they only click, open, or view, they keep receiving automation.
        </div>
      </div>

      <div className="mgd-divider" />

      <div className="mgd-eyebrow">Live clinics — sample</div>
      <h3 className="mgd-section-title" style={{ fontSize: 28, marginBottom: 22 }}>Currently in the pipeline</h3>
      <div className="mgd-grid-3">
        {SAMPLE_CLINICS.map((c) => (
          <div key={c.name} className="mgd-clinic">
            <div className="mgd-badge" data-tone={c.statusKey === 'booked' ? 'win' : 'normal'}>
              {STATUS_TO_STAGE[c.statusKey]}
            </div>
            <h4 className="mgd-clinic-name">{c.name}</h4>
            <div className="mgd-clinic-meta">{c.location} · {c.focus}</div>
            <div className="mgd-clinic-row">
              <div className="mgd-next-action">
                Next action
                <strong>{c.nextAction}</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------- Section: Scripts ------------------------- */

function ScriptsSection() {
  return (
    <div>
      <SectionHead num="04" title={<>How you <em>sound</em> on the phone</>} />
      <p className="mgd-section-sub">
        Peer-to-peer. Helpful. Not pushy. Not flashy. Not guru. Clinic owner to clinic owner. This is an invitation call, not a sales call.
      </p>

      <div className="mgd-grid-2">
        <div className="mgd-script">
          <div className="mgd-eyebrow">Call script — example</div>
          <p className="mgd-script-meta">Goal: book the growth call with Dr. B. Use the clinic’s report as context. Create curiosity. Invite.</p>
          <p className="mgd-script-quote">
            “Hi, this is [Name] with Massive Growth Digital. We were looking at your clinic’s online presence and noticed a few areas that might affect how many of the right patients find you. Dr. Busquets is an active chiropractor, so this is more of a peer-to-peer growth conversation than a sales pitch. Would it make sense to book a short growth call with him?”
          </p>
        </div>

        <div className="mgd-script">
          <div className="mgd-eyebrow">Email — example</div>
          <p className="mgd-script-meta">Short. Mention growth. Mention Dr. Busquets is an active chiropractor. Invite a growth call.</p>
          <p className="mgd-script-quote">
            “Quick note from one clinic team to another — we put together a few growth observations on [Clinic Name]. Dr. Busquets, an active chiropractor, would be glad to walk through them on a short growth call. Want me to grab a time?”
          </p>
        </div>

        <div className="mgd-script">
          <div className="mgd-eyebrow">Voicemail drop — example</div>
          <p className="mgd-script-meta">For the General Chiropractor Outreach campaign. Broad. Short.</p>
          <p className="mgd-script-quote">
            “Hi, this is [Name] from Massive Growth Digital. We help chiropractic clinics grow in areas like spinal decompression, neuropathy, shockwave, knee pain, PI, or Spanish-speaking patients. I’d love to share a few observations with you and Dr. Busquets — give me a call back when you have a minute.”
          </p>
        </div>

        <div className="mgd-script">
          <div className="mgd-eyebrow">Follow-up reply — “send me info”</div>
          <p className="mgd-script-meta">Don’t send a long explanation. Invite them to book with Dr. B.</p>
          <p className="mgd-script-quote">
            “Happy to — but honestly the fastest way to get the right info for your clinic is a 15-minute growth call with Dr. Busquets. He’s an active chiropractor and will tailor it to your situation. Here’s his calendar: [link]. If a call doesn’t fit, just reply with what you’d like to know and I’ll send a short version.”
          </p>
        </div>
      </div>
    </div>
  );
}

/* ----------------------- Section: Scorecard ----------------------- */

function ScorecardSection() {
  const stats = [
    { num: 47, label: 'New prospects added', tag: 'Activity', detail: 'Bucket stays full.' },
    { num: 44, label: 'Campaigns started', tag: 'System', detail: 'Should closely match prospects added.' },
    { num: 31, label: 'Calls attempted', tag: 'Effort', detail: 'Strong percentage of campaigns started.' },
    { num: 6,  label: 'Growth calls booked', tag: 'Outcome', detail: 'The main win for this role.', emphasize: true },
  ];
  const dont = [
    'Conversations started',
    'No-shows',
    'Closed deals',
  ];

  return (
    <div>
      <SectionHead num="05" title={<>The <em>scorecard</em></>} />
      <p className="mgd-section-sub">
        Four numbers. Sample data shown — your real numbers populate from Real Vibe.
      </p>

      <div className="mgd-grid-4">
        {stats.map((s) => (
          <div key={s.label} className="mgd-stat" style={s.emphasize ? {
            borderColor: 'rgba(212, 175, 55, 0.45)',
            background: 'linear-gradient(180deg, rgba(15, 45, 38, 1), rgba(19, 46, 42, 0.6))',
          } : {}}>
            <div className="mgd-stat-num mgd-mono">
              {s.emphasize ? <em>{s.num}</em> : s.num}
            </div>
            <div className="mgd-stat-label">{s.label}</div>
            <div className="mgd-stat-tag">{s.tag}</div>
            <div style={{ fontSize: 12, color: 'rgba(237, 236, 232, 0.55)', marginTop: 10, lineHeight: 1.5 }}>
              {s.detail}
            </div>
          </div>
        ))}
      </div>

      <div className="mgd-callout" style={{ marginTop: 36 }}>
        <div className="mgd-eyebrow" style={{ color: C.gold }}>This role is not measured on</div>
        <div className="mgd-rule-grid" style={{ marginTop: 6 }}>
          {dont.map((d) => (
            <div key={d} className="mgd-rule">
              <span className="mgd-rule-icon" data-x="true">×</span>
              <span>{d}</span>
            </div>
          ))}
        </div>
        <p style={{
          fontFamily: 'Instrument Serif, serif',
          fontStyle: 'italic',
          fontSize: 17,
          color: C.goldSoft,
          marginTop: 18,
          lineHeight: 1.5,
        }}>
          Closed deals belong to Dr. B and the sales process. You feed the calendar — he closes from it.
        </p>
      </div>
    </div>
  );
}

/* ----------------------- Section: Daily Workflow ----------------- */

function WorkflowSection() {
  const priorities = [
    {
      t: 'Book growth calls from active interest',
      b: 'If someone replies, calls back, asks for info, or shows clear interest, the goal is to move them onto Dr. B’s calendar. Highest priority — always.',
    },
    {
      t: 'Generate and add new prospects',
      b: 'Keep the prospect bucket full. Empty bucket means no campaigns running, which means nothing for the system to warm up.',
    },
    {
      t: 'Review new prospects and start the right campaign',
      b: 'Check clinic name, specialty, location, contact info, and report details. Choose the correct campaign. Start simple with General Chiropractor Outreach.',
    },
    {
      t: 'Follow up with active opportunities',
      b: 'Handle replies, callbacks, “send me info,” questions, and warm leads. Don’t let warm leads cool off.',
    },
    {
      t: 'Make call attempts',
      b: 'Calls are how you add human trust to automation. They are the lever that turns warm pipeline into booked calls.',
    },
    {
      t: 'Keep the pipeline clean',
      b: 'Move leads to No Response after 14 calendar days with no meaningful signal. Move clear no’s to Not Interested. Flag issues when something looks wrong.',
    },
  ];

  return (
    <div>
      <SectionHead num="06" title={<>Daily <em>priority</em> workflow</>} />
      <p className="mgd-section-sub">
        You’re an independent contractor, so the work is organized by priority — not morning, midday, or end of day. Top to bottom.
      </p>
      <div>
        {priorities.map((p, i) => (
          <div key={i} className="mgd-priority">
            <div className="mgd-priority-num mgd-mono">0{i + 1}</div>
            <div>
              <h4 className="mgd-priority-title">{p.t}</h4>
              <p className="mgd-priority-body">{p.b}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------- Section: How It Works ------------------- */

function HowItWorksSection() {
  const lines = [
    { lead: 'Automation', body: 'starts the relationship.' },
    { lead: 'You', body: 'add human trust.' },
    { lead: 'Real Vibe', body: 'keeps the system organized.' },
    { lead: 'Your job', body: 'is to keep the pipeline moving.' },
    { lead: 'The goal', body: 'is booked growth calls for Dr. B.' },
    { lead: 'Dr. B', body: 'handles the sales call and the close.' },
    { lead: 'And', body: 'we are building relationships with clinic owners — not spamming them.' },
  ];

  return (
    <div>
      <SectionHead num="07" title={<>How this <em>system</em> works</>} />
      <p className="mgd-section-sub">
        The whole philosophy in seven lines.
      </p>
      <div className="mgd-card-2" style={{ padding: '40px 44px' }}>
          {lines.map((l, i) => (
            <div key={i} style={{
              display: 'flex',
              gap: 18,
              padding: '14px 0',
              borderBottom: i < lines.length - 1 ? '1px solid rgba(243, 226, 179, 0.06)' : 'none',
              alignItems: 'baseline',
              flexWrap: 'wrap',
            }}>
              <span style={{
                fontFamily: 'Instrument Serif, serif',
                fontStyle: 'italic',
                fontSize: 26,
                color: C.gold,
                minWidth: 140,
                lineHeight: 1.2,
              }}>{l.lead}</span>
              <span style={{
                fontSize: 18,
                color: C.text,
                lineHeight: 1.5,
                flex: 1,
              }}>{l.body}</span>
            </div>
          ))}
      </div>
    </div>
  );
}

/* ----------------------- Section: Stop Doing --------------------- */

function StopSection() {
  const rules = [
    'Do not cold text clinics as the first touch.',
    'Do not try to close the deal yourself.',
    'Do not turn the first call into a full sales call.',
    'Do not over-explain the system.',
    'Do not leave leads sitting in Lead Review.',
    'Do not move clinics based only on email opens, link clicks, or booking page visits.',
    'Do not treat this like spam.',
    'Do not make the report the whole pitch.',
    'Do not make Dr. B sound like a guru.',
  ];

  return (
    <div>
      <SectionHead num="08" title={<>Stop <em>doing</em> this</>} />
      <p className="mgd-section-sub">
        If something on this list shows up in your day, that’s the thing to fix first.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {rules.map((r, i) => (
          <div key={i} style={{
            display: 'flex',
            gap: 22,
            padding: '20px 0',
            borderBottom: i < rules.length - 1 ? '1px solid rgba(243, 226, 179, 0.08)' : 'none',
            alignItems: 'baseline',
          }}>
            <span style={{
              fontFamily: 'Instrument Serif, serif',
              fontStyle: 'italic',
              fontSize: 22,
              color: 'rgba(243, 226, 179, 0.5)',
              minWidth: 36,
              lineHeight: 1,
            }}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{ fontSize: 17, color: C.text, lineHeight: 1.45 }}>{r}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------- Shared bits ----------------------------- */

function SectionHead({ num, title }) {
  return (
    <div className="mgd-section-head">
      <span className="mgd-section-num">{num}</span>
      <h2 className="mgd-section-title">{title}</h2>
    </div>
  );
}

/* ----------------------- Main component -------------------------- */

export default function OutreachPlaybook() {
  const [tab, setTab] = useState('flow');

  // Inject Google fonts once
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.getElementById('mgd-fonts')) return;
    const pre1 = document.createElement('link');
    pre1.rel = 'preconnect';
    pre1.href = 'https://fonts.googleapis.com';
    document.head.appendChild(pre1);
    const pre2 = document.createElement('link');
    pre2.rel = 'preconnect';
    pre2.href = 'https://fonts.gstatic.com';
    pre2.crossOrigin = 'anonymous';
    document.head.appendChild(pre2);
  }, []);

  const ActiveSection = useMemo(() => {
    switch (tab) {
      case 'flow':      return <FlowSection />;
      case 'role':      return <RoleSection />;
      case 'pipeline':  return <PipelineSection />;
      case 'scripts':   return <ScriptsSection />;
      case 'scorecard': return <ScorecardSection />;
      case 'workflow':  return <WorkflowSection />;
      case 'system':    return <HowItWorksSection />;
      case 'stop':      return <StopSection />;
      default:          return <FlowSection />;
    }
  }, [tab]);

  return (
    <div className="mgd-root">
      <style>{STYLES}</style>
      <div className="mgd-shell">
        <header className="mgd-header">
          <div>
            <div className="mgd-brand-mark">Massive Growth Digital — Internal Playbook</div>
            <h1 className="mgd-h1">Outreach &amp; appointment <em>setting</em>.</h1>
          </div>
          <div className="mgd-header-aside">
            A training dashboard for the prospecting and outbound role.
            Automation starts the relationship — <strong>you add human trust.</strong> The win is a booked growth call with Dr. Busquets.
          </div>
        </header>

        <nav className="mgd-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              data-active={tab === t.id}
              aria-selected={tab === t.id}
              className="mgd-tab"
              onClick={() => setTab(t.id)}
            >
              <span className="mgd-tab-num">{t.n}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <main>
          {ActiveSection}
        </main>
      </div>
    </div>
  );
}
