(function () {
  "use strict";

  const starts = { across: "inset(0 100% 0 0)", down: "inset(0 0 100% 0)", center: "circle(0% at 50% 50%)" };

  function maskFrames(mask) {
    if (!mask) return null;
    return [
      { clipPath: starts[mask] },
      { clipPath: mask === "center" ? "circle(71% at 50% 50%)" : "inset(0 0 0 0)" },
    ];
  }

  function revealChart(chart, option, frames, duration, reduce) {
    if (option.biTreemap) return window.BITreemap.create(chart, option, { reducedMotion: reduce }).play();
    chart.clear();
    chart.setOption(reduce ? { ...option, animation: false } : option);
    if (reduce || !frames) return null;
    const surface = chart.getDom().firstElementChild;
    return surface?.animate(frames, { duration, easing: "cubic-bezier(.333333,0,.666667,1)" }) ?? null;
  }

  function drawPlot(context, source, x, y, mask, progress) {
    if (!mask || progress >= 1) {
      context.drawImage(source, x, y);
      return;
    }
    const eased = progress * progress * (3 - 2 * progress);
    const { width, height } = source;
    context.save();
    context.beginPath();
    if (mask === "center") {
      context.arc(x + width / 2, y + height / 2, Math.hypot(width, height) / 2 * eased, 0, Math.PI * 2);
    } else {
      context.rect(x, y, mask === "across" ? width * eased : width, mask === "down" ? height * eased : height);
    }
    context.clip();
    context.drawImage(source, x, y);
    context.restore();
  }

  function stringifyOption(value) {
    const functions = [];
    return JSON.stringify(value, (_key, v) => {
      if (typeof v !== "function") return v;
      functions.push(v.toString());
      return `__chart_function_${functions.length - 1}__`;
    }, 2).replace(/"__chart_function_(\d+)__"/g, (_m, index) => functions[Number(index)]);
  }

  function snippetFor(spec, option) {
    const source = stringifyOption(option);
    if (spec.id === 'treemap') return `// 方块 cubicOut 600ms，全部结束后标签 linear 300ms。无下钻。
const createBITreemap = ${window.BITreemap.create.toString()};
const option = ${source};
let entrance = null;
function replay() {
  entrance?.cancel();
  entrance = createBITreemap(chart, option).play();
}
function updateTreemap(nextData) {
  option.series[0].data = nextData;
  entrance.update(option);
}
replay();`;

    const frames = JSON.stringify(maskFrames(spec.mask));
    return `// ${spec.title} · ${spec.duration} ms · Apache ECharts 5.6\n// chart 使用项目中已初始化的 ECharts 实例。替换 option 中的示例字段。\n${revealChart.toString()}\n\nconst option = ${source};\nconst frames = ${frames};\nlet entrance = null;\nfunction replay() {\n  entrance?.cancel();\n  entrance = revealChart(chart, option, frames, ${spec.duration},\n    matchMedia('(prefers-reduced-motion: reduce)').matches);\n}\nreplay();`;
  }

  function motionSnippetFor(spec) {
    if (spec.id === 'treemap') return `// 接收已有 ECharts 实例与 treemap 配置；保留 data、id、颜色。
// 方块 cubicOut 600ms → 标签 linear 300ms；悬停放大 1.018 倍。
const createBITreemap = ${window.BITreemap.create.toString()};
let entrance = null;
function playEntrance(chart, currentOption) {
  entrance?.cancel();
  entrance = createBITreemap(chart, currentOption).play();
  return entrance;
}
function updateTreemap(nextOptionOrData) {
  entrance.update(nextOptionOrData);
}
// playEntrance(chart, option);
// updateTreemap(nextData); // 保持每项 id 不变，缩放位移 600ms，文字同步跟随
// entrance.cancel(); // 销毁图表前清理监听和 tooltip`;
    if (spec.renderItem) {
      return `// 相关性矩阵 · 每格 280ms ease-out · 行间隔 60ms · 列间隔 12ms
// currentOption 使用现有坐标轴、visualMap 色标和相关系数数据。
const renderCell = ${spec.renderItem.toString()};
function playEntrance(chart, currentOption) {
  const series = Array.isArray(currentOption.series) ? currentOption.series : [currentOption.series];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const textColor = currentOption.textStyle?.color || getComputedStyle(chart.getDom()).color;
  const option = {
    ...currentOption,
    animation: !reduce,
    animationDuration: 280,
    animationEasing: 'cubicOut',
    animationDurationUpdate: 0,
    visualMap: [currentOption.visualMap].flat().filter(Boolean).map(map => ({ ...map, dimension: 2 })),
    series: series.map(item => ({
      ...item,
      type: 'custom',
      renderItem: renderCell,
      encode: { x: 0, y: 1, tooltip: 2 },
      data: item.data.map(cell => {
        const values = Array.isArray(cell) ? cell : cell.value;
        return [values[0], values[1], values[2], values[3] || item.label?.color || textColor];
      }),
      animation: !reduce
    }))
  };
  chart.clear();
  chart.setOption(option);
}
// 首次展示或重播时调用 playEntrance(chart, currentOption);
`;
    }
    const frames = JSON.stringify(maskFrames(spec.mask));
    return `// ${spec.title} · ${spec.duration} ms · Apache ECharts 5.6\n// playEntrance(chart, option) 接收已有的图表实例与配置，保留原数据。\n${revealChart.toString()}\n\nlet entrance = null;\nfunction playEntrance(chart, currentOption) {\n  entrance?.cancel();\n  const frames = ${frames};\n  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;\n  const timing = {\n    animationDuration: ${spec.duration},\n    animationEasing: 'cubicInOut',\n    animationDelay: 0,\n    animationDurationUpdate: 0\n  };\n  const series = Array.isArray(currentOption.series)\n    ? currentOption.series : [currentOption.series].filter(Boolean);\n  const option = {\n    ...currentOption,\n    ...timing,\n    animation: !reduce && !frames,\n    series: series.map(item => ({\n      ...item,\n      ...timing,\n      ...(item.type === 'pie' ? { animationType: 'expansion' } : {}),\n      animation: !reduce && !frames && item.animation !== false\n    }))\n  };\n  entrance = revealChart(chart, option, frames, ${spec.duration}, reduce);\n}\n\n// 在首次展示或重播时调用：\n// playEntrance(chart, option);`;
  }

  function htmlFor(spec, option, theme, colors) {
    return `<!doctype html>\n<html lang="zh-CN">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${spec.title}</title>\n<style>\n  :root { color-scheme: ${theme}; }\n  body { max-width: 760px; margin: 24px auto; padding: 16px;\n    color: ${colors.text}; background: ${colors.background}; font: 16px system-ui,sans-serif; }\n  #chart { height: min(55vh, 380px); min-height: 220px; margin: 14px 0; }\n  button { font: inherit; padding: 6px 13px; cursor: pointer; }\n</style>\n<h1>${spec.example}</h1>\n<button id="replay" type="button">重播</button>\n<div id="chart" role="img" aria-label="${spec.title}"></div>\n<small>模拟数据</small>\n<script src="https://cdn.jsdelivr.net/npm/echarts@5.6.0/dist/echarts.min.js"></script>\n<script>\nconst chart = echarts.init(document.getElementById('chart'));\n${snippetFor(spec, option)}\ndocument.getElementById('replay').onclick = replay;\nnew ResizeObserver(() => {\n  const { clientWidth, clientHeight } = chart.getDom();\n  if (clientWidth !== chart.getWidth() || clientHeight !== chart.getHeight()) chart.resize();\n}).observe(chart.getDom());\n</script>\n</html>`;
  }

  window.EntranceKit = { maskFrames, revealChart, drawPlot, snippetFor, motionSnippetFor, htmlFor };
})();
