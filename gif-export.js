(function () {
  "use strict";

  const width = 760;
  const height = 410;
  const padding = 20;
  const plotTop = 79;
  const plotHeight = 281;
  const framesPerSecond = 30;
  const holdTime = 1000;

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));

  function drawFrame(context, source, title, stats, legend, colors, mask, progress) {
    const angle = 145 * Math.PI / 180;
    const length = Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle));
    const dx = Math.sin(angle) * length / 2;
    const dy = -Math.cos(angle) * length / 2;
    const background = context.createLinearGradient(width / 2 - dx, height / 2 - dy, width / 2 + dx, height / 2 + dy);
    colors.panelStops.forEach((color, index) => background.addColorStop([0, .54, 1][index], color));
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    window.EntranceKit.drawPlot(context, source, padding, plotTop, mask, progress);
    context.fillStyle = colors.text;
    context.font = '600 17px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    context.fillText(title, padding, 30);
    const [number, unit] = stats[0];
    context.font = '700 24px "PingFang SC", "Microsoft YaHei", "Heiti SC", sans-serif';
    context.fillText(number, padding, 65);
    let metricEnd = padding + context.measureText(number).width;
    if (unit) {
      context.font = '700 21px "PingFang SC", "Microsoft YaHei", "Heiti SC", sans-serif';
      context.fillText(unit, metricEnd, 65);
      metricEnd += context.measureText(unit).width;
    }
    context.font = '13px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    context.fillStyle = colors.ink;
    context.fillText(stats[1], metricEnd + 12, 65);
    context.fillStyle = colors.border;
    context.fillRect(padding, 366, width - padding * 2, 1);
    let x = padding;
    for (const [label, color] of legend) {
      context.fillStyle = color;
      context.beginPath();
      context.arc(x + 4, 386, 3.5, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = colors.ink;
      context.fillText(label, x + 12, 391);
      x += context.measureText(label).width + 28;
    }
    context.fillStyle = colors.ink;
    context.textAlign = "right";
    context.fillText("模拟数据", width - padding, 391);
    context.textAlign = "left";
  }

  async function makeGif(id, mode, theme, sceneSeed = 0) {
    const { specs, themes, prepare, metricParts } = window.MotionCatalog;
    const { GIFEncoder, quantize, applyPalette } = window.GIFKit;
    const spec = specs[id];
    const colors = themes[theme];
    const { option, metric, legend, example, duration } = prepare(id, theme, mode, false, sceneSeed);
    const stats = [metricParts(metric[0]), metric[1]];
    const offscreen = document.createElement("div");
    offscreen.style.cssText = "position:fixed;left:-2000px;top:0;pointer-events:none";
    offscreen.setAttribute("aria-hidden", "true");
    document.body.append(offscreen);
    const chart = echarts.init(offscreen, null, { width: width - padding * 2, height: plotHeight, devicePixelRatio: 1 });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const frames = [];

    function capture(delay, progress) {
      chart.getZr().flush();
      const source = chart.renderToCanvas({ pixelRatio: 1, backgroundColor: "transparent" });
      drawFrame(context, source, example || spec.example, stats, legend, colors, spec.mask, progress);
      frames.push({ rgba: context.getImageData(0, 0, width, height).data, delay });
    }

    let treeMotion = null;
    try {
      await document.fonts?.ready;
      if (option.biTreemap) {
        treeMotion = window.BITreemap.create(chart, option, { reducedMotion: false });
        const steps = Math.round(duration * framesPerSecond / 1000);
        for (let index = 0; index < steps; index += 1) {
          const t = Math.round(index * duration / steps / 10) * 10;
          const end = Math.round((index + 1) * duration / steps / 10) * 10;
          treeMotion.seek(t);
          capture(end - t, t / duration);
        }
        treeMotion.seek(duration);
        capture(holdTime, 1);
      } else {
        const started = performance.now();
        chart.setOption(option);
        const steps = Math.round(duration * framesPerSecond / 1000);
        for (let index = 0; index < steps; index += 1) {
          const t = Math.round(index * duration / steps / 10) * 10;
          const end = Math.round((index + 1) * duration / steps / 10) * 10;
          if (index > 0) await sleep(started + t - performance.now());
          capture(end - t, t / duration);
        }
        chart.clear();
        chart.setOption({ ...option, animation: false });
        capture(holdTime, 1);
      }
    } finally {
      treeMotion?.cancel();
      chart.dispose();
      offscreen.remove();
    }

    const gif = GIFEncoder();
    const palette = quantize(frames.at(-1).rgba, 192);
    for (const { rgba, delay } of frames) {
      gif.writeFrame(applyPalette(rgba, palette), width, height, { palette, delay, repeat: -1 });
    }
    gif.finish();
    return new Blob([gif.bytes()], { type: "image/gif" });
  }

  window.makeChartGif = makeGif;
})();
