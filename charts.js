(function () {
  "use strict";

  const themes = {
    light: { background: "#f9f8fd", panelStops: ["#ffffff", "#f9f8fd", "#f1eef9"], text: "#1c2540", ink: "#555f78", gridLine: "#d9e2f0", border: "#dfe5f0", blue: "#4264e8", mint: "#198a79", up: "#dc5369", down: "#168a73", area: "#7292fb55", allocation: ["#5070ee", "#26a997", "#e4a04e", "#8b75d1"] },
    dark: { background: "#201e20", panelStops: ["#2c2827", "#201e20", "#19171b"], text: "#f0ebe3", ink: "#b9b0a3", gridLine: "#30415f", border: "#273650", blue: "#85a4ff", mint: "#5ce0c2", up: "#ff899a", down: "#64d9bb", area: "#729aff63", allocation: ["#7799ff", "#53d5c2", "#ffc37d", "#ac9af0"] },
  };
  const allocationLabels = ["股票", "债券", "现金", "其他"];
  const allocationSets = [[48, 29, 15, 8], [31, 48, 13, 8], [65, 20, 9, 6]];
  const returnsA = [0, .6, .1, 1.4, 2.1, 1.8, 3.2, 3.1, 3.6, 2.9, 4.9, 5.9, 5.4, 6.5, 7.2, 5.9, 6.1, 7.6, 7.1, 8.7, 9.3, 8.8, 10.4, 9.9, 11.5, 12.68];
  const returnsB = [0, -.2, .5, .3, .9, 1.2, 1.1, 1.8, 2, 1.7, 2.7, 2.6, 3.4, 3.3, 3.8, 3.2, 3.5, 4.1, 4, 4.7, 4.7, 5.4, 5.1, 5.8, 5.7, 6.12];
  const flowA = [-1.7, 2.6, 3.9, -2.8, 5.5, 2.2, -3.4, -1.9, 4.3, 6.1];
  const flowB = [2.9, -2.2, -3.8, 4.9, -2.6, 6.1, 3.2, -2.7, 4.6, 4.2];
  const flowC = [-3.1, 5.2, 6.3, -4.2, -2.8, 2.6, 3.7, 6.1, -1.8, 5.4];

  const specs = {
    returns: {
      title: "双折线图", example: "组合收益率 vs. 业绩基准", description: "用于比较组合与基准的累计走势。", modes: ["近 1 月", "近 3 月", "近 1 年"], initial: 2,
      duration: 900, update: 450, motion: "两条曲线同步从左向右展开，切换区间时平滑过渡。",
      fields: [["dates", "日期数组 · 如 1/10"], ["portfolio", "组合收益率数组 · 12.68 表示 12.68%"], ["benchmark", "基准收益率数组 · 同一日期与收益口径"]],
      notes: "保持组合、基准的系列 ID 稳定，两个序列和日期按相同下标对齐。",
    },
    allocation: {
      title: "饼图", example: "组合资产配置", description: "用于查看股票、债券等资产在组合中的占比。", modes: ["均衡", "稳健", "进取"], initial: 0,
      duration: 850, update: 550, motion: "扇区沿圆周展开，切换组合时按新权重调整角度。",
      fields: [["weights[].name", "资产类别 · 如股票、债券"], ["weights[].value", "权重数值 · 如 48 表示 48%"], ["weights[].itemStyle", "可选 · 设置类别配色"]],
      notes: "为同一资产类别保留相同名称与颜色，扇区可对应到上一组数据。",
    },
    flow: {
      title: "柱状图", example: "资金净流入 · 正负柱", description: "用于展示资金流入、流出及各期对比。", modes: ["近 10 日", "近 10 周", "近 10 月"], initial: 0,
      duration: 760, update: 420, motion: "正负柱从零基线向上、向下展开，数据变化时更新柱高。",
      fields: [["dates", "统计日期数组 · 日、周或月"], ["values", "带正负号的净流入数值数组 · 单位为亿元"]],
      notes: "保留零基线，并把红绿配色替换为项目的涨跌语义色。",
    },
    candles: {
      title: "K 线图", example: "证券行情与成交量", description: "用于展示价格波动与对应的成交量。", modes: ["日 K", "周 K", "月 K"], initial: 0,
      duration: 900, update: 280, motion: "蜡烛线与成交量同步入场，模拟行情更新时调整最新一根。",
      fields: [["dates", "周期日期数组 · 日 K、周 K 或月 K"], ["ohlc", "价格数组 · [开盘, 收盘, 最低, 最高]"], ["volume", "成交量数组 · 单位为万手"]],
      notes: "价格和成交量共用日期，并保持两个系列与坐标轴的 ID 稳定。",
    },
  };

  const round = (n) => Number(n.toFixed(2));
  const signed = (n, digits = 2) => `${n > 0 ? "+" : ""}${n.toFixed(digits)}`;
  const sum = (values) => round(values.reduce((a, b) => a + b, 0));

  function labels(count, step, monthly = false) {
    return Array.from({ length: count }, (_, i) => {
      const date = new Date(Date.UTC(2025, 11, 26 - (count - 1 - i) * step));
      return monthly ? `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}` : `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
    });
  }

  function getData(id, mode, tickCount = 0, theme = "light") {
    const { allocation, up, down } = themes[theme];
    if (id === "returns") {
      const factor = [.28, .61, 1][mode];
      return {
        dates: labels(26, [1, 4, 14][mode]),
        portfolio: returnsA.map((n, i) => round(n * factor + (mode === 2 ? 0 : Math.sin(i * 1.22) * i * .019))),
        benchmark: returnsB.map((n, i) => round(n * factor + (mode === 2 ? 0 : Math.sin(i * .88) * i * .012))),
      };
    }
    if (id === "allocation") {
      return { weights: allocationSets[mode].map((value, i) => ({ name: allocationLabels[i], value, itemStyle: { color: allocation[i] } })) };
    }
    if (id === "flow") {
      return { dates: labels(10, [1, 7, 31][mode], mode === 2), values: [flowA, flowB, flowC][mode] };
    }
    const n = 22;
    const ohlc = [];
    const volume = [];
    const dates = labels(n, [1, 7, 31][mode], mode === 2);
    for (let i = 0; i < n; i += 1) {
      const center = 59 + i * (.38 + mode * .085) + Math.sin(i * .64 + mode) * 2.1;
      const open = round(center + Math.sin(i * 1.73 + mode) * .73);
      let close = round(center + Math.sin(i * 2.36 + .4 + mode) * 1.15);
      if (i === n - 1 && tickCount) close = round(close + Math.sin(tickCount * 1.2) * 1.24 + (tickCount % 3) * .29);
      const low = round(Math.min(open, close) - (.43 + Math.abs(Math.sin(i * .69)) * .49));
      const high = round(Math.max(open, close) + (.44 + Math.abs(Math.cos(i * .72)) * .62));
      ohlc.push([open, close, low, high]);
      const value = round((10 + (i * 17 % 29) + Math.abs(open - close) * 10 + (i === n - 1 ? tickCount * 1.1 : 0)) * [1, 4.7, 18][mode]);
      volume.push({ name: dates[i], value, itemStyle: { color: close >= open ? up : down, opacity: .58 } });
    }
    return { dates, ohlc, volume };
  }

  function dataPatch(id, data, theme = "light") {
    const { up, down } = themes[theme];
    if (id === "returns") return { xAxis: { id: "period", data: data.dates }, series: [{ id: "portfolio", data: data.portfolio }, { id: "benchmark", data: data.benchmark }] };
    if (id === "allocation") return { series: [{ id: "allocation", data: data.weights }] };
    if (id === "flow") return { xAxis: { id: "period", data: data.dates }, series: [{ id: "flow", data: data.values.map((value, i) => ({ name: data.dates[i], value, itemStyle: { color: value >= 0 ? up : down, borderRadius: value >= 0 ? [4, 4, 0, 0] : [0, 0, 4, 4] } })) }] };
    return {
      xAxis: [{ id: "period", data: data.dates }, { id: "volume-period", data: data.dates }],
      series: [{ id: "ohlc", data: data.ohlc.map((value, i) => ({ name: data.dates[i], value })) }, { id: "volume", data: data.volume }],
    };
  }

  function motionOptions(id, reduce) {
    return {
      animation: !reduce,
      animationDuration: specs[id].duration,
      animationEasing: "cubicOut",
      animationDurationUpdate: specs[id].update,
      animationEasingUpdate: "cubicOut",
    };
  }

  function area(top, bottom) {
    return { type: "linear", x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: top }, { offset: 1, color: bottom }] };
  }

  function categoryAxis(id, mini, colors, boundaryGap = true) {
    const { ink, gridLine } = colors;
    return {
      id, type: "category", boundaryGap, show: !mini,
      axisLine: { lineStyle: { color: gridLine } }, axisTick: { show: false },
      axisLabel: { color: ink, fontSize: 11, hideOverlap: true, margin: 9 },
    };
  }

  function valueAxis(mini, formatter, colors) {
    const { ink, gridLine } = colors;
    return {
      type: "value", show: !mini, splitNumber: 4,
      axisLine: { show: false }, axisTick: { show: false },
      axisLabel: { color: ink, fontSize: 11, formatter, hideOverlap: true },
      splitLine: { lineStyle: { color: gridLine, type: "dashed" } },
    };
  }

  function optionFor(id, data, { mini = false, reduce = false, theme = "light" } = {}) {
    const colors = themes[theme];
    const { ink, gridLine, blue, mint, up, down } = colors;
    const patch = dataPatch(id, data, theme);
    const option = {
      ...motionOptions(id, reduce || mini), backgroundColor: "transparent", useUTC: true,
      grid: mini ? { left: 4, right: 4, top: 4, bottom: 4 } : { left: 43, right: 14, top: 14, bottom: 28 },
      tooltip: { show: !mini, trigger: "axis", confine: true, backgroundColor: colors.background, textStyle: { color: colors.text, fontSize: 12 }, borderColor: colors.border, axisPointer: { type: "line" } },
    };

    if (id === "returns") {
      const line = { type: "line", showSymbol: false, symbolSize: 6, connectNulls: false };
      return { ...option, xAxis: { ...categoryAxis("period", mini, colors, false), ...patch.xAxis }, yAxis: valueAxis(mini, "{value}%", colors),
        series: [
          { ...line, ...patch.series[0], name: "组合收益", color: blue, lineStyle: { width: mini ? 1.5 : 3 }, areaStyle: { color: area(colors.area, "#7098ff00") }, tooltip: { valueFormatter: percentValue } },
          { ...line, ...patch.series[1], name: "业绩基准", color: mint, lineStyle: { width: mini ? 1 : 1.8, type: "dashed" }, tooltip: { valueFormatter: percentValue } },
        ],
      };
    }
    if (id === "allocation") {
      return { ...option, tooltip: { ...option.tooltip, trigger: "item", formatter: "{b}：{d}%" }, series: [
        { ...patch.series[0], name: "资产配置", type: "pie", radius: mini ? "82%" : "78%", center: ["50%", "51%"], animationType: "expansion",
          startAngle: 115, label: { show: !mini, color: colors.text, formatter: "{b} {d}%", fontSize: 12 }, labelLine: { length: 9, length2: 6 },
          itemStyle: { borderColor: colors.background, borderWidth: mini ? 1 : 3, borderRadius: mini ? 0 : 4 }, emphasis: { scaleSize: 4 },
        },
      ] };
    }
    if (id === "flow") {
      return { ...option, xAxis: { ...categoryAxis("period", mini, colors), ...patch.xAxis, axisLabel: { color: ink, fontSize: 11, hideOverlap: true, margin: 9 }, axisLine: { onZero: false, lineStyle: { color: gridLine } } },
        yAxis: valueAxis(mini, "{value}", colors), series: [{ ...patch.series[0], type: "bar", name: "净流入（亿元）", barMaxWidth: mini ? 4 : 30, markLine: { silent: true, symbol: "none", label: { show: false }, lineStyle: { color: gridLine, type: "solid" }, data: [{ yAxis: 0 }] } }],
      };
    }
    return {
      ...option,
      grid: mini ? [{ left: 3, right: 3, top: 2, height: "58%" }, { left: 3, right: 3, top: "68%", height: "25%" }] : [{ left: 43, right: 14, top: 14, height: "56%" }, { left: 43, right: 14, top: "70%", height: "17%" }],
      axisPointer: { link: [{ xAxisIndex: [0, 1] }] },
      xAxis: [
        { ...categoryAxis("period", mini, colors), ...patch.xAxis[0], axisLabel: { show: false } },
        { ...categoryAxis("volume-period", mini, colors), ...patch.xAxis[1], gridIndex: 1 },
      ],
      yAxis: [{ ...valueAxis(mini, "{value}", colors), scale: true, splitNumber: 3 }, { gridIndex: 1, show: false }],
      series: [
        { ...patch.series[0], type: "candlestick", name: "价格", barMaxWidth: mini ? 2 : 16, itemStyle: { color: up, color0: down, borderColor: up, borderColor0: down }, emphasis: { disabled: mini } },
        { ...patch.series[1], type: "bar", name: "成交量（万手）", xAxisIndex: 1, yAxisIndex: 1, barMaxWidth: mini ? 2 : 16 },
      ],
    };
  }

  function percentValue(value) { return `${value}%`; }

  function legendFor(id, theme) {
    const { blue, mint, up, down, allocation } = themes[theme];
    if (id === "returns") return [["组合收益", blue], ["业绩基准", mint]];
    if (id === "allocation") return allocationLabels.map((name, i) => [name, allocation[i]]);
    if (id === "flow") return [["净流入", up], ["净流出", down]];
    return [["收涨 / 成交量", up], ["收跌 / 成交量", down]];
  }

  function metricFor(id, data) {
    if (id === "returns") return [`${signed(data.portfolio.at(-1))}%`, `基准 ${signed(data.benchmark.at(-1))}%`];
    if (id === "allocation") return [`${data.weights[0].value}%`, "股票权重"];
    if (id === "flow") return [`${signed(sum(data.values), 1)}`, "区间净流入 · 亿元"];
    return [data.ohlc.at(-1)[1].toFixed(2), "最新收盘 · 元"];
  }

  function stringify(js) {
    return JSON.stringify(js, (_key, value) => typeof value === "function" ? `__FUNC__${value.name}` : value, 2).replace(/"__FUNC__(\w+)"/g, "$1");
  }

  function snippetFor(id, data, theme = "light") {
    const { up, down } = themes[theme];
    const motion = motionOptions(id, false);
    delete motion.animation;
    let patch;
    if (id === "returns") {
      patch = `function updateChart({ dates, portfolio, benchmark }) {\n  chart.setOption({\n    xAxis: { id: 'period', data: dates },\n    series: [\n      { id: 'portfolio', data: portfolio },\n      { id: 'benchmark', data: benchmark }\n    ]\n  });\n}`;
    } else if (id === "allocation") {
      patch = `function updateChart({ weights }) {\n  chart.setOption({ series: [{ id: 'allocation', data: weights }] });\n}`;
    } else if (id === "flow") {
      patch = `function updateChart({ dates, values }) {\n  const data = values.map((value, i) => ({\n    name: dates[i], value,\n    itemStyle: { color: value >= 0 ? '${up}' : '${down}' }\n  }));\n  chart.setOption({\n    xAxis: { id: 'period', data: dates },\n    series: [{ id: 'flow', data }]\n  });\n}`;
    } else {
      patch = `function updateChart({ dates, ohlc, volume }) {\n  chart.setOption({\n    xAxis: [\n      { id: 'period', data: dates },\n      { id: 'volume-period', data: dates }\n    ],\n    series: [\n      { id: 'ohlc', data: ohlc.map((value, i) => ({ name: dates[i], value })) },\n      { id: 'volume', data: volume }\n    ]\n  });\n}`;
    }
    return `// ${specs[id].title} · ECharts 5.6.0\n// chart 为项目中已初始化的 ECharts 实例。将下方 ID 与现有坐标轴和系列对齐。\nchart.setOption({\n  animation: !matchMedia('(prefers-reduced-motion: reduce)').matches,\n  animationDuration: ${motion.animationDuration},\n  animationEasing: '${motion.animationEasing}',\n  animationDurationUpdate: ${motion.animationDurationUpdate},\n  animationEasingUpdate: '${motion.animationEasingUpdate}'\n});\n\n${patch}\n\n// 调试示例。正式接入时从业务接口传入同结构数据。\nconst example = ${stringify(data)};\nupdateChart(example);`;
  }

  function htmlFor(id, data, nextData, alternateLabel, theme = "light") {
    const colors = themes[theme];
    const options = [optionFor(id, data, { theme }), optionFor(id, nextData, { theme })];
    return `<!doctype html>\n<html lang="zh-CN">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${specs[id].title}</title>\n<style>\n  :root { color-scheme: ${theme}; }\n  body { max-width: 820px; margin: 20px auto; padding: 16px; color: ${colors.text};\n    background: ${colors.background}; font: 16px system-ui, sans-serif; }\n  #chart { width: 100%; height: min(380px, 58vh); min-height: 200px; margin: 14px 0; }\n  button { font: inherit; margin-right: 10px; padding: 5px 12px; cursor: pointer; }\n</style>\n<h1>${specs[id].title}</h1>\n<button id="replay">重播</button>\n<button id="next" aria-pressed="false">${alternateLabel}</button>\n<div id="chart" role="img" aria-label="${specs[id].title}"></div>\n<small>模拟数据</small>\n<script src="https://cdn.jsdelivr.net/npm/echarts@5.6.0/dist/echarts.min.js"></script>\n<script>\n  function percentValue(value) { return value + '%'; }\n  const el = document.querySelector('#chart');\n  const chart = echarts.init(el);\n  const reduced = matchMedia('(prefers-reduced-motion: reduce)');\n  const options = ${stringify(options).replace(/\n/g, "\n  ")};\n  let active = 0;\n  function show(replay = false) {\n    if (replay) chart.clear();\n    chart.setOption({ ...options[active], animation: !reduced.matches });\n  }\n  show();\n  document.querySelector('#next').onclick = (event) => {\n    active = 1 - active;\n    event.currentTarget.setAttribute('aria-pressed', String(active === 1));\n    show();\n  };\n  document.querySelector('#replay').onclick = () => show(true);\n  new ResizeObserver(() => {\n    if (el.clientWidth !== chart.getWidth() || el.clientHeight !== chart.getHeight()) chart.resize();\n  }).observe(el);\n</script>\n</html>`;
  }

  window.ChartLibrary = { specs, themes, getData, optionFor, dataPatch, metricFor, legendFor, snippetFor, htmlFor };
})();
