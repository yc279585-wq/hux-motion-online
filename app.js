(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  if (!window.echarts || !window.MotionCatalog || !window.EntranceKit) {
    $("stage-title").textContent = "图表资源加载失败";
    $("main-chart").textContent = "请刷新页面，重新加载图表。";
    return;
  }

  const { specs, groups, themes, prepare, metricParts } = window.MotionCatalog;
  const { maskFrames, revealChart, snippetFor, motionSnippetFor, htmlFor } = window.EntranceKit;
  const masthead = document.querySelector('.page-masthead');
  const updateMastheadHeight = () => {
    document.documentElement.style.setProperty('--masthead-height', `${masthead.getBoundingClientRect().height}px`);
  };
  updateMastheadHeight();
  new ResizeObserver(updateMastheadHeight).observe(masthead);
  const stageEl = $("main-chart");
  const stage = echarts.init(stageEl);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const cards = new Map();
  const sections = new Map();
  const codeTypes = [...document.querySelectorAll("[data-code-type]")];
  const themeButtons = [...document.querySelectorAll("[data-theme-choice]")];
  let selected = "single-column";
  let legacyMode;
  const initialSeed = Number(new URLSearchParams(location.search).get("scene"));
  let sceneSeed = Number.isInteger(initialSeed) && initialSeed > 0 && initialSeed <= 4294967295 ? initialSeed : 0;
  let codeType = "motion";
  let theme = document.documentElement.dataset.theme;
  let frame;
  let currentCode = "";
  let entrance = null;
  let toastTimer;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  new ResizeObserver(() => {
    if (stageEl.clientWidth > 0 && (stageEl.clientWidth !== stage.getWidth() || stageEl.clientHeight !== stage.getHeight())) stage.resize();
  }).observe(stageEl);

  $("sample-count").textContent = `${Object.keys(specs).length} 种`;
  for (const [group, title] of groups) {
    const section = element("details", "sample-group");
    section.name = "chart-groups";
    const children = Object.values(specs).filter((item) => item.group === group);
    const summary = element("summary");
    summary.append(element("span", "", title), element("span", "group-count", String(children.length)));
    const list = element("div", "group-items");
    for (const item of children) {
      const card = element("button", "sample", item.title);
      card.type = "button";
      card.dataset.chart = item.id;
      card.dataset.search = [item.title, item.id, title, item.example].join(" ");
      card.setAttribute("aria-controls", "main-chart");
      card.addEventListener("click", () => {
        choose(item.id);
        rememberSelection();
        const titleEl = $("stage-title");
        const top = titleEl.getBoundingClientRect().top;
        if (top < masthead.getBoundingClientRect().bottom + 14 || top > innerHeight * .76) titleEl.scrollIntoView({ block:"start", behavior:reduced.matches ? "instant" : "smooth" });
      });
      cards.set(item.id, card);
      list.append(card);
    }
    section.append(summary, list);
    $("samples").append(section);
    sections.set(group, section);
  }
  window.LibrarySearch?.bindDirectory($("chart-search"), $("samples"), "chart-groups");

  function readSelection() {
    const match = location.hash.match(/^#chart-([a-z-]+)(?:\/([0-2]))?(?:\/(light|dark))?$/);
    if (!match || !Object.hasOwn(specs, match[1])) return null;
    return [match[1], match[2] === undefined ? undefined : Number(match[2]), match[3]];
  }

  function selectionUrl() {
    const url = new URL(location.href);
    if (sceneSeed) url.searchParams.set("scene", String(sceneSeed));
    else url.searchParams.delete("scene");
    url.hash = `chart-${selected}${legacyMode === undefined ? "" : `/${legacyMode}`}/${theme}`;
    return url;
  }

  function rememberSelection() {
    try { history.replaceState(null, "", selectionUrl()); } catch { /* Local preview may restrict history changes. */ }
  }

  function applyTheme(nextTheme) {
    theme = nextTheme;
    document.documentElement.dataset.theme = theme;
    for (const button of themeButtons) button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  }

  function choose(id, mode) {
    selected = id;
    legacyMode = mode;
    const item = specs[id];
    const groupTitle = groups.find(([key]) => key === item.group)[1];
    $("stage-title").textContent = item.title;
    $("stage-description").textContent = groupTitle;
    $("stage-example").textContent = item.example;
    $("update-treemap").hidden = false;
    $("entry-duration").textContent = item.blockDuration ? `${item.blockDuration} + ${item.labelDuration} ms` : item.cellDuration ? `${item.cellDuration} ms / 格` : `${item.duration} ms`;
    $("motion-note").textContent = item.motion;
    $("guide-note").textContent = item.note || "已有图表可复制动效片段。图表示例含完整配置及模拟数据。";
    $("guide-fields").replaceChildren(...item.fields.map(([name, content]) => {
      const field = element("div");
      field.append(element("dt", "", name), element("dd", "", content));
      return field;
    }));
    for (const [key, card] of cards) card.setAttribute("aria-pressed", String(key === id));
    sections.get(item.group).open = true;
    refresh(false);
  }

  function refresh(steady, updateOnly = false) {
    frame = prepare(selected, theme, legacyMode, false, sceneSeed);
    $("stage-example").textContent = frame.example || specs[selected].example;
    const groupTitle = groups.find(([key]) => key === specs[selected].group)[1];
    $("stage-description").textContent = groupTitle + (frame.scene ? ` · ${frame.scene.count}个样本 · 模拟数据` : "");
    const [value, label] = frame.metric;
    const [number, unit] = metricParts(value);
    const metric = element("strong", "metric-value", number);
    if (unit) metric.append(element("span", "metric-percent", unit));
    $("metrics").replaceChildren(metric, element("span", "metric-label", label));
    $("legend").replaceChildren(...frame.legend.map(([name, color]) => {
      const entry = element("span", "legend-item");
      const swatch = element("i");
      swatch.style.setProperty("--swatch", color);
      entry.append(swatch, name);
      return entry;
    }));
    stageEl.setAttribute("aria-label", `${specs[selected].title}，${number}${unit}，${label}，模拟数据`);
    if (updateOnly && selected === "treemap" && entrance?.update) entrance.update(frame.option);
    else replay(steady);
    renderCode();
  }

  function replay(steady = false) {
    const spec = specs[selected];
    entrance?.cancel();
    entrance = revealChart(stage, frame.option, maskFrames(spec.mask), (frame.duration || spec.duration), steady || reduced.matches);
  }

  function highlight(code) {
    const tokens = /\/\/[^\n]*|'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|\b(?:const|let|function|return|if|true|false|new)\b|(?<![\w.])-?\d+(?:\.\d+)?\b/g;
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const match of code.matchAll(tokens)) {
      const value = match[0];
      const type = value.startsWith("//") ? "comment" : /^['"]/.test(value) ? "string" : /^-?\d/.test(value) ? "number" : "keyword";
      fragment.append(code.slice(cursor, match.index), element("span", `token-${type}`, value));
      cursor = match.index + value.length;
    }
    fragment.append(code.slice(cursor));
    return fragment;
  }

  function renderCode() {
    const item = { ...specs[selected], duration: frame.duration || specs[selected].duration, example: frame.example || specs[selected].example };
    const formats = {
      motion: [() => motionSnippetFor(item), "JavaScript · ECharts 5.6 · 使用已有数据和图表配置"],
      snippet: [() => snippetFor(item, frame.option), "JavaScript · 示例参数和模拟数据"],
      html: [() => htmlFor(item, frame.option, theme, themes[theme]), "HTML · 保存后打开 · 通过 CDN 加载 ECharts 5.6"],
    };
    const [generate, note] = formats[codeType];
    currentCode = generate();
    const pre = $("code-preview");
    pre.firstElementChild.replaceChildren(highlight(currentCode));
    pre.scrollTop = 0;
    pre.scrollLeft = 0;
    $("code-note").textContent = note;
  }

  function notify(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2500);
  }

  async function writeClipboard(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(value); return true; } catch { /* Try selection-based copy. */ }
    }
    const field = element("textarea");
    const previous = document.activeElement;
    field.value = value;
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0;width:1px;height:1px";
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { /* Select visible text if copy is blocked. */ }
    field.remove();
    previous?.focus({ preventScroll: true });
    return copied;
  }

  $("update-treemap").addEventListener("click", () => {
    const previousCount = frame.scene?.count;
    for (let attempt = 0; attempt < 12; attempt++) {
      sceneSeed = crypto.getRandomValues(new Uint32Array(1))[0] || 1;
      const next = prepare(selected, theme, legacyMode, false, sceneSeed);
      if (selected === "gauge" || next.scene.count !== previousCount) break;
    }
    refresh(false, true);
    rememberSelection();
  });
  $("replay").addEventListener("click", () => replay());
  $("download-gif").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const label = button.lastElementChild;
    const id = selected, exportMode = legacyMode, exportTheme = theme, exportSeed = sceneSeed;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    label.textContent = "生成中…";
    try {
      const blob = await window.makeChartGif(id, exportMode, exportTheme, exportSeed);
      const url = URL.createObjectURL(blob);
      const link = element("a");
      link.href = url;
      link.download = `${specs[id].title}-出场-${exportTheme === "dark" ? "深色" : "浅色"}.gif`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30_000);
      notify("GIF 已生成");
    } catch (error) {
      console.error(error);
      notify("GIF 生成失败，请重试");
    } finally {
      label.textContent = "下载 GIF";
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
  $("copy-code").addEventListener("click", async () => {
    const code = currentCode;
    const format = codeTypes.find((button) => button.dataset.codeType === codeType).textContent.trim();
    if (await writeClipboard(code)) {
      notify(`已复制「${format}」代码`);
      return;
    }
    if (code !== currentCode) {
      notify("请选择当前选项并重新复制");
      return;
    }
    const range = document.createRange();
    range.selectNodeContents($("code-preview").firstElementChild);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    notify("代码已选中，请使用复制快捷键");
  });
  for (const button of codeTypes) button.addEventListener("click", () => {
    codeType = button.dataset.codeType;
    for (const tab of codeTypes) tab.setAttribute("aria-pressed", String(tab === button));
    renderCode();
  });
  for (const button of themeButtons) button.addEventListener("click", () => {
    const nextTheme = button.dataset.themeChoice;
    if (nextTheme === theme) return;
    try { localStorage.setItem("chart-motion-theme", nextTheme); } catch { /* Storage can be disabled. */ }
    applyTheme(nextTheme);
    refresh(true);
    if (!$("chart-workspace")?.hidden) rememberSelection();
  });
  reduced.addEventListener("change", () => replay(true));
  window.addEventListener("hashchange", () => {
    const selection = readSelection();
    if (!selection) return;
    const [id, mode, nextTheme] = selection;
    if (nextTheme && nextTheme !== theme) applyTheme(nextTheme);
    choose(id, mode);
  });
  const [initialId, initialMode, initialTheme] = readSelection() || [selected, undefined, theme];
  applyTheme(initialTheme || theme);
  choose(initialId, initialMode);
})();
