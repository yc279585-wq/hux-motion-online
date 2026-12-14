(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const dialog = $("mcp-dialog");
  const example = $("mcp-example");
  const address = $("mcp-url");
  const status = $("mcp-status");
  const exampleButtons = [...dialog.querySelectorAll("[data-mcp-example]")];
  const examples = {
    component: "@HUX动效库 找到 SpriteUI 的悬浮按钮，给我深色主题的完整 HTML 和预览链接。",
    chart: "@HUX动效库 找到矩形树图，给我深色主题的 ECharts 动效代码、数据字段和预览链接。",
    icon: "@HUX动效库 找到通知铃铛（三），给我动效文件链接和网页接入代码。",
  };

  function showExample(library) {
    const selected = Object.hasOwn(examples, library) ? library : "chart";
    example.textContent = examples[selected];
    for (const button of exampleButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.mcpExample === selected));
    }
    status.textContent = "";
  }

  $("mcp-open").addEventListener("click", () => {
    address.value = "https://finance-chart-motion.yc279585.chatgpt.site/mcp";
    showExample(document.documentElement.dataset.library);
    dialog.showModal();
  });

  for (const button of exampleButtons) {
    button.addEventListener("click", () => showExample(button.dataset.mcpExample));
  }

  async function copy(text, element, message) {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = message;
    } catch {
      if (element === address) {
        address.focus();
        address.select();
      } else {
        const range = document.createRange();
        range.selectNodeContents(element);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      status.textContent = "内容已选中，请使用复制快捷键。";
    }
  }

  $("mcp-copy").addEventListener("click", () => copy(address.value, address, "已复制 MCP 地址。"));
  $("mcp-copy-example").addEventListener("click", () => copy(example.textContent, example, "已复制示例。"));

  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
})();
