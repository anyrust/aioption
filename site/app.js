/**
 * AI OPTION // SINGULARITY OBSERVATORY
 * Interactive Telemetry Engine & Chart Controllers (2000–2026+)
 */

(function () {
  "use strict";

  const D = window.SINGULARITY_DATA;
  if (!D || typeof Chart === "undefined") {
    console.error("Singularity Observatory: Missing dataset or Chart.js runtime.");
    return;
  }

  // Palette constants
  const COLORS = {
    cyan: "#00f0ff",
    cyanSoft: "rgba(0, 240, 255, 0.16)",
    emerald: "#10f59b",
    emeraldSoft: "rgba(16, 245, 155, 0.16)",
    amber: "#ffb020",
    amberSoft: "rgba(255, 176, 32, 0.22)",
    crimson: "#ff3b6b",
    crimsonSoft: "rgba(255, 59, 107, 0.18)",
    violet: "#b066ff",
    violetSoft: "rgba(176, 102, 255, 0.18)",
    blue: "#3b82f6",
    blueSoft: "rgba(59, 130, 246, 0.22)",
    slate: "#64748b",
    grid: "rgba(120, 160, 255, 0.08)",
    tick: "#7e91b8",
    white: "#eef4ff"
  };

  // Global Chart.js styling
  Chart.defaults.color = COLORS.tick;
  Chart.defaults.font.family = '"JetBrains Mono", ui-monospace, monospace';
  Chart.defaults.font.size = 11;
  Chart.defaults.plugins.legend.labels.usePointStyle = true;
  Chart.defaults.plugins.legend.labels.boxWidth = 8;
  Chart.defaults.plugins.legend.labels.color = "#b8c7e6";

  // Custom vertical crosshair plugin
  const crosshairPlugin = {
    id: "observatoryCrosshair",
    afterDraw(chart) {
      if (chart.config.type === "radar") return;
      const active = chart.tooltip && chart.tooltip.getActiveElements();
      if (!active || !active.length) return;
      const x = active[0].element.x;
      const { top, bottom } = chart.chartArea;
      const ctx = chart.ctx;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(0, 240, 255, 0.32)";
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.restore();
    }
  };
  Chart.register(crosshairPlugin);

  // Shared state
  const state = {
    startYear: 2000,
    endYear: 2026,
    attackMode: "linear",   // linear | log | org
    damageMode: "usd",      // usd | gdp
    vulnMode: "ratio",      // ratio | speed
    autoMode: "layers",     // layers | horizon
    textileMode: "weavers", // weavers | spinning | velocity
    llmScaleMode: "displaced", // displaced | bifurcation
    econMode: "factors",    // factors | decoupling
    warMode: "vectors",     // vectors | veto
    mlLagMode: "error",     // error | manifold | hazards
    ml2026: {
      monetary: 13.2,
      distribution: 94.2,
      velocity: 9.6
    },
    sim: {
      recursive: 1.00,
      doubling: 7.0,
      autonomy: 1.00
    }
  };

  const charts = {};
  let mlModel = null;

  // Helper: slice arrays based on active era window
  function sliceWindow(arr) {
    const sIdx = D.years.indexOf(state.startYear);
    const eIdx = D.years.indexOf(state.endYear);
    return arr.slice(sIdx, eIdx + 1);
  }

  function baseTooltip(noteMap) {
    return {
      backgroundColor: "rgba(6, 11, 24, 0.95)",
      titleColor: "#ffffff",
      bodyColor: "#d0defa",
      footerColor: COLORS.cyan,
      borderColor: "rgba(0, 240, 255, 0.35)",
      borderWidth: 1,
      padding: 12,
      cornerRadius: 8,
      titleFont: { family: '"Space Grotesk", sans-serif', size: 13, weight: "700" },
      bodyFont: { family: '"JetBrains Mono", monospace', size: 11 },
      footerFont: { family: '"Inter", sans-serif', size: 11, weight: "500" },
      callbacks: {
        footer(items) {
          if (!noteMap || !items.length) return "";
          const yr = items[0].label;
          return noteMap[yr] ? "▸ " + noteMap[yr] : "";
        }
      }
    };
  }

  function createGradient(ctx, colorTop, colorBottom) {
    const g = ctx.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, colorTop);
    g.addColorStop(1, colorBottom);
    return g;
  }

  // =========================================================================
  // 1. WAVEFUNCTION Ψ_hist(τ) ⊗ SINGULARITY OBJECT GRAPH CANVAS ENGINE
  // =========================================================================
  const ttState = {
    trackFilter: "all",
    inspectedId: "claude-riemann",
    lockedFocusId: null,
    hoveredId: null,
    zoom: 1.0,
    panX: 0,
    panY: 0,
    dragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragStartY: 0,
    waves: {
      histWave: true,
      envelopes: true,
      singularity: true,
      policyLag: true,
      zeroday: true,
      recursive: true
    },
    screenNodes: [],
    screenAnchors: []
  };

  function computeSingularityForecast() {
    const forecastYears = [2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034];
    const allYears = D.years.concat(forecastYears);
    const histLen = D.years.length;

    const accel =
      state.sim.recursive *
      state.sim.autonomy *
      (7.0 / state.sim.doubling);
    const growthFactor = Math.pow(accel, 0.88);

    let current = D.singularityIndex.historical[histLen - 1]; // 68.4 in 2026
    const forecastPoints = [{ year: 2026, val: current, upper: current, lower: current }];
    let crossoverDecimal = null;

    for (let i = 0; i < forecastYears.length; i++) {
      const t = i + 1;
      const prev = current;
      const annualGain = (6.6 + 1.9 * t) * growthFactor;
      current = Math.min(150, +(prev + annualGain).toFixed(1));

      if (crossoverDecimal === null && prev < 100 && current >= 100) {
        const frac = (100 - prev) / Math.max(0.01, current - prev);
        crossoverDecimal = (2026 + i) + frac;
      }

      const spread = Math.min(15, 2.4 * t);
      forecastPoints.push({
        year: forecastYears[i],
        val: current,
        upper: Math.min(152, +(current + spread).toFixed(1)),
        lower: Math.max(66.0, +(current - spread).toFixed(1))
      });
    }

    if (crossoverDecimal === null) {
      const lastGain = Math.max(1.8, (6.6 + 1.9 * 8) * growthFactor);
      crossoverDecimal = 2034 + (100 - current) / lastGain;
    }

    return {
      allYears,
      forecastPoints,
      crossoverDecimal,
      growthFactor
    };
  }

  function formatYearQuarter(decYear) {
    const yr = Math.floor(decYear);
    const q = Math.min(4, Math.max(1, Math.floor((decYear - yr) * 4) + 1));
    return `${yr} Q${q}`;
  }

  function updateSimulatorReadout(model) {
    const label = formatYearQuarter(model.crossoverDecimal);
    const yearsAway = Math.max(0.2, +(model.crossoverDecimal - 2026.95).toFixed(1));

    document.getElementById("simResultYear").textContent = label;
    document.getElementById("simResultDelta").textContent =
      yearsAway <= 0.3
        ? "Imminent crossover"
        : `${yearsAway} yrs from Dec 2026`;

    document.getElementById("kpiCrossover").textContent = label;
    document.getElementById("kpiCountdown").textContent = `T-${yearsAway} YRS`;

    const kappa = (15.8 * Math.pow(model.growthFactor, 0.55)).toFixed(1);
    const spanYrs = (186 / Number(kappa)).toFixed(1);
    const wfEl = document.getElementById("waveFitSummary");
    if (wfEl) {
      wfEl.textContent = `Historical Wave Compression κ = ${kappa}× (186 yrs → ${spanYrs} yrs) • Phase Fit R² = 0.942`;
    }
    const phaseEl = document.getElementById("simWavePhase");
    if (phaseEl) {
      phaseEl.textContent =
        model.growthFactor >= 1.35
          ? "Wave Regime: Constructive Takeoff Surge"
          : model.growthFactor <= 0.72
          ? "Wave Regime: Extended Engels' Shear"
          : "Phase Lock: 1848/1933 Resonance";
    }
  }

  // Dedicated 2000 -> 2034.6 Panoramic X-Axis:
  // [2000..2026] -> 0.00..0.55 (Observed Graph) | Vertical Wall at 0.55 | [2026..2034.6] -> 0.55..1.00 (Wave Packet Basins)
  function yearToNormX(yr) {
    if (yr <= 2026) {
      return Math.max(0, ((yr - 2000) / 26) * 0.55);
    }
    return 0.55 + Math.min(1, (yr - 2026) / 8.6) * 0.45;
  }

  function effectiveNodeYear(node, growthFactor) {
    const baseYr = node.mappedYear !== undefined ? node.mappedYear : node.year;
    if (baseYr <= 2026) return baseYr;
    const dt = baseYr - 2026;
    const scaled = 2026 + dt / Math.pow(growthFactor, 0.65);
    return Math.max(2026.25, Math.min(2034.4, scaled));
  }

  function findItemById(id) {
    const dag = D.techTreeDag;
    return (
      dag.nodes.find((n) => n.id === id) ||
      (dag.historicalWaveAnchors || []).find((a) => a.id === id)
    );
  }

  function updateTechTreeInspector(nodeId) {
    const dag = D.techTreeDag;
    const node = findItemById(nodeId);
    if (!node) return;
    const model = computeSingularityForecast();
    const effYr = effectiveNodeYear(node, model.growthFactor);

    const statusEl = document.getElementById("ttInspStatus");
    const pillCls = node.status === "hist" ? "pending" : node.status;
    statusEl.className = "tt-status-pill " + pillCls;
    const statusLabels = {
      achieved: "ACHIEVED BREAKTHROUGH",
      rupture: "STRUCTURAL RUPTURE",
      pending: "PENDING FRONTIER",
      post: "WAVE BASIN |Ψ₂|²",
      hist: "18th–20th C. REFERENCE WAVE ECHO"
    };
    statusEl.textContent = statusLabels[node.status] || node.status.toUpperCase();

    const diffVal = node.diff !== undefined ? node.diff : node.waveAmp;
    const yrTxt =
      node.status === "hist"
        ? `Historical ${node.histYear} → Phase-Mapped to ${effYr.toFixed(1)}`
        : effYr <= 2026
        ? `Year ${Math.floor(effYr)}`
        : `Wave-Projected ~${formatYearQuarter(effYr)}`;
    document.getElementById("ttInspCoords").textContent =
      `${yrTxt} • Difficulty / Wave Amplitude: ${Math.round(diffVal)} / 150 • ${dag.tracks[node.track].label}`;
    document.getElementById("ttInspTitle").textContent = node.title;
    document.getElementById("ttInspMetric").textContent = node.metric;
    document.getElementById("ttInspDesc").textContent = node.desc;

    let prevIds = [];
    let nextIds = [];
    if (node.status === "hist") {
      nextIds = node.resonatesWith || [];
    } else {
      prevIds = dag.edges.filter((e) => e[1] === node.id).map((e) => e[0]);
      nextIds = dag.edges.filter((e) => e[0] === node.id).map((e) => e[1]);
      // Also attach matching historical wave echoes as upstream reference!
      (dag.historicalWaveAnchors || []).forEach((a) => {
        if ((a.resonatesWith || []).includes(node.id)) prevIds.unshift(a.id);
      });
    }

    const fillJumpChips = (containerId, ids, emptyText) => {
      const el = document.getElementById(containerId);
      el.innerHTML = "";
      if (!ids.length) {
        const sp = document.createElement("span");
        sp.style.color = "#5d6f94";
        sp.textContent = emptyText;
        el.appendChild(sp);
        return;
      }
      ids.forEach((id) => {
        const target = findItemById(id);
        if (!target) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tt-node-jump";
        btn.textContent = target.short;
        btn.addEventListener("click", () => {
          ttState.inspectedId = target.id;
          ttState.lockedFocusId = target.id;
          updateTechTreeInspector(target.id);
          drawMasterTechTree(performance.now());
        });
        el.appendChild(btn);
      });
    };

    fillJumpChips("ttInspPrev", prevIds, "18th-C. Reference Wave Origin");
    fillJumpChips("ttInspNext", nextIds, "Post-Singularity Attractor");
  }

  function getConnectedSet(focusId) {
    const set = new Set();
    if (!focusId) return set;
    set.add(focusId);
    const dag = D.techTreeDag;
    const anchor = (dag.historicalWaveAnchors || []).find((a) => a.id === focusId);
    if (anchor) {
      (anchor.resonatesWith || []).forEach((id) => set.add(id));
      return set;
    }
    const edges = dag.edges;
    let queue = [focusId];
    while (queue.length) {
      const cur = queue.shift();
      edges.forEach(([u, v]) => {
        if (v === cur && !set.has(u)) {
          set.add(u);
          queue.push(u);
        }
      });
    }
    queue = [focusId];
    while (queue.length) {
      const cur = queue.shift();
      edges.forEach(([u, v]) => {
        if (u === cur && !set.has(v)) {
          set.add(v);
          queue.push(v);
        }
      });
    }
    (dag.historicalWaveAnchors || []).forEach((a) => {
      if ((a.resonatesWith || []).some((id) => id === focusId)) set.add(a.id);
    });
    return set;
  }

  function nodeMatchesFilter(node) {
    const f = ttState.trackFilter;
    if (f === "all") return true;
    if (f === "pending") return node.status === "pending" || node.status === "post";
    return node.track === f;
  }

  function drawSmoothWave(ctx, pts, strokeColor, lineWidth, dash, fillBottomY, fillRgba) {
    if (pts.length < 2) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);

    if (fillBottomY !== null && fillRgba) {
      ctx.save();
      ctx.lineTo(last.x, fillBottomY);
      ctx.lineTo(pts[0].x, fillBottomY);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, 40, 0, fillBottomY);
      grad.addColorStop(0, fillRgba);
      grad.addColorStop(1, "rgba(5, 8, 17, 0.0)");
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 0; i < pts.length - 1; i++) {
        const xc = (pts[i].x + pts[i + 1].x) / 2;
        const yc = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
      }
      ctx.lineTo(last.x, last.y);
    }

    if (dash) ctx.setLineDash(dash);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
    ctx.restore();
  }

  // Draw glowing organic probability wave-packet basin (|Ψ_1|², |Ψ_2|²) around future node clusters
  function drawWavePacketBasin(ctx, pts, strokeColor, glowRgba, labelText, pulse) {
    if (!pts.length) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach((p) => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const rx = Math.max(68, (maxX - minX) / 2 + 44 + pulse * 4);
    const ry = Math.max(62, (maxY - minY) / 2 + 40 + pulse * 4);

    ctx.save();
    ctx.beginPath();
    // Organic tilted super-ellipse contour
    const steps = 48;
    for (let i = 0; i <= steps; i++) {
      const ang = (i / steps) * Math.PI * 2;
      const wobble = 1 + 0.055 * Math.sin(3 * ang + 0.7);
      const px = cx + rx * wobble * Math.cos(ang);
      const py = cy + ry * wobble * Math.sin(ang) - 0.12 * rx * Math.cos(ang);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(rx, ry));
    grad.addColorStop(0, glowRgba);
    grad.addColorStop(0.7, "rgba(120, 80, 220, 0.05)");
    grad.addColorStop(1, "rgba(10, 16, 36, 0.01)");
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([8, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = strokeColor;
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    ctx.fillText(labelText, cx, cy - ry - 7);
    ctx.restore();
  }

  // Evaluate continuous 18th–20th C. Historical Reference Wavefunction Ψ_hist(τ(t)) across t in [2000..2034.4]
  function evalHistoricalReferenceWave(yr, anchors, growthFactor) {
    const pts = anchors.map((a) => ({
      t: effectiveNodeYear(a, growthFactor),
      y: a.waveAmp
    }));
    let base = pts[0].y;
    if (yr <= pts[0].t) {
      base = pts[0].y * Math.max(0.4, 1 - (pts[0].t - yr) * 0.18);
    } else if (yr >= pts[pts.length - 1].t) {
      base = pts[pts.length - 1].y;
    } else {
      for (let i = 0; i < pts.length - 1; i++) {
        if (yr >= pts[i].t && yr <= pts[i + 1].t) {
          const u = (yr - pts[i].t) / Math.max(0.01, pts[i + 1].t - pts[i].t);
          const smoothU = u * u * (3 - 2 * u);
          base = pts[i].y + (pts[i + 1].y - pts[i].y) * smoothU;
          break;
        }
      }
    }
    // Superimpose Kondratiev / Schumpeterian reference wave harmonic
    const freq = yr <= 2026 ? 1.15 : 2.35;
    const amp = yr <= 2026 ? 4.8 : 7.4;
    const harmonic = amp * Math.sin((yr - 2001.2) * freq);
    return Math.max(4, Math.min(149, base + harmonic));
  }

  function drawMasterTechTree(pulsePhase) {
    const canvas = document.getElementById("singularityTechTreeCanvas");
    if (!canvas) return;
    const stage = document.getElementById("techTreeStage");
    const rect = stage.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const W = Math.max(320, Math.floor(rect.width));
    const H = Math.max(460, Math.floor(rect.height));

    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);

    const model = computeSingularityForecast();
    updateSimulatorReadout(model);

    const padL = 44, padR = 20, padT = 38, padB = 36;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxY = 155;

    const toX = (yr) => {
      const base = padL + yearToNormX(yr) * plotW;
      return (base - W / 2) * ttState.zoom + W / 2 + ttState.panX;
    };
    const toY = (val) => {
      const base = padT + (1 - val / maxY) * plotH;
      return (base - H / 2) * ttState.zoom + H / 2 + ttState.panY;
    };

    const yBottom = toY(0);
    const yTop = toY(maxY);
    const x2026 = toX(2026);
    const xCross = toX(Math.min(2034.5, model.crossoverDecimal));
    const pulse = 0.5 + 0.5 * Math.sin((pulsePhase || 0) * 0.0042);

    // Future Wave-Projection Field Tint (Right of 2026 Phase Boundary)
    ctx.fillStyle = "rgba(140, 82, 255, 0.04)";
    ctx.fillRect(x2026, yTop, Math.max(0, toX(2034.6) - x2026), yBottom - yTop);

    // Top Synchronized Historical Reference Wave Phase Ruler τ(t)
    const dag = D.techTreeDag;
    const anchors = dag.historicalWaveAnchors || [];
    ctx.save();
    ctx.fillStyle = "rgba(252, 211, 77, 0.78)";
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = "left";
    ctx.fillText("Ψ_hist REFERENCE PHASE τ(t):", padL, yTop - 13);
    anchors.forEach((a) => {
      const ax = toX(effectiveNodeYear(a, model.growthFactor));
      if (ax > padL + 175 && ax < W - 36) {
        ctx.fillStyle = "rgba(252, 211, 77, 0.72)";
        ctx.textAlign = "center";
        ctx.fillText(`≈${a.histYear}`, ax, yTop - 13);
      }
    });
    ctx.restore();

    // Horizontal Difficulty Ceiling Grid
    ctx.font = '10px "JetBrains Mono", monospace';
    [0, 25, 50, 75, 100, 125, 150].forEach((yv) => {
      const py = toY(yv);
      ctx.beginPath();
      ctx.moveTo(padL - 4, py);
      ctx.lineTo(W - padR, py);
      if (yv === 100) {
        ctx.strokeStyle = "rgba(255, 59, 107, 0.58)";
        ctx.lineWidth = 1.4;
        ctx.setLineDash([7, 5]);
      } else {
        ctx.strokeStyle = "rgba(120, 160, 255, 0.07)";
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = yv === 100 ? "#ff7b9c" : "#6d81ab";
      ctx.textAlign = "right";
      ctx.fillText(String(yv), padL - 7, py + 3);
    });

    ctx.fillStyle = "rgba(255, 105, 145, 0.85)";
    ctx.textAlign = "left";
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText("▲ 100 = PEAK HUMAN SPECIES CEILING & SINGULARITY THRESHOLD", padL + 8, toY(100) - 6);

    // Vertical Modern Timeline Grid + Prominent 2026 Phase Wall
    const xTicks = [2000, 2004, 2008, 2012, 2016, 2020, 2023, 2026, 2028, 2030, 2032, 2034];
    xTicks.forEach((yr) => {
      const px = toX(yr);
      ctx.beginPath();
      ctx.moveTo(px, yTop);
      ctx.lineTo(px, yBottom);
      if (yr === 2026) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
        ctx.lineWidth = 2.0;
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = "rgba(120, 160, 255, 0.065)";
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
      }
      ctx.stroke();

      ctx.fillStyle = yr === 2026 ? "#ffffff" : yr > 2026 ? "#c699ff" : "#7e91b8";
      ctx.textAlign = "center";
      ctx.font = yr === 2026 ? '700 10.5px "JetBrains Mono", monospace' : '10px "JetBrains Mono", monospace';
      ctx.fillText(yr > 2026 ? yr + "*" : String(yr), px, yBottom + 16);
    });

    // Phase Wall Label & Crossover Laser
    ctx.fillStyle = "#ffffff";
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    ctx.fillText("OBSERVED GRAPH (2000–2026) ◂", x2026 - 8, yBottom - 8);
    ctx.fillStyle = "#d9b3ff";
    ctx.textAlign = "left";
    ctx.fillText("▸ WAVE-PROJECTED BASINS (2027–2035)", x2026 + 8, yBottom - 8);

    if (model.crossoverDecimal <= 2034.6) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xCross, yTop);
      ctx.lineTo(xCross, yBottom);
      ctx.strokeStyle = "rgba(0, 240, 255, 0.58)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.fillStyle = "#00f0ff";
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText(`⚡ SINGULARITY ${formatYearQuarter(model.crossoverDecimal)}`, xCross + 6, yTop + 14);
      ctx.restore();
    }

    // =====================================================================
    // 2. COMPUTE NODE POSITIONS & DRAW FUTURE WAVE-PACKET BASINS |Ψ₁|², |Ψ₂|²
    // =====================================================================
    const focusId = ttState.hoveredId || ttState.lockedFocusId;
    const connectedSet = getConnectedSet(focusId);

    const posMap = {};
    const screenNodes = [];
    dag.nodes.forEach((n) => {
      const effYr = effectiveNodeYear(n, model.growthFactor);
      const sx = toX(effYr);
      const sy = toY(n.diff);
      const visible = nodeMatchesFilter(n);
      const item = { node: n, x: sx, y: sy, effYr, visible };
      posMap[n.id] = item;
      screenNodes.push(item);
    });
    ttState.screenNodes = screenNodes;

    if (ttState.waves.envelopes) {
      const c1Pts = screenNodes.filter((s) => s.visible && s.node.cluster === 1);
      const c2Pts = screenNodes.filter((s) => s.visible && s.node.cluster === 2);
      drawWavePacketBasin(
        ctx,
        c1Pts,
        "rgba(0, 240, 255, 0.52)",
        "rgba(0, 240, 255, 0.11)",
        "|Ψ₁|² NEAR-SINGULARITY WAVE PACKET",
        pulse
      );
      drawWavePacketBasin(
        ctx,
        c2Pts,
        "rgba(192, 124, 255, 0.58)",
        "rgba(176, 102, 255, 0.13)",
        "|Ψ₂|² POST-SINGULARITY ATTRACTOR BASIN",
        1 - pulse
      );
    }

    // =====================================================================
    // 3. HISTORICAL REFERENCE WAVE Ψ_hist(τ(t)) & COUPLED TREND WAVES
    // =====================================================================
    const screenAnchors = [];
    if (ttState.waves.histWave && anchors.length) {
      const wavePts = [];
      for (let yr = 2000; yr <= 2034.4; yr += 0.25) {
        wavePts.push({
          x: toX(yr),
          y: toY(evalHistoricalReferenceWave(yr, anchors, model.growthFactor))
        });
      }
      drawSmoothWave(ctx, wavePts, "rgba(252, 211, 77, 0.72)", 2.3, [7, 4], null, null);

      // Draw hollow golden diamond Historical Reference Wave Anchors ◇ + phase-coupling threads
      anchors.forEach((a) => {
        const effT = effectiveNodeYear(a, model.growthFactor);
        const ax = toX(effT);
        const ay = toY(evalHistoricalReferenceWave(effT, anchors, model.growthFactor));
        screenAnchors.push({ node: a, x: ax, y: ay, visible: true });

        const isFoc = focusId === a.id;
        const isLinked = focusId && connectedSet.has(a.id);

        // Phase-resonance coupling threads between 18th/19th-C wave anchor and modern nodes
        (a.resonatesWith || []).forEach((targetId) => {
          const tItem = posMap[targetId];
          if (!tItem || !tItem.visible) return;
          if (focusId && !isFoc && focusId !== targetId) return;
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(tItem.x, tItem.y);
          ctx.setLineDash([2, 4]);
          ctx.strokeStyle = isFoc || focusId === targetId
            ? "rgba(252, 211, 77, 0.80)"
            : "rgba(252, 211, 77, 0.18)";
          ctx.lineWidth = isFoc || focusId === targetId ? 1.6 : 0.9;
          ctx.stroke();
          ctx.restore();
        });

        // Draw ◇ Diamond Marker
        ctx.save();
        const sz = isFoc ? 7 : 5;
        ctx.translate(ax, ay);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "rgba(20, 14, 4, 0.95)";
        ctx.strokeStyle = "#fcd34d";
        ctx.lineWidth = isFoc || isLinked ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.rect(-sz / 2, -sz / 2, sz, sz);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }
    ttState.screenAnchors = screenAnchors;

    // Empirical & ML Waves
    if (ttState.waves.policyLag) {
      const mlEvals = evaluateAllMlEpochs().filter((e) => e.year >= 2000);
      const pts = [{ x: toX(2000), y: toY(28) }].concat(
        mlEvals.map((e) => ({ x: toX(e.year), y: toY(Math.min(148, e.score)) }))
      );
      drawSmoothWave(ctx, pts, "rgba(255, 59, 107, 0.46)", 2.0, null, null, null);
    }

    if (ttState.waves.zeroday) {
      const pts = D.years.map((yr, i) => ({
        x: toX(yr),
        y: toY(D.vulnerabilities.preDiscoveryZeroDayPct[i])
      }));
      pts.push({ x: toX(2029), y: toY(84) }, { x: toX(2033), y: toY(93) });
      drawSmoothWave(ctx, pts, "rgba(255, 110, 145, 0.40)", 1.7, [3, 3], null, null);
    }

    if (ttState.waves.recursive) {
      const pts = D.years.map((yr, i) => ({
        x: toX(yr),
        y: toY(D.computerReplacement.selfIteratingLlmResearchPct[i])
      }));
      pts.push(
        { x: toX(2028), y: toY(Math.min(98, 57.4 + 22 * model.growthFactor)) },
        { x: toX(2031), y: toY(96) },
        { x: toX(2034), y: toY(99) }
      );
      drawSmoothWave(ctx, pts, "rgba(16, 245, 155, 0.50)", 1.9, null, null, null);
    }

    // Primary Fitted AI Wavefunction Ψ_AI(t) + High-Frequency Post-Singularity Phase-Transition Surge (N-Wave!)
    if (ttState.waves.singularity) {
      const histPts = D.years.map((yr, i) => ({
        x: toX(yr),
        y: toY(D.singularityIndex.historical[i])
      }));
      drawSmoothWave(ctx, histPts, "#00f0ff", 3.0, null, yBottom, "rgba(0, 240, 255, 0.14)");

      // High-resolution post-2026 wavefunction with phase-interference surge in upper-right
      const waveFuturePts = [];
      const fPts = model.forecastPoints;
      for (let yr = 2026; yr <= 2034.3; yr += 0.18) {
        const idx = Math.min(fPts.length - 2, Math.max(0, Math.floor(yr - 2026)));
        const frac = yr - (2026 + idx);
        const trendVal = fPts[idx].val + (fPts[idx + 1].val - fPts[idx].val) * Math.min(1, frac);
        // Bifurcation interference oscillation past 2029.5 (the N-wave phase transition!)
        const env = yr > 2029.0 ? Math.min(15, (yr - 2029.0) * 4.2) : 2.2 * (yr - 2026);
        const osc = env * Math.sin((yr - 2026) * 3.4);
        const yVal = Math.max(66, Math.min(153, trendVal + osc));
        waveFuturePts.push({ x: toX(yr), y: toY(yVal) });
      }
      drawSmoothWave(ctx, waveFuturePts, "#c882ff", 3.1, null, null, null);
    }

    // =====================================================================
    // 4. DRAW CAUSAL / CORRELATION EDGES ACROSS GRAPH & WAVE BASINS
    // =====================================================================
    dag.edges.forEach(([uId, vId]) => {
      const u = posMap[uId];
      const v = posMap[vId];
      if (!u || !v) return;
      if (!u.visible && !v.visible) return;

      const isDirectFocus = focusId && (uId === focusId || vId === focusId);
      const isLineage = focusId && connectedSet.has(uId) && connectedSet.has(vId);

      ctx.save();
      ctx.beginPath();
      const cpX1 = u.x + (v.x - u.x) * 0.45;
      const cpX2 = u.x + (v.x - u.x) * 0.58;
      ctx.moveTo(u.x, u.y);
      ctx.bezierCurveTo(cpX1, u.y, cpX2, v.y, v.x, v.y);

      if (isDirectFocus) {
        ctx.strokeStyle = v.node.crimsonRing ? "#ff3b6b" : vId === focusId ? "#00f0ff" : "#ffb020";
        ctx.lineWidth = 2.5;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 9;
      } else if (isLineage) {
        ctx.strokeStyle = "rgba(190, 125, 255, 0.80)";
        ctx.lineWidth = 1.75;
      } else {
        ctx.strokeStyle = focusId
          ? "rgba(120, 155, 225, 0.10)"
          : "rgba(155, 200, 255, 0.34)";
        ctx.lineWidth = 1.25;
      }
      ctx.stroke();
      ctx.restore();
    });

    // =====================================================================
    // 5. DRAW CIRCULAR NODES + CRIMSON APEX RING + PRIORITY LABELS
    // =====================================================================
    screenNodes.forEach((item) => {
      const { node, x, y, visible } = item;
      const trackColor = dag.tracks[node.track].color;
      const isFocus = node.id === focusId || node.id === ttState.inspectedId;
      const inLineage = !focusId || connectedSet.has(node.id);
      const alpha = !visible ? 0.08 : inLineage ? 1.0 : 0.20;
      const r = (node.r || 7) * (node.id === focusId ? 1.25 : 1.0);

      ctx.save();
      ctx.globalAlpha = alpha;

      // Special Crimson-Red Double Target Halo for Claude: Riemann Hypothesis [PENDING]!
      if (node.crimsonRing && visible) {
        const haloR = r + 6 + pulse * 10;
        ctx.beginPath();
        ctx.arc(x, y, haloR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 48, 95, ${0.88 - pulse * 0.45})`;
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, r + 3.5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 90, 130, 0.85)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (node.status === "pending" && visible) {
        const haloR = r + 4.5 + pulse * 5;
        ctx.beginPath();
        ctx.arc(x, y, haloR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 240, 255, ${0.55 - pulse * 0.35})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      if (node.status === "post" && visible) {
        ctx.beginPath();
        ctx.arc(x, y, r + 4, 0, Math.PI * 2);
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = "rgba(195, 130, 255, 0.78)";
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = node.crimsonRing
        ? "rgba(38, 6, 16, 0.95)"
        : node.status === "pending"
        ? "rgba(16, 18, 34, 0.94)"
        : node.status === "post"
        ? "rgba(22, 11, 38, 0.94)"
        : "rgba(6, 12, 26, 0.94)";
      ctx.shadowColor = node.crimsonRing ? "#ff2e63" : isFocus ? "#ffffff" : trackColor;
      ctx.shadowBlur = node.crimsonRing ? 18 : isFocus ? 15 : 8;
      ctx.fill();

      ctx.lineWidth = node.crimsonRing ? 3.2 : isFocus ? 2.6 : 2.1;
      ctx.strokeStyle = node.crimsonRing ? "#ff3b6b" : trackColor;
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(x, y, Math.max(2.5, r * 0.42), 0, Math.PI * 2);
      ctx.fillStyle = node.crimsonRing
        ? "#ff6b8e"
        : node.status === "pending"
        ? "#ffb020"
        : node.status === "rupture"
        ? "#ff3b6b"
        : trackColor;
      ctx.fill();
      ctx.restore();
    });

    // Collision-free labels for graph nodes + key historical wave anchors
    const placedBoxes = [];
    screenNodes.forEach((s) => {
      if (s.visible) placedBoxes.push({ x1: s.x - 7, y1: s.y - 7, x2: s.x + 7, y2: s.y + 7 });
    });

    const allLabelItems = screenNodes.concat(
      ttState.waves.histWave ? screenAnchors : []
    );

    const labelOrder = allLabelItems.slice().sort((a, b) => {
      const prio = (it) => {
        if (it.node.id === focusId) return 110;
        if (it.node.crimsonRing || it.node.flagship) return 105;
        if (it.node.status === "pending") return 85;
        if (it.node.status === "post") return 78;
        if (it.node.status === "hist") return 64;
        return it.node.r || 6;
      };
      return prio(b) - prio(a);
    });

    labelOrder.forEach((item) => {
      const { node, x, y, visible } = item;
      if (!visible) return;
      const inLineage = !focusId || connectedSet.has(node.id);
      if (focusId && !inLineage && !node.flagship) return;

      const isCrimson = !!node.crimsonRing;
      const isHist = node.status === "hist";
      const isHi = isCrimson || node.id === focusId;

      ctx.save();
      ctx.font = isHi
        ? '700 10.8px "Inter", sans-serif'
        : isHist
        ? '500 9.4px "JetBrains Mono", monospace'
        : '500 9.8px "Inter", sans-serif';
      const txt = node.short;
      const tw = ctx.measureText(txt).width + 10;
      const th = isCrimson ? 17 : 15.5;
      const r = (node.r || 6) * (node.id === focusId ? 1.25 : 1.0);

      const candidates = [
        { lx: x - tw / 2, ly: y - r - th - 5 },
        { lx: x - tw / 2, ly: y + r + 6 },
        { lx: x + r + 7,  ly: y - th / 2 },
        { lx: x - r - tw - 7, ly: y - th / 2 },
        { lx: x - tw / 2, ly: y - r - th - 20 },
        { lx: x - tw / 2, ly: y + r + 21 },
        { lx: x + r + 6,  ly: y - r - th - 3 },
        { lx: x - r - tw - 6, ly: y + r + 4 }
      ];

      let chosen = null;
      for (let c of candidates) {
        const box = { x1: c.lx - 1, y1: c.ly - 1, x2: c.lx + tw + 1, y2: c.ly + th + 1 };
        if (box.x1 < padL - 10 || box.x2 > W - 4 || box.y1 < yTop + 2 || box.y2 > yBottom - 16) continue;
        const hit = placedBoxes.some(
          (b) => !(box.x2 < b.x1 || box.x1 > b.x2 || box.y2 < b.y1 || box.y1 > b.y2)
        );
        if (!hit) {
          chosen = box;
          break;
        }
      }
      if (!chosen && isHi) {
        const c = candidates[0];
        chosen = {
          x1: Math.min(W - tw - 6, Math.max(padL, c.lx)),
          y1: Math.max(yTop + 4, c.ly),
          x2: Math.min(W - 6, Math.max(padL, c.lx) + tw),
          y2: Math.max(yTop + 4, c.ly) + th
        };
      }

      if (chosen) {
        placedBoxes.push(chosen);
        ctx.fillStyle = isCrimson
          ? "rgba(48, 8, 20, 0.95)"
          : isHist
          ? "rgba(28, 20, 4, 0.86)"
          : node.id === focusId
          ? "rgba(8, 24, 46, 0.95)"
          : "rgba(5, 9, 20, 0.85)";
        ctx.strokeStyle = isCrimson
          ? "rgba(255, 59, 107, 0.95)"
          : isHist
          ? "rgba(252, 211, 77, 0.48)"
          : node.id === focusId
          ? "rgba(0, 240, 255, 0.85)"
          : node.status === "pending"
          ? "rgba(0, 240, 255, 0.45)"
          : "rgba(120, 160, 255, 0.24)";
        ctx.lineWidth = isHi ? 1.4 : 0.85;
        ctx.beginPath();
        ctx.roundRect(chosen.x1, chosen.y1, tw, th, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isCrimson
          ? "#ffb8ca"
          : isHist
          ? "#fde68a"
          : node.status === "pending"
          ? "#a5f3fc"
          : "#e6f0ff";
        ctx.textAlign = "left";
        ctx.fillText(txt, chosen.x1 + 5, chosen.y1 + (isCrimson ? 12 : 11.2));
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function refreshSingularityChart() {
    updateTechTreeInspector(ttState.inspectedId);
    drawMasterTechTree(performance.now());
  }

  function initSingularityChart() {
    const stage = document.getElementById("techTreeStage");
    const canvas = document.getElementById("singularityTechTreeCanvas");
    const tooltip = document.getElementById("ttTooltip");
    if (!stage || !canvas) return;

    updateTechTreeInspector(ttState.inspectedId);
    drawMasterTechTree(0);

    function animatePulse(ts) {
      drawMasterTechTree(ts);
      requestAnimationFrame(animatePulse);
    }
    requestAnimationFrame(animatePulse);

    function findNodeAt(mx, my) {
      for (let i = ttState.screenNodes.length - 1; i >= 0; i--) {
        const s = ttState.screenNodes[i];
        if (!s.visible) continue;
        const hitR = (s.node.r || 7) + 8;
        const dx = mx - s.x;
        const dy = my - s.y;
        if (dx * dx + dy * dy <= hitR * hitR) return s;
      }
      if (ttState.waves.histWave) {
        for (let i = ttState.screenAnchors.length - 1; i >= 0; i--) {
          const a = ttState.screenAnchors[i];
          const dx = mx - a.x;
          const dy = my - a.y;
          if (dx * dx + dy * dy <= 120) return a;
        }
      }
      return null;
    }

    canvas.addEventListener("mousedown", (e) => {
      ttState.dragging = true;
      ttState.dragMoved = false;
      ttState.dragStartX = e.clientX - ttState.panX;
      ttState.dragStartY = e.clientY - ttState.panY;
    });

    window.addEventListener("mouseup", () => {
      ttState.dragging = false;
    });

    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (ttState.dragging) {
        const nx = e.clientX - ttState.dragStartX;
        const ny = e.clientY - ttState.dragStartY;
        if (Math.abs(nx - ttState.panX) > 3 || Math.abs(ny - ttState.panY) > 3) {
          ttState.dragMoved = true;
        }
        ttState.panX = nx;
        ttState.panY = ny;
        tooltip.style.display = "none";
        return;
      }

      const hit = findNodeAt(mx, my);
      ttState.hoveredId = hit ? hit.node.id : null;
      canvas.style.cursor = hit ? "pointer" : "grab";

      if (hit) {
        const n = hit.node;
        const diffVal = n.diff !== undefined ? n.diff : Math.round(n.waveAmp);
        tooltip.style.display = "block";
        const tx = Math.min(rect.width - 350, Math.max(10, mx + 14));
        const ty = Math.min(rect.height - 135, Math.max(10, my - 18));
        tooltip.style.left = tx + "px";
        tooltip.style.top = ty + "px";
        tooltip.innerHTML = `
          <div style="font-family:var(--font-mono);font-size:0.67rem;color:${D.techTreeDag.tracks[n.track].color};margin-bottom:2px;">
            ${n.status === "hist" ? "18th–20th C. REFERENCE WAVE" : n.status.toUpperCase()} • LEVEL ${diffVal}/150
          </div>
          <div style="font-weight:700;color:#fff;margin-bottom:3px;">${n.title}</div>
          <div style="font-family:var(--font-mono);font-size:0.70rem;color:var(--amber);margin-bottom:4px;">${n.metric}</div>
          <div style="color:var(--text-secondary);line-height:1.4;">${n.desc}</div>
        `;
      } else {
        tooltip.style.display = "none";
      }
    });

    canvas.addEventListener("mouseleave", () => {
      ttState.hoveredId = null;
      tooltip.style.display = "none";
    });

    canvas.addEventListener("click", (e) => {
      if (ttState.dragMoved) return;
      const rect = canvas.getBoundingClientRect();
      const hit = findNodeAt(e.clientX - rect.left, e.clientY - rect.top);
      if (hit) {
        ttState.inspectedId = hit.node.id;
        ttState.lockedFocusId =
          ttState.lockedFocusId === hit.node.id ? null : hit.node.id;
        updateTechTreeInspector(hit.node.id);
      } else {
        ttState.lockedFocusId = null;
      }
    });

    document.querySelectorAll("#ttTrackFilters .tt-chip[data-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#ttTrackFilters .tt-chip[data-track]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        ttState.trackFilter = btn.dataset.track;
        ttState.lockedFocusId = null;
      });
    });

    const riemannBtn = document.getElementById("btnSpotlightRiemann");
    if (riemannBtn) {
      riemannBtn.addEventListener("click", () => {
        ttState.trackFilter = "all";
        document.querySelectorAll("#ttTrackFilters .tt-chip[data-track]").forEach((b) => {
          b.classList.toggle("active", b.dataset.track === "all");
        });
        ttState.inspectedId = "claude-riemann";
        ttState.lockedFocusId =
          ttState.lockedFocusId === "claude-riemann" ? null : "claude-riemann";
        ttState.zoom = 1.0;
        ttState.panX = 0;
        ttState.panY = 0;
        updateTechTreeInspector("claude-riemann");
      });
    }

    document.querySelectorAll("#ttWaveToggles .tt-wave-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = btn.dataset.wave;
        ttState.waves[w] = !ttState.waves[w];
        btn.classList.toggle("active", ttState.waves[w]);
      });
    });

    document.getElementById("ttZoomIn").addEventListener("click", () => {
      ttState.zoom = Math.min(2.6, +(ttState.zoom + 0.3).toFixed(2));
    });
    document.getElementById("ttZoomOut").addEventListener("click", () => {
      ttState.zoom = Math.max(0.85, +(ttState.zoom - 0.3).toFixed(2));
    });
    document.getElementById("ttZoomReset").addEventListener("click", () => {
      ttState.zoom = 1.0;
      ttState.panX = 0;
      ttState.panY = 0;
      ttState.lockedFocusId = null;
    });
  }

  // =========================================================================
  // 2. CYBERATTACK VOLUME CHART (2000–2026)
  // =========================================================================
  function buildCyberAttacksConfig(ctx) {
    const labels = sliceWindow(D.years);

    if (state.attackMode === "org") {
      return {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Weekly Cyberattacks per Organization",
              data: sliceWindow(D.cyberAttacks.weeklyAttacksPerOrg),
              borderColor: COLORS.amber,
              backgroundColor: createGradient(ctx, "rgba(255, 176, 32, 0.3)", "rgba(255, 176, 32, 0.0)"),
              borderWidth: 2.5,
              fill: true,
              tension: 0.3,
              pointRadius: 2.5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip(D.cyberAttacks.notes)
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              grid: { color: COLORS.grid },
              title: { display: true, text: "Avg Weekly Attacks / Enterprise", color: COLORS.tick }
            }
          }
        }
      };
    }

    if (state.attackMode === "log") {
      const aiLogSafe = sliceWindow(D.cyberAttacks.aiAutonomousMillions).map((v) =>
        v > 0 ? v : null
      );
      return {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Total Global Campaigns (Millions, Log10)",
              data: sliceWindow(D.cyberAttacks.totalMillions),
              borderColor: COLORS.cyan,
              backgroundColor: "transparent",
              borderWidth: 2.5,
              tension: 0.28,
              pointRadius: 2.5
            },
            {
              label: "Autonomous & AI-Assisted Campaigns (Millions)",
              data: aiLogSafe,
              borderColor: COLORS.crimson,
              backgroundColor: "transparent",
              borderWidth: 2.5,
              tension: 0.28,
              pointRadius: 2.8
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip(D.cyberAttacks.notes)
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              type: "logarithmic",
              grid: { color: COLORS.grid },
              title: { display: true, text: "Campaigns / Yr (Millions, Log Scale)", color: COLORS.tick }
            }
          }
        }
      };
    }

    // Default: Linear Stacked Bar (Human/Scripted vs AI Autonomous)
    return {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Human & Scripted Botnet Campaigns (M)",
            data: sliceWindow(D.cyberAttacks.humanAndScriptedMillions),
            backgroundColor: "rgba(0, 240, 255, 0.55)",
            borderColor: COLORS.cyan,
            borderWidth: 1,
            stack: "attacks"
          },
          {
            label: "AI-Orchestrated & Autonomous Swarms (M)",
            data: sliceWindow(D.cyberAttacks.aiAutonomousMillions),
            backgroundColor: "rgba(255, 59, 107, 0.78)",
            borderColor: COLORS.crimson,
            borderWidth: 1,
            stack: "attacks"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip(D.cyberAttacks.notes)
        },
        scales: {
          x: { stacked: true, grid: { color: COLORS.grid } },
          y: {
            stacked: true,
            grid: { color: COLORS.grid },
            title: { display: true, text: "Tracked Campaigns / Yr (Millions)", color: COLORS.tick }
          }
        }
      }
    };
  }

  // =========================================================================
  // 3. CYBER ECONOMIC DAMAGES CHART (2000–2026)
  // =========================================================================
  function buildCyberDamagesConfig(ctx) {
    const labels = sliceWindow(D.years);

    if (state.damageMode === "gdp") {
      return {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Macro Cyber Cost (% of World Nominal GDP)",
              data: sliceWindow(D.cyberDamages.globalGdpPct),
              borderColor: COLORS.amber,
              backgroundColor: createGradient(ctx, "rgba(255, 176, 32, 0.30)", "rgba(255, 176, 32, 0.0)"),
              borderWidth: 2.6,
              fill: true,
              tension: 0.32,
              pointRadius: 2.8
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip(D.cyberDamages.notes)
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              grid: { color: COLORS.grid },
              ticks: { callback: (v) => v + "%" },
              title: { display: true, text: "Share of Global GDP (%)", color: COLORS.tick }
            }
          }
        }
      };
    }

    return {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Verified Direct Financial Losses ($B)",
            data: sliceWindow(D.cyberDamages.directLossBillions),
            borderColor: COLORS.crimson,
            backgroundColor: createGradient(ctx, "rgba(255, 59, 107, 0.28)", "rgba(255, 59, 107, 0.0)"),
            borderWidth: 2.6,
            fill: true,
            tension: 0.32,
            pointRadius: 2.5
          },
          {
            label: "Total Macroeconomic Fallout ($B)",
            data: sliceWindow(D.cyberDamages.macroImpactBillions),
            borderColor: COLORS.amber,
            backgroundColor: createGradient(ctx, "rgba(255, 176, 32, 0.14)", "rgba(255, 176, 32, 0.0)"),
            borderWidth: 2.2,
            borderDash: [5, 3],
            fill: true,
            tension: 0.32,
            pointRadius: 2.2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip(D.cyberDamages.notes)
        },
        scales: {
          x: { grid: { color: COLORS.grid } },
          y: {
            grid: { color: COLORS.grid },
            ticks: {
              callback: (v) => (v >= 1000 ? "$" + (v / 1000).toFixed(1) + "T" : "$" + v + "B")
            },
            title: { display: true, text: "Annual Economic Loss (USD)", color: COLORS.tick }
          }
        }
      }
    };
  }

  // =========================================================================
  // 4. VULNERABILITY DISCOVERY vs. PRE-DISCOVERY ZERO-DAY RATIO (2000–2026)
  // =========================================================================
  function buildVulnConfig() {
    const labels = sliceWindow(D.years);

    if (state.vulnMode === "speed") {
      document.getElementById("vulnChartTitle").textContent =
        "Weaponization Collapse: Median Time-to-Exploit (Days) vs. Confirmed In-the-Wild Zero-Days";
      document.getElementById("vulnChartSub").textContent =
        "Left axis: Median days before active exploitation • Right axis: Confirmed wild zero-day exploits per year";

      return {
        type: "bar",
        data: {
          labels,
          datasets: [
            {
              type: "line",
              label: "Median Time-to-Exploit (Days)",
              data: sliceWindow(D.vulnerabilities.medianTimeToExploitDays),
              borderColor: COLORS.cyan,
              backgroundColor: "rgba(0, 240, 255, 0.14)",
              borderWidth: 2.8,
              fill: true,
              tension: 0.3,
              yAxisID: "yDays",
              order: 1
            },
            {
              type: "bar",
              label: "Confirmed In-the-Wild Zero-Days (Count)",
              data: sliceWindow(D.vulnerabilities.confirmedWildZeroDays),
              backgroundColor: "rgba(255, 59, 107, 0.62)",
              borderColor: COLORS.crimson,
              borderWidth: 1,
              yAxisID: "yCount",
              order: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip(D.vulnerabilities.notes)
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            yDays: {
              type: "linear",
              position: "left",
              grid: { color: COLORS.grid },
              title: { display: true, text: "Median Time-to-Exploit (Days)", color: COLORS.cyan }
            },
            yCount: {
              type: "linear",
              position: "right",
              grid: { drawOnChartArea: false },
              title: { display: true, text: "Confirmed Wild Zero-Days / Yr", color: COLORS.crimson }
            }
          }
        }
      };
    }

    document.getElementById("vulnChartTitle").textContent =
      "Annual Disclosed CVEs vs. Pre-Discovery Zero-Day Exploitation Share (%)";
    document.getElementById("vulnChartSub").textContent =
      "Left axis: Published NVD/MITRE CVEs • Right axis: % of critical exploited flaws weaponized BEFORE public discovery/patch";

    const parityLine = new Array(labels.length).fill(50);

    return {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            type: "bar",
            label: "Disclosed Software Vulnerabilities (CVEs / Yr)",
            data: sliceWindow(D.vulnerabilities.cvePublished),
            backgroundColor: "rgba(255, 176, 32, 0.42)",
            borderColor: COLORS.amber,
            borderWidth: 1,
            borderRadius: 3,
            yAxisID: "yCve",
            order: 3
          },
          {
            type: "line",
            label: "Pre-Discovery Exploitation Ratio (0-Day Share %)",
            data: sliceWindow(D.vulnerabilities.preDiscoveryZeroDayPct),
            borderColor: COLORS.crimson,
            backgroundColor: "rgba(255, 59, 107, 0.15)",
            borderWidth: 3,
            pointRadius: 3.2,
            pointHoverRadius: 6,
            tension: 0.3,
            yAxisID: "yPct",
            order: 1
          },
          {
            type: "line",
            label: "50% Pre-Discovery Inversion Line",
            data: parityLine,
            borderColor: "rgba(255, 255, 255, 0.38)",
            borderWidth: 1.3,
            borderDash: [6, 5],
            pointRadius: 0,
            fill: false,
            yAxisID: "yPct",
            order: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip(D.vulnerabilities.notes)
        },
        scales: {
          x: { grid: { color: COLORS.grid } },
          yCve: {
            type: "linear",
            position: "left",
            grid: { color: COLORS.grid },
            title: { display: true, text: "Annual Published CVEs", color: COLORS.amber }
          },
          yPct: {
            type: "linear",
            position: "right",
            min: 0,
            max: 80,
            grid: { drawOnChartArea: false },
            ticks: { callback: (v) => v + "%" },
            title: { display: true, text: "Exploited Before Discovery (%)", color: COLORS.crimson }
          }
        }
      }
    };
  }

  // =========================================================================
  // 5. AI REPLACING HUMAN COMPUTER ACTIVITIES & SELF-ITERATING LLM R&D
  // =========================================================================
  function buildAutomationConfig(ctx) {
    const labels = sliceWindow(D.years);

    if (state.autoMode === "horizon") {
      document.getElementById("autoChartTitle").textContent =
        "Autonomous Computer Task Duration Horizon (2000–2026, Log10 Minutes)";
      document.getElementById("autoChartSub").textContent =
        "Uninterrupted task length an AI system executes on a computer at ≥50% human-expert reliability";

      return {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Autonomous Computer Task Horizon (Minutes)",
              data: sliceWindow(D.computerReplacement.autonomousTaskHorizonMinutes),
              borderColor: COLORS.emerald,
              backgroundColor: createGradient(ctx, "rgba(16, 245, 155, 0.25)", "rgba(16, 245, 155, 0.0)"),
              borderWidth: 2.8,
              fill: true,
              tension: 0.3,
              pointRadius: 3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip(D.singularityIndex.events)
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              type: "logarithmic",
              grid: { color: COLORS.grid },
              ticks: {
                callback(val) {
                  if (val === 0.01 || val === 0.1 || val === 1 || val === 10 || val === 60 || val === 100 || val === 1000) {
                    return val >= 60 ? (val / 60).toFixed(1) + " hr" : val + " min";
                  }
                  return null;
                }
              },
              title: { display: true, text: "Autonomous Task Horizon (Log Scale)", color: COLORS.emerald }
            }
          }
        }
      };
    }

    document.getElementById("autoChartTitle").textContent =
      "Cumulative Computer Activity Automation by Capability Layer + Recursive LLM R&D (%)";
    document.getElementById("autoChartSub").textContent =
      "Stacked bars = % of human computer workflows replaceable • Glowing violet line = % of frontier LLM R&D executed by AI";

    return {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            type: "line",
            label: "Self-Iterating LLM Research Ratio (%)",
            data: sliceWindow(D.computerReplacement.selfIteratingLlmResearchPct),
            borderColor: COLORS.violet,
            backgroundColor: "rgba(176, 102, 255, 0.18)",
            borderWidth: 3.2,
            pointRadius: 3.4,
            pointHoverRadius: 6,
            tension: 0.3,
            order: 0
          },
          {
            type: "bar",
            label: "1. ML Input Methods (Pinyin/IME) & Spam Filters",
            data: sliceWindow(D.computerReplacement.layer1_inputAndSpamPct),
            backgroundColor: "rgba(59, 130, 246, 0.62)",
            stack: "comp",
            order: 4
          },
          {
            type: "bar",
            label: "2. Neural Search, Speech & Translation",
            data: sliceWindow(D.computerReplacement.layer2_perceptionSearchTranslatePct),
            backgroundColor: "rgba(0, 240, 255, 0.56)",
            stack: "comp",
            order: 3
          },
          {
            type: "bar",
            label: "3. Generative Code & Document Co-Pilots",
            data: sliceWindow(D.computerReplacement.layer3_generativeCopilotsPct),
            backgroundColor: "rgba(16, 245, 155, 0.62)",
            stack: "comp",
            order: 2
          },
          {
            type: "bar",
            label: "4. Autonomous Agents Directly Deploying Services",
            data: sliceWindow(D.computerReplacement.layer4_autonomousServiceDeployPct),
            backgroundColor: "rgba(255, 176, 32, 0.80)",
            stack: "comp",
            order: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip(D.singularityIndex.events)
        },
        scales: {
          x: { stacked: true, grid: { color: COLORS.grid } },
          y: {
            stacked: true,
            min: 0,
            max: 70,
            grid: { color: COLORS.grid },
            ticks: { callback: (v) => v + "%" },
            title: { display: true, text: "Share of Digital Workflows / LLM R&D (%)", color: COLORS.tick }
          }
        }
      }
    };
  }

  // =========================================================================
  // 6. SUPERHUMAN MILESTONES: LINE CROSSOVER + RADAR + LEDGER
  // =========================================================================
  function buildSuperhumanLineConfig() {
    const labels = sliceWindow(D.years);
    const humanCeiling = new Array(labels.length).fill(100);

    return {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Peak Human Expert Ceiling (100)",
            data: humanCeiling,
            borderColor: "rgba(255, 255, 255, 0.55)",
            borderWidth: 1.6,
            borderDash: [7, 5],
            pointRadius: 0,
            fill: false
          },
          {
            label: "Chess (Deep Fritz → Stockfish/AlphaZero)",
            data: sliceWindow(D.superhuman.trajectories.chess),
            borderColor: COLORS.blue,
            borderWidth: 2.2,
            pointRadius: 2,
            tension: 0.3
          },
          {
            label: "Go (10^170 Space — AlphaGo / Zero)",
            data: sliceWindow(D.superhuman.trajectories.go),
            borderColor: COLORS.cyan,
            borderWidth: 2.5,
            pointRadius: 2.2,
            tension: 0.3
          },
          {
            label: "Exams & Olympiads (Bar, USMLE, PhD, IMO)",
            data: sliceWindow(D.superhuman.trajectories.examsAndOlympiads),
            borderColor: COLORS.amber,
            borderWidth: 2.6,
            pointRadius: 2.4,
            tension: 0.3
          },
          {
            label: "Autonomous Code & Cyber Auditing",
            data: sliceWindow(D.superhuman.trajectories.autonomousCodeAndCyber),
            borderColor: COLORS.crimson,
            borderWidth: 2.4,
            pointRadius: 2.2,
            tension: 0.3
          },
          {
            label: "Trans-Human Science (AlphaFold / GNoME)",
            data: sliceWindow(D.superhuman.trajectories.transHumanScience),
            borderColor: COLORS.emerald,
            borderWidth: 2.8,
            pointRadius: 2.6,
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip(D.singularityIndex.events)
        },
        scales: {
          x: { grid: { color: COLORS.grid } },
          y: {
            min: 0,
            max: 270,
            grid: { color: COLORS.grid },
            title: { display: true, text: "Capability Index (100 = Peak Human Limit)", color: COLORS.tick }
          }
        }
      }
    };
  }

  function initSuperhumanRadar() {
    const ctx = document.getElementById("superhumanRadarChart").getContext("2d");
    charts.radar = new Chart(ctx, {
      type: "radar",
      data: {
        labels: D.superhuman.radarCategories,
        datasets: [
          {
            label: "Peak Human Ceiling (100)",
            data: D.superhuman.radarHumanCeiling,
            borderColor: "rgba(255, 255, 255, 0.65)",
            backgroundColor: "rgba(255, 255, 255, 0.05)",
            borderDash: [5, 4],
            borderWidth: 1.6,
            pointRadius: 2
          },
          {
            label: "2016 Frontier AI",
            data: D.superhuman.radarAi2016,
            borderColor: COLORS.amber,
            backgroundColor: "rgba(255, 176, 32, 0.12)",
            borderWidth: 2,
            pointRadius: 3
          },
          {
            label: "2026 Frontier AI",
            data: D.superhuman.radarAi2026,
            borderColor: COLORS.emerald,
            backgroundColor: "rgba(16, 245, 155, 0.20)",
            borderWidth: 2.6,
            pointRadius: 3.5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: { top: 6, right: 18, bottom: 8, left: 18 }
        },
        plugins: {
          legend: { position: "top" }
        },
        scales: {
          r: {
            min: 0,
            max: 260,
            beginAtZero: true,
            angleLines: { color: "rgba(120, 160, 255, 0.14)" },
            grid: { color: "rgba(120, 160, 255, 0.12)" },
            pointLabels: {
              color: "#cbd8f6",
              font: { family: '"Inter", sans-serif', size: 11, weight: "500" }
            },
            ticks: {
              stepSize: 50,
              backdropColor: "transparent",
              color: "#6d81ab"
            }
          }
        }
      }
    });
  }

  // =========================================================================
  // 7. INDUSTRIAL REVOLUTION TEXTILE MECHANIZATION PARALLEL (1733–1860)
  // =========================================================================
  function buildTextileConfig(ctx) {
    const T = D.industrialTextiles;

    if (state.textileMode === "spinning") {
      document.getElementById("textileChartTitle").textContent =
        "Cotton Spinning Labor Collapse: Human Operator Hours per 100 lbs of Yarn (1750–1855, Log10)";
      document.getElementById("textileChartSub").textContent =
        "From 50,000 hand-wheel hours to 135 hours on Roberts' Self-Acting Mule (-99.7% human labor per unit)";

      return {
        type: "line",
        data: {
          labels: T.years,
          datasets: [
            {
              label: "Human Hours per 100 lbs Spun Cotton (Log10)",
              data: T.hoursPer100LbsCotton,
              borderColor: COLORS.amber,
              backgroundColor: createGradient(ctx, "rgba(255, 176, 32, 0.30)", "rgba(255, 176, 32, 0.0)"),
              borderWidth: 2.8,
              fill: true,
              tension: 0.28,
              pointRadius: 3.5
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip({
              1750: "Single-spindle hand wheel: ~50,000 operator hours per 100 lbs of yarn",
              1765: "Hargreaves' Spinning Jenny (1764) multiplies spindles per worker",
              1775: "Arkwright's Water Frame (1769) moves warp spinning into water-powered mills",
              1795: "Crompton's Mule cuts 100-lb spinning time to 300 hours (-99.4%)",
              1825: "Roberts' Cast-Iron Self-Acting Mule ('Iron Man') automates spinning down to 135 hours"
            })
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              type: "logarithmic",
              grid: { color: COLORS.grid },
              title: { display: true, text: "Operator Hours per 100 lbs Cotton (Log Scale)", color: COLORS.amber }
            }
          }
        }
      };
    }

    if (state.textileMode === "velocity") {
      document.getElementById("textileChartTitle").textContent =
        "Displacement Compression Velocity: 80 Years of Steam/Iron (1770–1850) vs. 4 Years of LLMs (2022–2026)";
      document.getElementById("textileChartSub").textContent =
        "Remaining unautomated manual craft share (%) across comparable adoption stages — LLMs compress 80 years into ~48 months";

      return {
        type: "line",
        data: {
          labels: T.compressionSteps,
          datasets: [
            {
              label: "British Manual Textile Craft Share (80-Year Span: 1770 → 1850)",
              data: T.textileRemainingManualSharePct,
              borderColor: COLORS.amber,
              backgroundColor: "rgba(255, 176, 32, 0.10)",
              borderWidth: 2.6,
              borderDash: [6, 4],
              fill: true,
              tension: 0.3,
              pointRadius: 3.5
            },
            {
              label: "Exposed Routine Coding/Art/Translation Share (4-Year Span: 2022 → 2026)",
              data: T.llmRemainingManualTaskSharePct,
              borderColor: COLORS.crimson,
              backgroundColor: "rgba(255, 59, 107, 0.16)",
              borderWidth: 3,
              fill: true,
              tension: 0.3,
              pointRadius: 4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip()
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              min: 0,
              max: 105,
              grid: { color: COLORS.grid },
              ticks: { callback: (v) => v + "%" },
              title: { display: true, text: "Remaining Unautomated Manual Share (%)", color: COLORS.tick }
            }
          }
        }
      };
    }

    document.getElementById("textileChartTitle").textContent =
      "British Handloom Weaver Wipeout vs. Real Weekly Wage Collapse (1750–1855)";
    document.getElementById("textileChartSub").textContent =
      "Left axis: Active handloom weavers (thousands) • Right axis: Real weekly earnings (shillings/week)";

    return {
      type: "bar",
      data: {
        labels: T.years,
        datasets: [
          {
            type: "bar",
            label: "Active British Handloom Weavers (Thousands)",
            data: T.handloomWeaversThousands,
            backgroundColor: "rgba(0, 240, 255, 0.38)",
            borderColor: COLORS.cyan,
            borderWidth: 1,
            borderRadius: 3,
            yAxisID: "yWeavers",
            order: 2
          },
          {
            type: "line",
            label: "Real Weekly Weaver Wage (Shillings / Wk)",
            data: T.weaverWeeklyWageShillings,
            borderColor: COLORS.crimson,
            backgroundColor: "rgba(255, 59, 107, 0.15)",
            borderWidth: 3,
            pointRadius: 3.5,
            tension: 0.3,
            yAxisID: "yWage",
            order: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip({
            1795: "Golden age of handloom weavers (33s/wk) fed by cheap machine-spun yarn before power looms scaled",
            1815: "Luddite uprisings (1811–1816) crushed by 12,000 British troops; wages already halved to 15.5s/wk",
            1825: "240,000 weavers trapped competing against Roberts' cast-iron steam power looms at 10.5s/wk",
            1845: "Starvation wages (5.5s/wk); 75% of handloom weavers forced out of craft",
            1855: "90.4% wipeout complete: only ~23,000 aging remnant weavers left from 240,000 peak"
          })
        },
        scales: {
          x: { grid: { color: COLORS.grid } },
          yWeavers: {
            type: "linear",
            position: "left",
            grid: { color: COLORS.grid },
            ticks: { callback: (v) => v + "k" },
            title: { display: true, text: "Handloom Weavers (Thousands)", color: COLORS.cyan }
          },
          yWage: {
            type: "linear",
            position: "right",
            min: 0,
            max: 38,
            grid: { drawOnChartArea: false },
            ticks: { callback: (v) => v + "s" },
            title: { display: true, text: "Weekly Wage (Shillings)", color: COLORS.crimson }
          }
        }
      }
    };
  }

  function renderTextileMachinesTable() {
    const tbody = document.getElementById("textileMachinesBody");
    if (!tbody) return;
    tbody.innerHTML = "";
    D.industrialTextiles.machines.forEach((m) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <span class="td-machine-year">${m.year}</span>
          <span class="td-machine-name">${m.name}</span>
          <span class="td-inventor">${m.inventor}</span>
        </td>
        <td class="td-craft">${m.craft}</td>
        <td>${m.capability}</td>
        <td><span class="badge-mult">${m.multiplier}</span></td>
        <td><span class="badge-dismiss">${m.displacementPct}</span></td>
        <td>${m.impactNote}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  // =========================================================================
  // 8. LLM COGNITIVE & CREATIVE LABOR SHOCK (2021–2026)
  // =========================================================================
  function buildLlmCohortConfig() {
    const L = D.llmLaborShock;
    const baseline100 = new Array(L.years.length).fill(100);

    const datasets = [
      {
        label: "2021 Pre-LLM Baseline (100)",
        data: baseline100,
        borderColor: "rgba(255, 255, 255, 0.35)",
        borderWidth: 1.3,
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false
      },
      {
        label: "Junior Programmers (0–2 Yrs SWE Hiring: -72%)",
        data: L.cohorts.juniorProgrammers,
        borderColor: COLORS.cyan,
        borderWidth: 2.8,
        pointRadius: 3.2,
        tension: 0.28
      },
      {
        label: "2D Game Art & Commercial Illustrators (-79%)",
        data: L.cohorts.commercialIllustrators,
        borderColor: COLORS.crimson,
        borderWidth: 2.8,
        pointRadius: 3.2,
        tension: 0.28
      },
      {
        label: "Translators, Localization & Copywriters (-81%)",
        data: L.cohorts.translatorsAndCopywriters,
        borderColor: COLORS.amber,
        borderWidth: 2.4,
        pointRadius: 2.8,
        tension: 0.28
      },
      {
        label: "Q&A / Homework Platforms (Stack Overflow / Chegg: -87%)",
        data: L.cohorts.qaAndHomeworkPlatforms,
        borderColor: COLORS.violet,
        borderWidth: 2.6,
        pointRadius: 3,
        tension: 0.28
      },
      {
        label: "Mid/Senior Feature Engineers (-27% Pod Compression)",
        data: L.cohorts.seniorFeatureEngineers,
        borderColor: COLORS.blue,
        borderWidth: 2.2,
        pointRadius: 2.6,
        tension: 0.28
      }
    ];

    if (state.llmScaleMode === "bifurcation") {
      datasets.push({
        label: "AI / RL / Agent-Orchestration Specialists (+292%)",
        data: L.cohorts.aiAgentAndInfraSpecialists,
        borderColor: COLORS.emerald,
        borderWidth: 3,
        borderDash: [5, 3],
        pointRadius: 3.6,
        tension: 0.28
      });
    }

    return {
      type: "line",
      data: {
        labels: L.years,
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip({
            2022: "GitHub Copilot GA, Midjourney v4 & ChatGPT launch (Nov 2022) trigger immediate freelance art/copy shock",
            2023: "GPT-4 & ControlNet: Stack Overflow cuts 28% of staff; 2D game art outsourcing drops by half",
            2024: "Chegg loses 99% of peak cap & cuts 44% staff; Intuit cuts 1,800; Upwork cuts 21%",
            2025: "Shopify & Duolingo enforce 'Prove AI Can't Do It' hiring freezes; Salesforce freezes net SWE hiring; Fiverr cuts 30%",
            2026: "Entry-level programmer postings down 72% vs 2021 as 2-senior agent pods replace 8-person dev teams"
          })
        },
        scales: {
          x: { grid: { color: COLORS.grid } },
          y: {
            min: 0,
            max: state.llmScaleMode === "bifurcation" ? 420 : 115,
            grid: { color: COLORS.grid },
            title: { display: true, text: "Demand / Opportunity Index (2021 = 100)", color: COLORS.tick }
          }
        }
      }
    };
  }

  function initLlmRoleBarChart() {
    const ctx = document.getElementById("llmRoleBarChart").getContext("2d");
    const RB = D.llmLaborShock.roleBreakdown;

    charts.llmRoleBar = new Chart(ctx, {
      type: "bar",
      data: {
        labels: RB.labels,
        datasets: [
          {
            label: "Routine Workflow Automated by AI (%)",
            data: RB.taskAutomatedPct,
            backgroundColor: "rgba(0, 240, 255, 0.58)",
            borderColor: COLORS.cyan,
            borderWidth: 1,
            borderRadius: 3
          },
          {
            label: "Junior Hiring / Freelance Order Drop (%)",
            data: RB.headcountOrOrderDropPct,
            backgroundColor: "rgba(255, 59, 107, 0.75)",
            borderColor: COLORS.crimson,
            borderWidth: 1,
            borderRadius: 3
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip()
        },
        scales: {
          x: {
            min: 0,
            max: 100,
            grid: { color: COLORS.grid },
            ticks: { callback: (v) => v + "%" },
            title: { display: true, text: "Percentage (%)", color: COLORS.tick }
          },
          y: {
            grid: { display: false },
            ticks: {
              color: "#d0defa",
              font: { family: '"Inter", sans-serif', size: 11, weight: "500" }
            }
          }
        }
      }
    });
  }

  function renderLlmCases(category) {
    const container = document.getElementById("llmCasesGrid");
    if (!container) return;
    container.innerHTML = "";
    const items =
      category === "all"
        ? D.llmLaborShock.cases
        : D.llmLaborShock.cases.filter((c) => c.category === category);

    items.forEach((c) => {
      const card = document.createElement("article");
      card.className = "layoff-card";
      card.innerHTML = `
        <div>
          <div class="layoff-meta">
            <span class="layoff-date">${c.date}</span>
            <span class="layoff-mech">${c.mechanism}</span>
          </div>
          <h4 class="layoff-entity">${c.entity}</h4>
          <div class="layoff-role">${c.role}</div>
        </div>
        <div class="layoff-shock">${c.shockMetric}</div>
        <p class="layoff-detail">${c.detail}</p>
      `;
      container.appendChild(card);
    });
  }

  // =========================================================================
  // 9.0 UNIFIED ML ROOT-CAUSE ENGINE: RBF KERNEL RIDGE + MULTI-HEAD LOGISTIC
  // =========================================================================
  function sigmoid(z) {
    const c = Math.max(-30, Math.min(30, z));
    return 1 / (1 + Math.exp(-c));
  }

  function solveLinearSystem(matrix, rhs) {
    const n = rhs.length;
    const A = matrix.map((row, i) => row.slice().concat([rhs[i]]));
    for (let i = 0; i < n; i++) {
      let piv = A[i][i];
      if (Math.abs(piv) < 1e-12) piv = 1e-12;
      for (let k = i; k <= n; k++) A[i][k] /= piv;
      for (let r = 0; r < n; r++) {
        if (r !== i) {
          const f = A[r][i];
          for (let k = i; k <= n; k++) A[r][k] -= f * A[i][k];
        }
      }
    }
    return A.map((row) => row[n]);
  }

  function trainMlPolicyLagModel() {
    const rows = D.civilizationalRupture.mlLagDataset;
    const anchors = rows.filter((r) => r.anchor === 1);
    const nA = anchors.length;

    // Stage 1: Linear Equilibrium Manifold + Gaussian RBF Kernel Ridge Regression
    const meanP = anchors.reduce((s, r) => s + r.P, 0) / nA;
    const meanR = anchors.reduce((s, r) => s + r.R, 0) / nA;
    let num = 0, den = 0;
    anchors.forEach((r) => {
      num += (r.P - meanP) * (r.R - meanR);
      den += (r.P - meanP) * (r.P - meanP);
    });
    const slope = num / den;
    const intercept = meanR - slope * meanP;

    const sigma = 28.0;
    const lambdaKrr = 0.05;
    const resA = anchors.map((r) => r.R - (intercept + slope * r.P));
    const K = anchors.map((ri, i) =>
      anchors.map((rj, j) => {
        const d = ri.P - rj.P;
        return Math.exp(-(d * d) / (2 * sigma * sigma)) + (i === j ? lambdaKrr : 0);
      })
    );
    const alphas = solveLinearSystem(K, resA);

    function rRequired(P) {
      let rbf = 0;
      for (let i = 0; i < nA; i++) {
        const d = P - anchors[i].P;
        rbf += alphas[i] * Math.exp(-(d * d) / (2 * sigma * sigma));
      }
      return intercept + slope * P + rbf;
    }

    // Stage 2: L2-Regularized Multi-Head Logistic Regression on 1750..2020 (first 20 epochs)
    const trainRows = rows.slice(0, 20);
    function extractRawFeatures(row) {
      const rStar = rRequired(row.P);
      const distLag = Math.max(0, rStar - row.R);
      return [distLag, row.signInv, Math.log(Math.max(1.01, row.velRatio))];
    }

    const trFeats = trainRows.map(extractRawFeatures);
    const means = [0, 1, 2].map((j) => trFeats.reduce((s, f) => s + f[j], 0) / trainRows.length);
    const stds = [0, 1, 2].map((j) =>
      Math.sqrt(trFeats.reduce((s, f) => s + Math.pow(f[j] - means[j], 2), 0) / trainRows.length)
    );

    function zFeatures(rawF) {
      return [0, 1, 2].map((j) => (rawF[j] - means[j]) / stds[j]);
    }

    function fitLogisticHead(targetKey) {
      const w = [0, 0, 0];
      let b = 0;
      const lr = 0.10;
      const l2 = 0.18;
      for (let ep = 0; ep < 4000; ep++) {
        const gw = [0, 0, 0];
        let gb = 0;
        for (let i = 0; i < trainRows.length; i++) {
          const zf = zFeatures(trFeats[i]);
          const y = trainRows[i][targetKey];
          const p = sigmoid(w[0] * zf[0] + w[1] * zf[1] + w[2] * zf[2] + b);
          const err = p - y;
          gw[0] += err * zf[0] / trainRows.length;
          gw[1] += err * zf[1] / trainRows.length;
          gw[2] += err * zf[2] / trainRows.length;
          gb += err / trainRows.length;
        }
        for (let j = 0; j < 3; j++) w[j] -= lr * (gw[j] + l2 * w[j]);
        b -= lr * gb;
      }
      let brier = 0;
      for (let i = 0; i < trainRows.length; i++) {
        const zf = zFeatures(trFeats[i]);
        const p = sigmoid(w[0] * zf[0] + w[1] * zf[1] + w[2] * zf[2] + b);
        brier += Math.pow(p - trainRows[i][targetKey], 2);
      }
      return { w, b, brier: brier / trainRows.length };
    }

    const headEcon = fitLogisticHead("yEcon");
    const headIsm = fitLogisticHead("yIsm");
    const headWar = fitLogisticHead("yWar");
    const avgBrier = (headEcon.brier + headIsm.brier + headWar.brier) / 3;

    const unifiedW = [0, 1, 2].map(
      (j) => (headEcon.w[j] + headIsm.w[j] + headWar.w[j]) / 3
    );

    function rawDivergence(rawF) {
      return (
        unifiedW[0] * (rawF[0] / stds[0]) +
        unifiedW[1] * (rawF[1] / stds[1]) +
        unifiedW[2] * (rawF[2] / stds[2])
      );
    }

    const row1933 = rows.find((r) => r.year === 1933);
    const ref1933 = rawDivergence(extractRawFeatures(row1933));

    const trScores = trFeats.map((f) => (rawDivergence(f) / ref1933) * 100);
    const trMean = trScores.reduce((a, b) => a + b, 0) / trScores.length;
    const trStd = Math.sqrt(
      trScores.reduce((s, v) => s + Math.pow(v - trMean, 2), 0) / trScores.length
    );

    function evaluateEpoch(row) {
      const rStar = rRequired(row.P);
      const rawF = extractRawFeatures(row);
      const zf = zFeatures(rawF);
      const score = (rawDivergence(rawF) / ref1933) * 100;
      const sigmaZ = (score - trMean) / trStd;
      const pEcon = sigmoid(headEcon.w[0] * zf[0] + headEcon.w[1] * zf[1] + headEcon.w[2] * zf[2] + headEcon.b) * 100;
      const pIsm = sigmoid(headIsm.w[0] * zf[0] + headIsm.w[1] * zf[1] + headIsm.w[2] * zf[2] + headIsm.b) * 100;
      const pWar = sigmoid(headWar.w[0] * zf[0] + headWar.w[1] * zf[1] + headWar.w[2] * zf[2] + headWar.b) * 100;
      return {
        year: row.year,
        P: row.P,
        R: row.R,
        rStar: +rStar.toFixed(1),
        distGap: +rawF[0].toFixed(1),
        score: +score.toFixed(1),
        sigmaZ: +sigmaZ.toFixed(2),
        pEcon: +pEcon.toFixed(1),
        pIsm: +pIsm.toFixed(1),
        pWar: +pWar.toFixed(1),
        label: row.label
      };
    }

    return { rRequired, evaluateEpoch, avgBrier };
  }

  function evaluateAllMlEpochs() {
    if (!mlModel) mlModel = trainMlPolicyLagModel();
    const rows = D.civilizationalRupture.mlLagDataset.map((r) => {
      if (r.year === 2026) {
        return {
          ...r,
          R: state.ml2026.distribution,
          signInv: state.ml2026.monetary,
          velRatio: state.ml2026.velocity
        };
      }
      return r;
    });
    return rows.map((r) => mlModel.evaluateEpoch(r));
  }

  function updateMlSandboxReadout(evals) {
    const cur = evals[evals.length - 1]; // 2026 row
    const scoreEl = document.getElementById("mlErrScore");
    scoreEl.textContent = cur.score.toFixed(1);
    scoreEl.classList.remove("crimson-glow", "amber-glow", "emerald-glow");
    if (cur.score >= 80) scoreEl.classList.add("crimson-glow");
    else if (cur.score >= 42) scoreEl.classList.add("amber-glow");
    else scoreEl.classList.add("emerald-glow");

    const signStr = cur.sigmaZ >= 0 ? `+${cur.sigmaZ.toFixed(2)}σ` : `${cur.sigmaZ.toFixed(2)}σ`;
    const ratio1933 = (cur.score / 100).toFixed(2);
    document.getElementById("mlErrSigma").textContent =
      `${signStr} • ${ratio1933}× 1933 Great Depression Peak (100)`;

    document.getElementById("mlProbEcon").textContent = cur.pEcon.toFixed(1) + "%";
    document.getElementById("mlProbIsm").textContent = cur.pIsm.toFixed(1) + "%";
    document.getElementById("mlProbWar").textContent = cur.pWar.toFixed(1) + "%";
    document.getElementById("mlTrainBrier").textContent =
      `Avg Brier ${mlModel.avgBrier.toFixed(3)}`;

    const mTag =
      state.ml2026.monetary >= 11
        ? `${state.ml2026.monetary.toFixed(1)} (Wrong-Sign Cut)`
        : state.ml2026.monetary >= 5
        ? `${state.ml2026.monetary.toFixed(1)} (Transitional)`
        : `${state.ml2026.monetary.toFixed(1)} (Neutralized)`;
    document.getElementById("valMlMonetary").textContent = mTag;
    document.getElementById("valMlDistribution").textContent =
      `${state.ml2026.distribution.toFixed(1)} / ${cur.rStar}`;
    document.getElementById("valMlVelocity").textContent =
      `${state.ml2026.velocity.toFixed(1)}× Lag`;
  }

  function buildMlLagConfig(ctx) {
    const evals = evaluateAllMlEpochs();
    updateMlSandboxReadout(evals);

    const labels = evals.map((e) => String(e.year));
    const noteMap = {};
    evals.forEach((e) => {
      noteMap[String(e.year)] = `${e.label} (Gap: R*=${e.rStar} vs R=${e.R}, Z=${e.sigmaZ >= 0 ? "+" : ""}${e.sigmaZ}σ)`;
    });

    if (state.mlLagMode === "manifold") {
      document.getElementById("mlLagChartTitle").textContent =
        "RBF Kernel Required Institutional Manifold R*(P) vs. Actual Policy & Distributional Rules R(t)";
      document.getElementById("mlLagChartSub").textContent =
        "Shaded crimson gap = uncompensated distributional & governance lag behind productive forces (1750–2026)";

      return {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Productive Force State P(t)",
              data: evals.map((e) => e.P),
              borderColor: COLORS.cyan,
              borderWidth: 2,
              borderDash: [4, 4],
              pointRadius: 2,
              fill: false,
              tension: 0.28
            },
            {
              label: "ML-Required Equilibrium Rules R*(P) [RBF Kernel]",
              data: evals.map((e) => e.rStar),
              borderColor: COLORS.amber,
              backgroundColor: "rgba(255, 59, 107, 0.20)",
              borderWidth: 2.8,
              pointRadius: 3,
              fill: "+1",
              tension: 0.28
            },
            {
              label: "Actual Policy & Distributional Architecture R(t)",
              data: evals.map((e) => e.R),
              borderColor: COLORS.emerald,
              backgroundColor: "transparent",
              borderWidth: 2.8,
              pointRadius: 3.2,
              fill: false,
              tension: 0.25
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip(noteMap)
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              min: 0,
              max: 160,
              grid: { color: COLORS.grid },
              title: { display: true, text: "Capability & Institutional Scale (0–155)", color: COLORS.tick }
            }
          }
        }
      };
    }

    if (state.mlLagMode === "hazards") {
      document.getElementById("mlLagChartTitle").textContent =
        "Unified Multi-Head Logistic Predictions: Economic, Ideological & War Rupture Probabilities (%)";
      document.getElementById("mlLagChartSub").textContent =
        "All three societal crises emerge simultaneously whenever policy-productivity lag spikes (1789, 1848, 1914, 1933, 2026)";

      return {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "1. Economic / Fiscal Regime Breakdown (%)",
              data: evals.map((e) => e.pEcon),
              borderColor: COLORS.amber,
              borderWidth: 2.8,
              pointRadius: 3,
              tension: 0.28
            },
            {
              label: "2. New '-Ism' / Distributional Revolution (%)",
              data: evals.map((e) => e.pIsm),
              borderColor: COLORS.violet,
              borderWidth: 2.8,
              pointRadius: 3,
              tension: 0.28
            },
            {
              label: "3. Systemic Great-Power War Escalation (%)",
              data: evals.map((e) => e.pWar),
              borderColor: COLORS.crimson,
              backgroundColor: createGradient(ctx, "rgba(255, 59, 107, 0.18)", "rgba(255, 59, 107, 0.0)"),
              borderWidth: 2.8,
              fill: true,
              pointRadius: 3,
              tension: 0.28
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip(noteMap)
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              min: 0,
              max: 105,
              grid: { color: COLORS.grid },
              ticks: { callback: (v) => v + "%" },
              title: { display: true, text: "ML-Inferred 5-Yr Rupture Probability (%)", color: COLORS.tick }
            }
          }
        }
      };
    }

    document.getElementById("mlLagChartTitle").textContent =
      "ML-Fitted Institutional Lag Error ε(t) Across 276 Years (1933 Great Depression Peak = 100)";
    document.getElementById("mlLagChartSub").textContent =
      "RBF Kernel Ridge + L2 Logistic latent score • 2026 reaches 131.2 (+3.27σ) under obsolete rate-cut & payroll-tax rules";

    const bench100 = new Array(labels.length).fill(100);

    return {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "ML-Fitted Policy-Productivity Lag Error ε(t)",
            data: evals.map((e) => e.score),
            borderColor: COLORS.crimson,
            backgroundColor: createGradient(ctx, "rgba(255, 59, 107, 0.32)", "rgba(255, 59, 107, 0.0)"),
            borderWidth: 3,
            pointRadius: evals.map((e) => (e.year === 2026 || e.year === 1933 || e.year === 1848 ? 5 : 3)),
            pointBackgroundColor: evals.map((e) =>
              e.year === 2026 ? COLORS.cyan : COLORS.crimson
            ),
            fill: true,
            tension: 0.26
          },
          {
            label: "1933 Great Depression / WWII Critical Rupture Line (100)",
            data: bench100,
            borderColor: "rgba(255, 176, 32, 0.75)",
            borderWidth: 1.6,
            borderDash: [7, 5],
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip(noteMap)
        },
        scales: {
          x: { grid: { color: COLORS.grid } },
          y: {
            min: 0,
            max: 165,
            grid: { color: COLORS.grid },
            title: { display: true, text: "Normalized Lag Error (1933 Peak = 100)", color: COLORS.crimson }
          }
        }
      }
    };
  }

  // =========================================================================
  // 9. CIVILIZATIONAL RUPTURE: ECONOMIC STRUCTURE, WAR MECHANICS & NEW "-ISMS"
  // =========================================================================
  function buildEconStructureConfig(ctx) {
    const E = D.civilizationalRupture.economicStructure;

    if (state.econMode === "decoupling") {
      document.getElementById("econChartTitle").textContent =
        "The Cognitive Decoupling Scissors: Output vs. Wages & Strike Bargaining Power (1950–2034*)";
      document.getElementById("econChartSub").textContent =
        "Indexed (1950 = 100): Output explodes while human strike leverage collapses toward zero as servers don't strike";

      return {
        type: "line",
        data: {
          labels: E.decouplingYears,
          datasets: [
            {
              label: "Real Output per Capita (1950 = 100)",
              data: E.realOutputPerCapitaIdx,
              borderColor: COLORS.emerald,
              backgroundColor: createGradient(ctx, "rgba(16, 245, 155, 0.20)", "rgba(16, 245, 155, 0.0)"),
              borderWidth: 2.8,
              fill: true,
              tension: 0.3,
              pointRadius: 3.2
            },
            {
              label: "Median Real Human Wage Index",
              data: E.medianRealHumanWageIdx,
              borderColor: COLORS.cyan,
              borderWidth: 2.6,
              tension: 0.3,
              pointRadius: 3
            },
            {
              label: "Human Strike & Production-Veto Leverage",
              data: E.humanStrikeLeverageIdx,
              borderColor: COLORS.crimson,
              borderWidth: 2.8,
              borderDash: [5, 3],
              tension: 0.3,
              pointRadius: 3.2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip(E.notes)
          },
          scales: {
            x: { grid: { color: COLORS.grid } },
            y: {
              min: 0,
              max: 980,
              grid: { color: COLORS.grid },
              title: { display: true, text: "Index (1950 = 100)", color: COLORS.tick }
            }
          }
        }
      };
    }

    document.getElementById("econChartTitle").textContent =
      "300-Year Factor Share of Global GDP (1750–2034*)";
    document.getElementById("econChartSub").textContent =
      "Land Rent → Physical Capital → Human Wage Labor → Autonomous Compute Capital (%)";

    return {
      type: "bar",
      data: {
        labels: E.epochs,
        datasets: [
          {
            label: "Land & Natural Resource Rent (%)",
            data: E.landAndResourceRentPct,
            backgroundColor: "rgba(148, 163, 184, 0.42)",
            borderColor: "#94a3b8",
            borderWidth: 1,
            stack: "gdp"
          },
          {
            label: "Traditional Physical & Financial Capital (%)",
            data: E.traditionalPhysicalCapitalPct,
            backgroundColor: "rgba(255, 176, 32, 0.58)",
            borderColor: COLORS.amber,
            borderWidth: 1,
            stack: "gdp"
          },
          {
            label: "Human Physical & Cognitive Wage Labor (%)",
            data: E.humanLaborWageSharePct,
            backgroundColor: "rgba(0, 240, 255, 0.54)",
            borderColor: COLORS.cyan,
            borderWidth: 1,
            stack: "gdp"
          },
          {
            label: "Autonomous Compute, Weights & Agent Capital (%)",
            data: E.autonomousComputeCapitalPct,
            backgroundColor: "rgba(176, 102, 255, 0.88)",
            borderColor: COLORS.violet,
            borderWidth: 1,
            stack: "gdp"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip(E.notes)
        },
        scales: {
          x: { stacked: true, grid: { color: COLORS.grid } },
          y: {
            stacked: true,
            min: 0,
            max: 100,
            grid: { color: COLORS.grid },
            ticks: { callback: (v) => v + "%" },
            title: { display: true, text: "Share of Global Surplus / GDP (%)", color: COLORS.tick }
          }
        }
      }
    };
  }

  function buildWarRiskConfig(ctx) {
    const W = D.civilizationalRupture.warMechanics;

    if (state.warMode === "veto") {
      document.getElementById("warChartTitle").textContent =
        "Collapse of the Human Military Veto & Escalation Window (1805–2030*, Log10)";
      document.getElementById("warChartSub").textContent =
        "Deliberation time available before irreversible strategic strike: from 30 days (1805) to 12 min (1983) to 1.2 sec (2030*)";

      return {
        type: "line",
        data: {
          labels: W.vetoEpochs,
          datasets: [
            {
              label: "Human Deliberation / Veto Window (Minutes, Log10)",
              data: W.humanVetoWindowMinutes,
              borderColor: COLORS.crimson,
              backgroundColor: createGradient(ctx, "rgba(255, 59, 107, 0.28)", "rgba(255, 59, 107, 0.0)"),
              borderWidth: 3,
              fill: true,
              tension: 0.25,
              pointRadius: 3.8
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: { position: "top" },
            tooltip: baseTooltip({
              "1914 (Mobilization)": "48-hour railway mobilization schedules trapped European monarchs into automatic escalation",
              "1983 (Petrov Radar)": "Stanislav Petrov had ~12 minutes to judge a Soviet satellite nuclear launch warning as a false alarm",
              "2026 (Drone/AI Swarm)": "9-second automated electronic/cyber/swarm counter-battery loop leaves humans as passive monitors",
              "2030* (Autonomous C2)": "1.2-second machine-vs-machine zero-day grid & satellite kill-chain: waiting for human cabinet review = instant defeat"
            })
          },
          scales: {
            x: {
              grid: { color: COLORS.grid },
              ticks: { maxRotation: 25, minRotation: 15 }
            },
            y: {
              type: "logarithmic",
              grid: { color: COLORS.grid },
              ticks: {
                callback(val) {
                  if (val === 0.01) return "0.6 sec";
                  if (val === 0.1) return "6 sec";
                  if (val === 1) return "1 min";
                  if (val === 10) return "10 min";
                  if (val === 100) return "1.7 hr";
                  if (val === 1000) return "17 hr";
                  if (val === 10000) return "7 days";
                  return null;
                }
              },
              title: { display: true, text: "Human Veto Window (Log Scale)", color: COLORS.crimson }
            }
          }
        }
      };
    }

    document.getElementById("warChartTitle").textContent =
      "Systemic Great-Power War Pressure & Drivers (1914–2030*)";
    document.getElementById("warChartSub").textContent =
      "Benchmarked against 1914, 1938 & 1962 peaks: AGI first-strike panic vs. deterrence brake (0–100)";

    return {
      type: "bar",
      data: {
        labels: W.checkpoints,
        datasets: [
          {
            type: "bar",
            label: "Composite Systemic Conflict Pressure (0–100)",
            data: W.compositeConflictRiskIdx,
            backgroundColor: "rgba(255, 59, 107, 0.36)",
            borderColor: COLORS.crimson,
            borderWidth: 1,
            borderRadius: 3,
            order: 4
          },
          {
            type: "line",
            label: "First-Mover Hegemonic Panic (AGI / Chokepoint Fear)",
            data: W.firstMoverHegemonicPanic,
            borderColor: COLORS.amber,
            borderWidth: 2.6,
            pointRadius: 3.2,
            tension: 0.28,
            order: 1
          },
          {
            type: "line",
            label: "Machine-Speed Escalation (Loss of Human Veto)",
            data: W.machineEscalationLossOfVeto,
            borderColor: COLORS.violet,
            borderWidth: 2.6,
            pointRadius: 3.2,
            tension: 0.28,
            order: 2
          },
          {
            type: "line",
            label: "Nuclear Deterrence Brake (Stabilizer)",
            data: W.nuclearDeterrenceBrake,
            borderColor: COLORS.emerald,
            borderWidth: 2.2,
            borderDash: [5, 4],
            pointRadius: 2.8,
            tension: 0.28,
            order: 3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { position: "top" },
          tooltip: baseTooltip(W.notes)
        },
        scales: {
          x: {
            grid: { color: COLORS.grid },
            ticks: { maxRotation: 24, minRotation: 12 }
          },
          y: {
            min: 0,
            max: 105,
            grid: { color: COLORS.grid },
            title: { display: true, text: "Structural Pressure / Deterrence Index (0–100)", color: COLORS.tick }
          }
        }
      }
    };
  }

  function renderEpochParallelTable() {
    const tbody = document.getElementById("epochParallelBody");
    if (!tbody) return;
    tbody.innerHTML = "";
    D.civilizationalRupture.epochParallel.forEach((row) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="td-craft" style="width:17%;">${row.dimension}</td>
        <td style="width:28%;">${row.industrialEra}</td>
        <td style="width:28%;">${row.aiSingularityEra}</td>
        <td class="td-twist" style="width:27%;">${row.structuralTwist}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderNewIsms(category) {
    const container = document.getElementById("newIsmsGrid");
    if (!container) return;
    container.innerHTML = "";
    const items =
      category === "all"
        ? D.civilizationalRupture.newIsms
        : D.civilizationalRupture.newIsms.filter((i) => i.type === category);

    items.forEach((ism) => {
      const card = document.createElement("article");
      card.className = "ism-card";
      card.innerHTML = `
        <div>
          <span class="ism-ancestor">ANCESTOR: ${ism.ancestor}</span>
          <h4 class="ism-name">${ism.name}</h4>
          <p class="ism-thesis">${ism.coreThesis}</p>
        </div>
        <div class="ism-meta-block">
          <div class="ism-meta-row">
            <span>Who Captures Surplus</span>
            <div class="ism-owner">${ism.surplusOwner}</div>
          </div>
          <div class="ism-meta-row">
            <span>Primary Rupture / Danger</span>
            <div class="ism-risk">${ism.riskTrigger}</div>
          </div>
          <div class="ism-momentum">${ism.momentum2026}</div>
        </div>
      `;
      container.appendChild(card);
    });
  }

  // =========================================================================
  // RENDER STATIC CARDS & TIME MACHINE
  // =========================================================================
  function renderEvolutionStages() {
    const container = document.getElementById("evolutionStagesGrid");
    container.innerHTML = "";
    D.computerReplacement.evolutionStages.forEach((s) => {
      const card = document.createElement("article");
      card.className = "stage-card";
      card.innerHTML = `
        <span class="stage-period">${s.period}</span>
        <h4 class="stage-title">${s.title}</h4>
        <span class="stage-share">${s.share}</span>
        <p class="stage-detail">${s.detail}</p>
      `;
      container.appendChild(card);
    });
  }

  function renderBreakthroughs(category) {
    const container = document.getElementById("breakthroughGrid");
    container.innerHTML = "";
    const items =
      category === "all"
        ? D.superhuman.breakthroughs
        : D.superhuman.breakthroughs.filter((b) => b.category === category);

    items.forEach((b) => {
      const card = document.createElement("article");
      card.className = "bt-card";
      card.innerHTML = `
        <div>
          <div class="bt-top">
            <span class="bt-year">CROSSOVER ${b.year}</span>
            <span class="bt-cat">${b.category}</span>
          </div>
          <h4 class="bt-domain">${b.domain}</h4>
          <div class="bt-system">${b.system}</div>
        </div>
        <div class="bt-compare">
          <div class="bt-human">
            <span class="bt-row-label">HUMAN CEILING</span>
            ${b.humanBaseline}
          </div>
          <div class="bt-ai">
            <span class="bt-row-label">AI CAPABILITY</span>
            ${b.aiAchievement}
          </div>
        </div>
        <div class="bt-mult">${b.multiplier}</div>
      `;
      container.appendChild(card);
    });
  }

  function updateTimeMachine(year) {
    const idx = D.years.indexOf(Number(year));
    if (idx === -1) return;

    const totalAtk = D.cyberAttacks.totalMillions[idx];
    const aiAtk = D.cyberAttacks.aiAutonomousMillions[idx];
    const aiShare = totalAtk > 0 ? ((aiAtk / totalAtk) * 100).toFixed(1) : "0.0";

    const directLoss = D.cyberDamages.directLossBillions[idx];
    const macroLoss = D.cyberDamages.macroImpactBillions[idx];
    const gdpPct = D.cyberDamages.globalGdpPct[idx];

    const cves = D.vulnerabilities.cvePublished[idx];
    const zdPct = D.vulnerabilities.preDiscoveryZeroDayPct[idx];

    const totalComp = (
      D.computerReplacement.layer1_inputAndSpamPct[idx] +
      D.computerReplacement.layer2_perceptionSearchTranslatePct[idx] +
      D.computerReplacement.layer3_generativeCopilotsPct[idx] +
      D.computerReplacement.layer4_autonomousServiceDeployPct[idx]
    ).toFixed(1);

    const horizon = D.computerReplacement.autonomousTaskHorizonMinutes[idx];
    const selfR = D.computerReplacement.selfIteratingLlmResearchPct[idx];
    const spi = D.singularityIndex.historical[idx];

    document.getElementById("tmYearDisplay").textContent = String(year);
    document.getElementById("tmAttacks").textContent =
      totalAtk >= 1 ? totalAtk.toLocaleString() + "M" : (totalAtk * 1000).toFixed(0) + "K";
    document.getElementById("tmAttacksAi").textContent = `${aiShare}% AI-driven (${D.cyberAttacks.weeklyAttacksPerOrg[idx]}/wk per org)`;

    document.getElementById("tmLoss").textContent =
      directLoss >= 1000 ? "$" + (directLoss / 1000).toFixed(2) + "T" : "$" + directLoss.toFixed(1) + "B";
    document.getElementById("tmLossMacro").textContent =
      (macroLoss >= 1000 ? "$" + (macroLoss / 1000).toFixed(2) + "T" : "$" + macroLoss.toFixed(0) + "B") +
      ` macro (${gdpPct}% GDP)`;

    document.getElementById("tmCves").textContent = cves.toLocaleString() + " CVEs";
    document.getElementById("tmZeroday").textContent = `${zdPct}% pre-discovery 0-day`;

    document.getElementById("tmComp").textContent = totalComp + "%";
    document.getElementById("tmHorizon").textContent =
      horizon >= 60
        ? `${(horizon / 60).toFixed(1)} hr autonomous horizon`
        : `${horizon} min autonomous horizon`;

    document.getElementById("tmSelfR").textContent = selfR.toFixed(1) + "%";
    document.getElementById("tmSpi").textContent = `Singularity Index: ${spi}`;

    const note =
      D.singularityIndex.events[year] ||
      D.cyberAttacks.notes[year] ||
      D.vulnerabilities.notes[year] ||
      D.cyberDamages.notes[year] ||
      `Steady exponential compounding across cyber volume (${totalAtk}M), disclosed CVEs (${cves.toLocaleString()}), and digital workflow automation (${totalComp}%).`;

    const evEl = document.getElementById("tmEvent");
    evEl.innerHTML = "";
    const strong = document.createElement("strong");
    strong.textContent = `${year} Telemetry: `;
    evEl.appendChild(strong);
    evEl.appendChild(document.createTextNode(note));
  }

  // =========================================================================
  // REBUILD HISTORICAL CHARTS ON ERA / VIEW TOGGLE
  // =========================================================================
  function mountOrRebuild(key, canvasId, builderFn) {
    if (charts[key]) {
      charts[key].destroy();
    }
    const ctx = document.getElementById(canvasId).getContext("2d");
    charts[key] = new Chart(ctx, builderFn(ctx));
  }

  function rebuildAllHistorical() {
    mountOrRebuild("attacks", "cyberAttacksChart", buildCyberAttacksConfig);
    mountOrRebuild("damages", "cyberDamagesChart", buildCyberDamagesConfig);
    mountOrRebuild("vuln", "vulnChart", buildVulnConfig);
    mountOrRebuild("automation", "automationChart", buildAutomationConfig);
    mountOrRebuild("superhumanLine", "superhumanLineChart", buildSuperhumanLineConfig);
  }

  // =========================================================================
  // EVENT LISTENERS
  // =========================================================================
  function bindControls() {
    // Era filter pills
    document.querySelectorAll("#eraPills .era-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#eraPills .era-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.startYear = Number(btn.dataset.start);
        state.endYear = Number(btn.dataset.end);
        rebuildAllHistorical();
      });
    });

    // Simulator presets
    const presets = {
      conservative: { recursive: 0.70, doubling: 11.5, autonomy: 0.80 },
      consensus: { recursive: 1.00, doubling: 7.0, autonomy: 1.00 },
      accelerationist: { recursive: 1.45, doubling: 4.5, autonomy: 1.35 }
    };

    document.querySelectorAll(".simulator-panel:not(.ml-sandbox-panel) .preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".simulator-panel:not(.ml-sandbox-panel) .preset-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const p = presets[btn.dataset.preset];
        state.sim = { ...p };
        document.getElementById("simRecursive").value = p.recursive;
        document.getElementById("simDoubling").value = p.doubling;
        document.getElementById("simAutonomy").value = p.autonomy;
        document.getElementById("valRecursive").textContent = p.recursive.toFixed(2) + "×";
        document.getElementById("valDoubling").textContent = p.doubling.toFixed(1) + " mo";
        document.getElementById("valAutonomy").textContent = p.autonomy.toFixed(2) + "×";
        refreshSingularityChart();
      });
    });

    // Simulator sliders
    const bindSlider = (id, valId, key, fmt) => {
      const el = document.getElementById(id);
      el.addEventListener("input", () => {
        document.querySelectorAll(".simulator-panel:not(.ml-sandbox-panel) .preset-btn").forEach((b) => b.classList.remove("active"));
        state.sim[key] = Number(el.value);
        document.getElementById(valId).textContent = fmt(state.sim[key]);
        refreshSingularityChart();
      });
    };
    bindSlider("simRecursive", "valRecursive", "recursive", (v) => v.toFixed(2) + "×");
    bindSlider("simDoubling", "valDoubling", "doubling", (v) => v.toFixed(1) + " mo");
    bindSlider("simAutonomy", "valAutonomy", "autonomy", (v) => v.toFixed(2) + "×");

    // Time Machine slider
    const tmSlider = document.getElementById("tmSlider");
    tmSlider.addEventListener("input", () => updateTimeMachine(Number(tmSlider.value)));

    // Chart mode toggles
    const bindToggleGroup = (groupId, stateKey, rebuildKey, canvasId, builderFn) => {
      document.querySelectorAll(`#${groupId} .toggle-btn`).forEach((btn) => {
        btn.addEventListener("click", () => {
          document.querySelectorAll(`#${groupId} .toggle-btn`).forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          state[stateKey] = btn.dataset.mode;
          mountOrRebuild(rebuildKey, canvasId, builderFn);
        });
      });
    };

    bindToggleGroup("attackScaleToggle", "attackMode", "attacks", "cyberAttacksChart", buildCyberAttacksConfig);
    bindToggleGroup("damageViewToggle", "damageMode", "damages", "cyberDamagesChart", buildCyberDamagesConfig);
    bindToggleGroup("vulnViewToggle", "vulnMode", "vuln", "vulnChart", buildVulnConfig);
    bindToggleGroup("autoViewToggle", "autoMode", "automation", "automationChart", buildAutomationConfig);
    bindToggleGroup("textileViewToggle", "textileMode", "textile", "textileChart", buildTextileConfig);
    bindToggleGroup("llmScaleToggle", "llmScaleMode", "llmCohort", "llmCohortChart", buildLlmCohortConfig);
    bindToggleGroup("econViewToggle", "econMode", "econ", "econStructureChart", buildEconStructureConfig);
    bindToggleGroup("warViewToggle", "warMode", "war", "warRiskChart", buildWarRiskConfig);
    bindToggleGroup("mlLagViewToggle", "mlLagMode", "mlLag", "mlLagChart", buildMlLagConfig);

    // ML Policy Counterfactual Sandbox presets & sliders
    const mlPresets = {
      ratecut:     { monetary: 16.5, distribution: 91.5,  velocity: 11.2 },
      current2026: { monetary: 13.2, distribution: 94.2,  velocity: 9.6  },
      resync:      { monetary: 2.1,  distribution: 133.5, velocity: 1.8  }
    };

    document.querySelectorAll("#mlPolicyPresets .preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#mlPolicyPresets .preset-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const p = mlPresets[btn.dataset.mlpreset];
        state.ml2026 = { ...p };
        document.getElementById("mlMonetary").value = p.monetary;
        document.getElementById("mlDistribution").value = p.distribution;
        document.getElementById("mlVelocity").value = p.velocity;
        mountOrRebuild("mlLag", "mlLagChart", buildMlLagConfig);
      });
    });

    ["mlMonetary", "mlDistribution", "mlVelocity"].forEach((id) => {
      const el = document.getElementById(id);
      const keyMap = { mlMonetary: "monetary", mlDistribution: "distribution", mlVelocity: "velocity" };
      el.addEventListener("input", () => {
        document.querySelectorAll("#mlPolicyPresets .preset-btn").forEach((b) => b.classList.remove("active"));
        state.ml2026[keyMap[id]] = Number(el.value);
        mountOrRebuild("mlLag", "mlLagChart", buildMlLagConfig);
      });
    });

    // Breakthrough filter
    document.querySelectorAll("#breakthroughFilter .toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#breakthroughFilter .toggle-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderBreakthroughs(btn.dataset.cat);
      });
    });

    // LLM Layoffs & Platform Shocks filter
    document.querySelectorAll("#llmCaseFilter .toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#llmCaseFilter .toggle-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderLlmCases(btn.dataset.cat);
      });
    });

    // Post-Singularity "-Isms" filter
    document.querySelectorAll("#ismFilter .toggle-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#ismFilter .toggle-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderNewIsms(btn.dataset.cat);
      });
    });
  }

  // Initialize everything
  initSingularityChart();
  rebuildAllHistorical();
  initSuperhumanRadar();
  mountOrRebuild("textile", "textileChart", buildTextileConfig);
  renderTextileMachinesTable();
  mountOrRebuild("llmCohort", "llmCohortChart", buildLlmCohortConfig);
  initLlmRoleBarChart();
  renderLlmCases("all");
  mountOrRebuild("mlLag", "mlLagChart", buildMlLagConfig);
  mountOrRebuild("econ", "econStructureChart", buildEconStructureConfig);
  mountOrRebuild("war", "warRiskChart", buildWarRiskConfig);
  renderEpochParallelTable();
  renderNewIsms("all");
  renderEvolutionStages();
  renderBreakthroughs("all");
  updateTimeMachine(2026);
  bindControls();
})();
