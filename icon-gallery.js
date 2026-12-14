(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const workspace = $("icon-workspace");
  const scroller = $("icon-results");
  const sections = $("icon-sections");
  const navigation = $("icon-navigation");
  const dialog = $("icon-dialog");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const files = new Map();
  const previews = new WeakMap();
  const visiblePreviews = new Set();
  const links = [];
  let playerRequest;
  let directoryRequest;
  let dialogPreview;
  let scrollFrame;

  const interactionLabels = {
    loop: "悬停循环",
    "click-toggle": "悬停预览，点击切换",
    "click-replay": "悬停播放一次",
    hover: "悬停正放，移开倒放",
    "hover-replay": "悬停播放一次",
    "hover-loop": "悬停循环",
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function readJSON(path) {
    return fetch(path).then(response => {
      if (!response.ok) throw new Error(`加载失败（${response.status}）`);
      return response.json();
    });
  }

  function player() {
    if (!playerRequest) {
      playerRequest = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "./vendor/lottie.min.js";
        script.onload = () => resolve(window.lottie);
        script.onerror = () => {
          script.remove();
          reject(new Error("无法加载动效播放器"));
        };
        document.head.append(script);
      }).catch(error => {
        playerRequest = null;
        throw error;
      });
    }
    return playerRequest;
  }

  function assetPath(icon) {
    return `./icons/${icon.id}.json`;
  }

  function animationData(icon) {
    if (!files.has(icon.id)) {
      files.set(icon.id, readJSON(assetPath(icon)).catch(error => {
        files.delete(icon.id);
        throw error;
      }));
    }
    return files.get(icon.id);
  }

  function bindPreview(icon, host, button, pointerArea = button) {
    const type = icon.interaction;
    const isToggle = type === "click-toggle";
    const loopsOnHover = type === "loop" || type === "hover-loop";
    let visible = false;
    let loading = false;
    let active = false;
    let hovered = false;
    let animation;
    let ready = false;
    let playWhenReady = false;

    if (isToggle) button.setAttribute("aria-pressed", "false");

    function restFrame() {
      animation.goToAndStop(active ? Math.max(0, animation.totalFrames - 1) : 0, true);
    }

    function playFromStart() {
      animation.loop = loopsOnHover && hovered;
      animation.setDirection(1);
      animation.goToAndPlay(0, true);
    }

    function playHover() {
      if (reducedMotion.matches || !ready) return;
      if (type === "hover" || isToggle) {
        animation.setDirection(active ? -1 : 1);
        animation.play();
      } else if (animation.isPaused) {
        playFromStart();
      } else if (loopsOnHover) {
        animation.loop = true;
      }
    }

    function paint() {
      if (!ready) return;
      const clicked = playWhenReady;
      playWhenReady = false;
      restFrame();
      if (reducedMotion.matches) return;
      if (clicked) {
        if (!isToggle) playFromStart();
      } else if (hovered) playHover();
    }

    function fail() {
      ready = false;
      animation?.destroy();
      animation = null;
      host.replaceChildren(element("span", "icon-load-failed", "重试"));
    }

    async function mount() {
      if (animation || loading || !visible) return;
      loading = true;
      try {
        const [engine, data] = await Promise.all([player(), animationData(icon)]);
        if (!visible) return;
        host.replaceChildren();
        const current = engine.loadAnimation({
          container: host, renderer: "svg", autoplay: false,
          loop: false, animationData: structuredClone(data),
        });
        animation = current;
        current.addEventListener("data_failed", () => { if (animation === current) fail(); });
        current.addEventListener("DOMLoaded", () => {
          if (animation !== current) return;
          ready = true;
          paint();
        });
      } catch {
        if (visible) fail();
      } finally {
        loading = false;
      }
    }

    pointerArea.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return;
      hovered = true;
      playHover();
    });
    pointerArea.addEventListener("pointerleave", () => {
      hovered = false;
      if (!ready || reducedMotion.matches) return;
      if (type === "hover" || isToggle) {
        animation.setDirection(active ? 1 : -1);
        animation.play();
      } else if (loopsOnHover) animation.loop = false;
    });
    button.addEventListener("click", () => {
      if (isToggle) {
        active = !active;
        button.setAttribute("aria-pressed", String(active));
      }
      if (!ready) {
        playWhenReady = true;
        mount();
        return;
      }
      if (reducedMotion.matches) {
        restFrame();
      } else if (isToggle) {
        animation.setDirection(active ? 1 : -1);
        animation.play();
      } else playFromStart();
    });

    return {
      mount() {
        visible = true;
        mount();
      },
      unmount() {
        visible = false;
        ready = false;
        hovered = false;
        playWhenReady = false;
        animation?.destroy();
        animation = null;
      },
      paint,
    };
  }

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const preview = previews.get(target);
      if (isIntersecting && !workspace.hidden) {
        visiblePreviews.add(preview);
        preview.mount();
      } else {
        visiblePreviews.delete(preview);
        preview.unmount();
      }
    }
  }, {root: scroller, rootMargin: "100px 0px"});

  reducedMotion.addEventListener("change", () => {
    visiblePreviews.forEach(preview => preview.paint());
    dialogPreview?.paint();
  });

  function snippet(icon) {
    const playerFile = icon.requiresFullPlayer ? "lottie.min.js" : "lottie_light.min.js";
    return [
      '<span id="animated-icon" style="display:inline-block;width:32px;height:32px"></span>',
      `<script src="https://cdn.jsdelivr.net/npm/lottie-web@5.13.0/build/player/${playerFile}"></script>`,
      '<script>',
      "const el = document.getElementById('animated-icon');",
      icon.code,
      '</script>',
    ].join("\n");
  }

  function showDetails(icon) {
    if (dialog.open) return;
    const surface = element("button", "icon-dialog-preview");
    surface.type = "button";
    surface.setAttribute("aria-label", "播放 " + icon.title);
    const host = element("span", "icon-art");
    host.setAttribute("aria-hidden", "true");
    surface.append(host);
    dialog.querySelector(".icon-dialog-preview").replaceWith(surface);
    $("icon-dialog-title").textContent = icon.title;
    $("icon-dialog-meta").textContent = `${interactionLabels[icon.interaction]} · ${icon.durationMs} 毫秒`;
    $("icon-json").href = assetPath(icon);
    $("icon-json").download = icon.title + ".json";
    $("icon-code").firstElementChild.textContent = snippet(icon);
    $("icon-copy-status").textContent = "";
    dialog.showModal();
    dialogPreview = bindPreview(icon, host, surface);
    dialogPreview.mount();
  }

  dialog.addEventListener("close", () => {
    dialogPreview?.unmount();
    dialogPreview = null;
  });
  $("icon-copy").addEventListener("click", async () => {
    const code = $("icon-code").firstElementChild;
    try {
      await navigator.clipboard.writeText(code.textContent);
      $("icon-copy-status").textContent = "已复制接入代码";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      $("icon-copy-status").textContent = "代码已选中，请使用复制快捷键";
    }
  });

  function cardFor(icon, category) {
    const card = element("div", "icon-tile");
    card.dataset.search = [icon.title, icon.id, category, ...(icon.keywords || [])].join(" ");
    const play = element("button", "icon-play");
    play.type = "button";
    play.dataset.icon = icon.id;
    play.title = interactionLabels[icon.interaction];
    play.setAttribute("aria-label", `${icon.title}，${play.title}`);
    const host = element("span", "icon-art");
    host.setAttribute("aria-hidden", "true");
    play.append(host);
    const name = element("button", "icon-name", icon.title);
    name.type = "button";
    name.title = icon.title;
    name.setAttribute("aria-label", `${icon.title} 的接入代码`);
    name.setAttribute("aria-haspopup", "dialog");
    name.setAttribute("aria-controls", dialog.id);
    name.addEventListener("click", () => showDetails(icon));
    card.addEventListener("dblclick", event => {
      event.preventDefault();
      showDetails(icon);
    });
    card.append(play, name);
    previews.set(card, bindPreview(icon, host, play, card));
    observer.observe(card);
    return card;
  }

  function categoryLink(label, count, section, cards = []) {
    const link = element("button", "icon-category-link");
    link.type = "button";
    link.setAttribute("aria-controls", section.id);
    const counter = element("span", "group-count", String(count));
    link.append(element("span", "", label), counter);
    link.addEventListener("click", () => {
      const top = section === sections ? 0 :
        section.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 10;
      scroller.scrollTo({top, behavior: reducedMotion.matches ? "instant" : "smooth"});
    });
    navigation.append(link);
    links.push({link, section, cards, counter});
  }

  function updateCategory() {
    const edge = scroller.getBoundingClientRect().top + 16;
    let current = links[0]?.link.hidden ? undefined : links[0];
    if (scroller.scrollTop > 1) {
      for (const entry of links.slice(1)) {
        if (entry.section.hidden) continue;
        if (entry.section.getBoundingClientRect().top > edge) break;
        current = entry;
      }
    }
    for (const item of links) {
      if (item === current) item.link.setAttribute("aria-current", "location");
      else item.link.removeAttribute("aria-current");
    }
  }

  scroller.addEventListener("scroll", () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0;
      updateCategory();
    });
  }, {passive: true});

  const applySearch = window.LibrarySearch.bind($("icon-search"), terms => {
    if (!links.length) return;
    let total = 0;
    for (const {link, section, cards, counter} of links.slice(1)) {
      let count = 0;
      for (const card of cards) {
        card.hidden = !window.LibrarySearch.matches(card.dataset.search, terms);
        if (!card.hidden) count++;
      }
      section.hidden = link.hidden = count === 0;
      counter.textContent = count;
      total += count;
    }
    links[0].link.hidden = total === 0;
    links[0].counter.textContent = total;
    scroller.scrollTop = 0;
    updateCategory();
    return total;
  });

  function renderDirectory(catalog) {
    const requestedId = new URLSearchParams(location.search).get("icon");
    let requestedIcon;
    let requestedCard;
    $("icon-count").textContent = catalog.count + " 个";
    sections.replaceChildren();
    navigation.replaceChildren();
    links.length = 0;
    categoryLink("全部", catalog.count, sections);
    for (const {id, label, icons} of catalog.categories) {
      const section = element("section", "icon-category");
      section.id = "icon-group-" + id;
      const heading = element("h2", "", label);
      heading.id = section.id + "-title";
      section.setAttribute("aria-labelledby", heading.id);
      const grid = element("div", "icon-grid");
      const cards = icons.map(icon => cardFor(icon, label));
      const requestedIndex = icons.findIndex(icon => icon.id === requestedId);
      if (requestedIndex !== -1) {
        requestedIcon = icons[requestedIndex];
        requestedCard = cards[requestedIndex];
      }
      grid.append(...cards);
      section.append(heading, grid);
      sections.append(section);
      categoryLink(label, icons.length, section, cards);
    }
    applySearch();
    if (requestedIcon && !workspace.hidden) {
      requestedCard.scrollIntoView({block: "center", behavior: "instant"});
      showDetails(requestedIcon);
    }
  }

  function openDirectory() {
    if (directoryRequest) return;
    sections.replaceChildren(element("p", "icon-loading", "正在加载图标…"));
    directoryRequest = readJSON("./icons/catalog.json?v=3").then(renderDirectory).catch(() => {
      directoryRequest = null;
      const retry = element("button", "button secondary", "重试");
      retry.type = "button";
      retry.addEventListener("click", openDirectory);
      sections.replaceChildren(element("p", "icon-loading", "图标未能加载。"), retry);
    });
  }

  new MutationObserver(() => {
    if (!workspace.hidden) openDirectory();
    else if (dialog.open) dialog.close();
  }).observe(workspace, {attributes: true, attributeFilter: ["hidden"]});
})();
