(function () {
  "use strict";

  const { groups, items } = window.InteractionCatalog;
  const $ = (id) => document.getElementById(id);
  const tabs = [...document.querySelectorAll("[data-library]")];
  const titles = {
    chart: "图表动效",
    component: "组件动效",
    icon: "图标动效",
  };
  const selections = { component: "db-follow-avatar" };
  let mode = "chart";
  let lastChartHash =
    "#chart-single-column/" + document.documentElement.dataset.theme;
  let currentHTML = "";
  let currentCode = "";
  let controlCodeType = "motion";
  let toastTimer;
  let item = null;
  const directNotes = new Set(['fab','switch','loading','filter','swipecell','message','picker']);

  function renderHeading(node, text) {
    node.replaceChildren();
    if (node.id !== "motion-title") {
      node.textContent = text;
      return;
    }
    const badge = document.createElement("span");
    badge.className = "control-name-tag";
    badge.textContent = item.original;
    node.append(document.createTextNode(itemLabel(item)), badge);
  }

  function itemLabel(entry) {
    return entry.spriteUI ? entry.title.slice(entry.original.length + 1) : entry.title;
  }

  function theme() {
    return document.documentElement.dataset.theme;
  }

  function writeUrl() {
    const url = new URL(location.href);
    url.hash =
      mode === "chart"
        ? lastChartHash.replace(/\/(light|dark)$/, "/" + theme())
        : mode + "-" + (mode === "icon" ? "library" : selections[mode]) + "/" + theme();
    history.replaceState(null, "", url);
  }

  function notify(text) {
    clearTimeout(toastTimer);
    $("toast").textContent = text;
    $("toast").hidden = false;
    toastTimer = setTimeout(() => {
      $("toast").hidden = true;
    }, 2600);
  }

  function renderDemo(autoplay = false) {
    if (!item || mode !== "component") return;
    document.documentElement.dataset.preview = item.spriteUI ? "direct" : "phone";
    currentHTML = window.InteractionDemos.documentFor(
      item,
      theme(),
      window.InteractionDemoCSS,
      autoplay,
    );
    const frame = $("motion-preview");
    frame.srcdoc = currentHTML;
    updateCode();
  }

  function updateStylePicker() {
    const variants = item.spriteUI ? window.UIControls.variantsFor(item) : [];
    $('motion-style-control').hidden = variants.length < 2 || ['collection','phone'].includes(variants[0][0]);
    if (!variants.length) { $('motion-style-note').textContent = '可直接操作'; return; }
    if (!variants.some(([id]) => id === item.navVariant)) item.navVariant = variants[0][0];
    const index=variants.findIndex(([id])=>id===item.navVariant);
    $('motion-style-note').textContent = directNotes.has(item.kind) ? '可直接操作' : ['collection','phone'].includes(item.navVariant) ? '点击底部按钮预览不同内容' : variants[index][1] + (variants.length > 1 ? ' · '+(index+1)+'/'+variants.length : '');
  }
  $('motion-style-control').addEventListener('click', () => {
    if (!item || !item.spriteUI) return;
    const variants = window.UIControls.variantsFor(item);
    if (!variants.length) return;
    const index = variants.findIndex(([id]) => id === item.navVariant);
    item.navVariant = variants[(index + 1) % variants.length][0];
    updateStylePicker();
    renderDemo();
  });

  function updateCode() {
    if (!item) return;
    currentCode = item.spriteUI && controlCodeType === "motion" ? window.UIControls.motionFor(item)
      : item.spriteUI && controlCodeType === "snippet" ? window.UIControls.snippetFor(item, theme()) : currentHTML;
    $("motion-code").firstElementChild.textContent = currentCode;
    $("motion-code-note").textContent = item.spriteUI && controlCodeType === "motion" ? "JavaScript · 原生动效 · 使用已有控件结构与状态" : item.spriteUI && controlCodeType === "snippet" ? "HTML / CSS / JavaScript · 含完整样式与交互" : "完整 HTML · 无外部依赖";
    document.querySelectorAll("[data-control-code]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.controlCode === controlCodeType)));
  }

  function choose(id, remember = true) {
    item = items.find(
      (candidate) => candidate.id === id && candidate.tab === mode,
    );
    if (!item) return;
    selections[mode] = item.id;
    const category = groups.find((group) => group.id === item.group);
    renderHeading($("motion-title"), item.title);
    $("motion-category").textContent = category.title;
    $("motion-original").hidden = true;
    document.documentElement.toggleAttribute("data-sprite-ui", Boolean(item.spriteUI));
    $("control-code-types").hidden = !item.spriteUI;
    $("motion-download").hidden = Boolean(item.spriteUI);
    $("motion-guide").textContent = item.spriteUI
      ? "已有控件可复制动效片段。控件示例含完整样式与交互配置。"
      : "完整 HTML 含样式与交互，复制后保存即可打开。";
    $("motion-duration").textContent = item.duration + " ms";
    $("motion-duration").previousElementSibling.textContent = item.spriteUI ? "基础过渡" : "演示时段";
    $("motion-behavior").textContent = item.motion;
    $("motion-duration").parentElement.parentElement.hidden = !item.spriteUI;
    $("motion-behavior").parentElement.querySelector("h3").textContent = item.spriteUI ? "动效参数" : "动效说明";
    $("motion-trigger").textContent = item.trigger;
    $("control-fields-section").hidden = !item.spriteUI;
    $("control-fields").replaceChildren(...(item.fields || []).map(([name, value]) => { const group = document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=name;dd.textContent=value;group.append(dt,dd);return group; }));
    for (const button of $("motion-samples").querySelectorAll(
      "[data-motion]",
    )) {
      const selected = button.dataset.motion === item.id;
      button.setAttribute("aria-pressed", String(selected));
      if (selected) button.closest("details").open = true;
    }
    updateStylePicker();
    renderDemo();
    if (remember) writeUrl();
  }

  function renderDirectory() {
    $("motion-samples").replaceChildren();
    $("motion-count").textContent =
      items.filter((candidate) => candidate.tab === mode).length + " 种";
    $("motion-category-title").textContent = "组件分类";
    for (const group of groups.filter((candidate) => candidate.tab === mode)) {
      const children = items.filter(
        (candidate) => candidate.group === group.id,
      );
      const section = document.createElement("details");
      section.className = "sample-group";
      section.name = "interaction-groups";
      const summary = document.createElement("summary");
      const label = document.createElement("span");
      label.textContent = group.title;
      const count = document.createElement("span");
      count.className = "group-count";
      count.textContent = children.length;
      summary.append(label, count);
      const list = document.createElement("div");
      list.className = "group-items";
      for (const child of children) {
        const button = document.createElement("button");
        button.className = "sample";
        button.type = "button";
        button.dataset.motion = child.id;
        button.dataset.search = [child.title, child.id, child.original, child.family, group.title, ...(child.aliases || [])].join(" ");
        button.textContent = itemLabel(child);
        button.title = child.title;
        button.setAttribute("aria-label", child.title);
        button.setAttribute("aria-controls", "motion-preview");
        button.addEventListener("click", () => choose(child.id));
        list.append(button);
      }
      section.append(summary, list);
      $("motion-samples").append(section);
    }
  }

  function selectMode(nextMode, id, remember = true) {
    if (!Object.hasOwn(titles, nextMode)) return;
    if (mode === "chart" && location.hash.startsWith("#chart-"))
      lastChartHash = location.hash;
    const changed = mode !== nextMode;
    mode = nextMode;
    if (mode !== "component") document.documentElement.removeAttribute("data-sprite-ui");
    renderHeading($("page-title"), titles[mode]);
    document.title = titles[mode] + " · HUX动效库";
    document.documentElement.dataset.library = mode;
    document.querySelector(".skill-actions").hidden = mode === "icon";
    if (mode !== "icon") {
      $("skill-install").textContent = titles[mode] + " Skill";
      $("skill-install").href = "./downloads/install.html?library=" + mode;
    }
    for (const tab of tabs) {
      const selected = tab.dataset.library === mode;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    $("chart-workspace").hidden = mode !== "chart";
    $("motion-workspace").hidden = mode !== "component";
    $("icon-workspace").hidden = mode !== "icon";
    $("library-description").textContent =
      mode === "chart"
        ? "按图形选择证券业务样例，预览出场动效、复制代码或下载 GIF。"
        : mode === "component"
          ? "选择组件或 SpriteUI 控件，预览动效并复制接入代码。"
          : "悬停或点击图标预览动效，点击名称或双击卡片查看详情。";
    if (mode === "component") {
      if (!$("motion-samples").children.length) renderDirectory();
      choose(id || selections[mode], false);
      if (changed)
        $("motion-workspace").querySelector(".specimen").scrollTop = 0;
    }
    if (remember) {
      if (mode === "chart")
        location.hash = lastChartHash.replace(/\/(light|dark)$/, "/" + theme());
      else writeUrl();
    }
  }

  function readRoute() {
    const icon = location.hash.match(/^#icon-library(?:\/(light|dark))?$/);
    if (icon) {
      selectMode("icon", undefined, false);
      if (icon[1] && theme() !== icon[1])
        document.querySelector('[data-theme-choice="' + icon[1] + '"]').click();
      return;
    }
    const aliases={"db-tab-pill":"ui-tabs","db-bottom-bar":"ui-tabs","ui-tab-bar":"ui-tabs","ui-side-bar":"ui-tabs","ui-page-indicator":"ui-tabs","ui-indicator":"ui-tabs","ui-steps":"ui-collapse","ui-swiper":"ui-collapse","ui-progress":"ui-collapse","ui-pull-down-refresh":"ui-action-sheet","ui-skeleton":"ui-action-sheet","ui-toast":"ui-action-sheet","db-segmented-control":"ui-floating-panel","ui-checkbox":"ui-floating-panel","ui-selector":"ui-floating-panel","ui-segmented":"ui-floating-panel","db-sidebar-collapse":"ui-tabs","db-pagination-dots":"ui-tabs","db-toggle-switch":"ui-switch","db-star-rating":"ui-rate","db-number-stepper":"ui-stepper","db-range-slider":"ui-floating-panel","ui-slider":"ui-floating-panel","db-springy-input":"ui-input","db-file-drop":"ui-floating-panel","ui-uploader":"ui-floating-panel","db-otp-code":"ui-passcode-input","db-loading-success":"ui-button"};
    const legacy=location.hash.match(/^#ui-([^/]+)\/(light|dark)$/);
    if (legacy) {
      const target = aliases[legacy[1]] || legacy[1];
      const sprite = items.find((entry) => entry.spriteUI && entry.id === target);
      selectMode("component", sprite?.id || "ui-tabs", false);
      if (theme() !== legacy[2]) document.querySelector('[data-theme-choice="' + legacy[2] + '"]').click();
      writeUrl();
      return;
    }
    const match = location.hash.match(
      /^#(component)-([a-z-]+)\/(light|dark)$/,
    );
    if (
      match &&
      items.some(
        (candidate) => candidate.id === match[2] && candidate.tab === match[1],
      )
    ) {
      selectMode(match[1], match[2], false);
      if (theme() !== match[3])
        document
          .querySelector('[data-theme-choice="' + match[3] + '"]')
          .click();
      return;
    }
    if (location.hash.startsWith("#chart-")) {
      lastChartHash = location.hash;
      selectMode("chart", undefined, false);
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectMode(tab.dataset.library));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key))
        return;
      event.preventDefault();
      const nextIndex =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? tabs.length - 1
            : (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) %
              tabs.length;
      tabs[nextIndex].focus();
      selectMode(tabs[nextIndex].dataset.library);
    });
  });
  document.querySelectorAll("[data-control-code]").forEach(button => button.addEventListener("click", () => { controlCodeType=button.dataset.controlCode; updateCode(); }));
  $("motion-replay").addEventListener("click", () => renderDemo(true));
  $("motion-copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      notify(item.spriteUI ? "已复制当前代码" : "已复制完整 HTML");
    } catch {
      const range = document.createRange();
      range.selectNodeContents($("motion-code").firstElementChild);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      notify("代码已选中，请使用复制快捷键");
    }
  });
  $("motion-download").addEventListener("click", () => {
    const url = URL.createObjectURL(
      new Blob([currentHTML], { type: "text/html;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = item.title + ".html";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  new MutationObserver(() => {
    if (mode === "chart") return;
    renderDemo();
    writeUrl();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  $("motion-gif").addEventListener("click", async () => {
    const button = $("motion-gif");
    const label = button.lastElementChild;
    const exporting = item;
    const exportTheme = theme();
    button.disabled = true;
    label.textContent = "生成中";
    try {
      const blob = await window.makeInteractionGif(
        exporting,
        exportTheme,
        (progress) => {
          label.textContent = progress + "%";
        },
      );
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download =
        exporting.title +
        "-" +
        (exportTheme === "dark" ? "深色" : "浅色") +
        ".gif";
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      notify(exporting.title + " GIF 已生成");
    } catch (error) {
      notify("GIF 生成失败，请重试");
      console.error("Interaction GIF export failed", error);
    } finally {
      button.disabled = false;
      label.textContent = "下载 GIF";
    }
  });
  window.addEventListener("hashchange", readRoute);
  window.LibrarySearch.bindDirectory($("component-search"), $("motion-samples"), "interaction-groups");
  selectMode("chart", undefined, false);
  readRoute();
})();
