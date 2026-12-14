(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const skills = {
    chart: {
      name: "finance-chart-motion", title: "图表动效", route: "chart-single-column",
      intro: "将金融图表样例、动效代码与离线预览带到本地。",
      gallery: "可查看图表样例、切换深浅主题、重播动效、复制接入代码和导出 GIF。",
      prompt: "用这组月度数据做一个深色柱状图，保留入场动效，输出完整 HTML。",
    },
    component: {
      name: "hux-component-motion", title: "组件动效", route: "component-db-follow-avatar",
      intro: "将组件和 SpriteUI 样例、动效代码与离线预览带到本地。",
      gallery: "可操作页面中的组件与 SpriteUI 控件、切换深浅主题、重播动效、复制接入代码和导出 GIF。",
      prompt: "找一个 SpriteUI 悬浮按钮，适配为深色完整 HTML，保留融合展开动效。",
    },
    ui: {
      name: "hux-ui-motion", title: "UI控件动效", route: "component-ui-fab",
      intro: "将 SpriteUI 样例、动效代码与离线预览带到本地。",
      gallery: "可操作 SpriteUI 控件、切换深浅主题、重播动效、复制接入代码和导出 GIF。",
      prompt: "找一个标签页切换动效，适配为浅色完整 HTML。",
    },
  };
  const library = new URLSearchParams(location.search).get("library");
  const skill = Object.hasOwn(skills, library) ? skills[library] : skills.chart;
  const command = "$" + skill.name;
  const theme = document.documentElement.dataset.theme;

  document.title = skill.title + " Skill · HUX动效库";
  $("page-title").textContent = skill.title + " Skill";
  $("skill-intro").textContent = skill.intro;
  $("skill-gallery").textContent = skill.gallery;
  $("skill-zip").href = "./" + skill.name + ".zip";
  $("skill-back").href = "../index.html#" + skill.route + "/" + theme;
  $("skill-back").textContent = "返回" + skill.title;
  $("skill-path").textContent = ".agents/skills/" + skill.name + "/SKILL.md";
  $("skill-prompt").textContent = command + " " + skill.prompt;
  document.querySelectorAll("[data-skill-folder]").forEach(node => { node.textContent = skill.name; });
  document.querySelectorAll("[data-skill-command]").forEach(node => { node.textContent = command; });
})();
