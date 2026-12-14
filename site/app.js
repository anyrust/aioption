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
    sim: {
      recursive: 1.00,
      doubling: 7.0,
      autonomy: 1.00
    }
  };

  const charts = {};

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
  // 1. MASTER SINGULARITY TRAJECTORY & SIMULATOR (2000–2034)
  // =========================================================================
  function computeSingularityForecast() {
    const forecastYears = [2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034];
    const allYears = D.years.concat(forecastYears);
    const histLen = D.years.length; // 27 (up to index 26 = 2026)

    const empiricalSeries = D.singularityIndex.historical.concat(
      new Array(forecastYears.length).fill(null)
    );

    const accel =
      state.sim.recursive *
      state.sim.autonomy *
      (7.0 / state.sim.doubling);
    const growthFactor = Math.pow(accel, 0.88);

    const simSeries = new Array(histLen - 1).fill(null);
    const upperBand = new Array(histLen - 1).fill(null);
    const lowerBand = new Array(histLen - 1).fill(null);

    let current = D.singularityIndex.historical[histLen - 1]; // 68.4 in 2026
    simSeries.push(current);
    upperBand.push(current);
    lowerBand.push(current);

    let crossoverDecimal = null;

    for (let i = 0; i < forecastYears.length; i++) {
      const t = i + 1;
      const prev = current;
      const annualGain = (6.5 + 1.68 * t) * growthFactor;
      current = Math.min(110, +(prev + annualGain).toFixed(1));

      if (crossoverDecimal === null && prev < 100 && current >= 100) {
        const frac = (100 - prev) / Math.max(0.01, current - prev);
        crossoverDecimal = (2026 + i) + frac;
      }

      const spread = Math.min(11, 2.1 * t);
      simSeries.push(current);
      upperBand.push(Math.min(112, +(current + spread).toFixed(1)));
      lowerBand.push(Math.max(68.4, +(current - spread).toFixed(1)));
    }

    if (crossoverDecimal === null) {
      // Extrapolate beyond 2034 if ultra-conservative
      const lastGain = Math.max(1.8, (6.5 + 1.68 * 8) * growthFactor);
      crossoverDecimal = 2034 + (100 - current) / lastGain;
    }

    const thresholdLine = new Array(allYears.length).fill(100);

    return {
      allYears,
      empiricalSeries,
      simSeries,
      upperBand,
      lowerBand,
      thresholdLine,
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
        ? "Imminent crossover window"
        : `${yearsAway} years from Dec 2026`;

    document.getElementById("kpiCrossover").textContent = label;
    document.getElementById("kpiCountdown").textContent = `T-${yearsAway} YRS`;

    const m1 = Math.max(2027, Math.round(2026.8 + 1.4 / model.growthFactor));
    const m2 = Math.max(2027, Math.round(2026.9 + 2.3 / model.growthFactor));
    const m3 = Math.max(2027, Math.round(2026.7 + 1.2 / model.growthFactor));
    document.getElementById("simM1").textContent = String(m1);
    document.getElementById("simM2").textContent = String(m2);
    document.getElementById("simM3").textContent = String(m3);
  }

  function initSingularityChart() {
    const canvas = document.getElementById("singularityChart");
    const ctx = canvas.getContext("2d");
    const model = computeSingularityForecast();
    updateSimulatorReadout(model);

    charts.singularity = new Chart(ctx, {
      type: "line",
      data: {
        labels: model.allYears,
        datasets: [
          {
            label: "Empirical Singularity Index (2000–2026)",
            data: model.empiricalSeries,
            borderColor: COLORS.cyan,
            backgroundColor: createGradient(ctx, "rgba(0, 240, 255, 0.28)", "rgba(0, 240, 255, 0.0)"),
            borderWidth: 2.6,
            pointRadius: 2.5,
            pointHoverRadius: 6,
            fill: true,
            tension: 0.32
          },
          {
            label: "Simulated Forecast (2026–2034)",
            data: model.simSeries,
            borderColor: COLORS.violet,
            backgroundColor: "transparent",
            borderWidth: 2.8,
            borderDash: [6, 4],
            pointRadius: 3,
            pointHoverRadius: 6,
            tension: 0.32
          },
          {
            label: "Upper Confidence Cone",
            data: model.upperBand,
            borderColor: "transparent",
            backgroundColor: "rgba(176, 102, 255, 0.13)",
            pointRadius: 0,
            fill: "+1",
            tension: 0.32
          },
          {
            label: "Lower Confidence Cone",
            data: model.lowerBand,
            borderColor: "transparent",
            backgroundColor: "transparent",
            pointRadius: 0,
            fill: false,
            tension: 0.32
          },
          {
            label: "Singularity Threshold (100)",
            data: model.thresholdLine,
            borderColor: COLORS.crimson,
            borderWidth: 1.5,
            borderDash: [8, 5],
            pointRadius: 0,
            fill: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 6 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...baseTooltip(D.singularityIndex.events),
            filter(item) {
              return item.datasetIndex !== 2 && item.datasetIndex !== 3;
            }
          }
        },
        scales: {
          x: {
            grid: { color: COLORS.grid },
            ticks: { maxTicksLimit: 12 }
          },
          y: {
            min: 0,
            max: 112,
            grid: { color: COLORS.grid },
            title: { display: true, text: "Singularity Proximity Index (0–100+)", color: COLORS.tick }
          }
        }
      }
    });
  }

  function refreshSingularityChart() {
    const model = computeSingularityForecast();
    updateSimulatorReadout(model);
    const c = charts.singularity;
    c.data.datasets[1].data = model.simSeries;
    c.data.datasets[2].data = model.upperBand;
    c.data.datasets[3].data = model.lowerBand;
    c.update("none");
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

    document.querySelectorAll(".preset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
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
        document.querySelectorAll(".preset-btn").forEach((b) => b.classList.remove("active"));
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
  mountOrRebuild("econ", "econStructureChart", buildEconStructureConfig);
  mountOrRebuild("war", "warRiskChart", buildWarRiskConfig);
  renderEpochParallelTable();
  renderNewIsms("all");
  renderEvolutionStages();
  renderBreakthroughs("all");
  updateTimeMachine(2026);
  bindControls();
})();
