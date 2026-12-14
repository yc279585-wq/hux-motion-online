(function () {
  "use strict";

  function normalize(value) {
    return value.normalize("NFKC").toLowerCase().replace(/[-_]+/g, " ").trim();
  }

  function matches(text, terms) {
    const normalized = normalize(text);
    return terms.every(term => normalized.includes(term));
  }

  function bind(root, filter) {
    if (!root) return;
    const input = root.querySelector("input");
    const clear = root.querySelector("button");
    const status = root.querySelector('[role="status"]');

    function apply() {
      const query = normalize(input.value);
      const count = filter(query ? query.split(/\s+/) : []);
      clear.hidden = !input.value;
      status.textContent = !query || count === undefined ? "" :
        count ? `找到 ${count} 项` : "没有找到匹配结果";
    }

    function reset() {
      input.value = "";
      apply();
      input.focus();
    }

    input.addEventListener("input", event => { if (!event.isComposing) apply(); });
    input.addEventListener("compositionend", apply);
    input.addEventListener("keydown", event => {
      if (event.key !== "Escape" || event.isComposing || !input.value) return;
      event.preventDefault();
      reset();
    });
    clear.addEventListener("click", reset);
    root.hidden = false;
    return apply;
  }

  function bindDirectory(root, list, groupName) {
    let filtering = false;
    let previouslyOpen;
    let previouslySelected;

    return bind(root, terms => {
      const groups = [...list.querySelectorAll(".sample-group")];
      const selected = list.querySelector('[aria-pressed="true"]');
      const hasQuery = terms.length > 0;
      if (hasQuery && !filtering) {
        previouslyOpen = groups.find(group => group.open);
        previouslySelected = selected;
        groups.forEach(group => group.removeAttribute("name"));
      }

      let count = 0;
      for (const group of groups) {
        let groupCount = 0;
        for (const item of group.querySelectorAll(".sample")) {
          item.hidden = !matches(item.dataset.search || item.textContent, terms);
          if (!item.hidden) groupCount++;
        }
        group.hidden = !groupCount;
        group.querySelector(".group-count").textContent = groupCount;
        if (hasQuery) group.open = groupCount > 0;
        count += groupCount;
      }

      if (!hasQuery && filtering) {
        for (const group of groups) {
          group.open = false;
          group.setAttribute("name", groupName);
        }
        const restore = selected === previouslySelected ? previouslyOpen : selected?.closest("details");
        if (restore) restore.open = true;
      }
      filtering = hasQuery;
      return count;
    });
  }

  window.LibrarySearch = { bind, bindDirectory, matches };
})();
