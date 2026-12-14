(function () {
  "use strict";

  // Render a separate, deterministic instance so exporting never moves the preview.
  window.makeInteractionGif = async function (item, theme, progress) {
    const preview = document.getElementById("motion-preview");
    const appPreview = Boolean(item.spriteUI);
    const width = Math.round(appPreview ? 360 : Math.min(760, Math.max(360, preview.clientWidth)));
    const captureHeight = appPreview ? 780 : 680;
    const frame = document.createElement("iframe");
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${width}px;height:${captureHeight}px;border:0;pointer-events:none;`;
    const loaded = new Promise((resolve, reject) => {
      frame.onload = resolve;
      frame.onerror = () => reject(new Error("导出样例加载失败"));
    });
    frame.srcdoc = window.InteractionDemos.documentFor(
      item,
      theme,
      window.InteractionDemoCSS,
      false,
      true,
    );
    document.body.append(frame);
    try {
      await loaded;
      const doc = frame.contentDocument;
      await doc.fonts.ready;
      const root = doc.getElementById("demo");
      const captureCSS = [...doc.querySelectorAll("style")].map(style => style.textContent).join("\n");
      const capture = frame.contentWindow.InteractionCapture;
      const background = frame.contentWindow.getComputedStyle(
        doc.body,
      ).backgroundColor;
      const outputWidth = width;
      const outputHeight = appPreview ? 780 : captureHeight - 54;
      const properties = [
        "transform",
        "transform-origin",
        "opacity",
        "filter",
        "color",
        "background-color",
        "background-image",
        "background-size",
        "background-position",
        "border-radius",
        "box-shadow",
        "clip-path",
        "stroke-dashoffset",
        "font-weight",
        "grid-template-rows",
        "border-top-color",
        "border-right-color",
        "border-bottom-color",
        "border-left-color",
      ];
      const snapshots = [];
      const duration = appPreview && item.kind === 'message' ? 4800 : Math.max(2400, Math.min(4000, item.duration + 1800));
      const step = 80;
      let started = false;
      for (let time = 0; time <= duration; time += step) {
        if (!started && time >= 320) {
          capture.start();
          started = true;
        }
        capture.seek(Math.max(0, time - 320));
        root.getBoundingClientRect();
        const clone = doc.body.cloneNode(true);
        clone.querySelector(".demo-footer").remove();
        clone.querySelectorAll("script").forEach((script) => script.remove());
        const nodes = [root, ...root.querySelectorAll("*")];
        const clonedRoot = clone.querySelector("#demo");
        const clonedNodes = [clonedRoot, ...clonedRoot.querySelectorAll("*")];
        let pseudoCSS = "";
        nodes.forEach((node, index) => {
          const target = clonedNodes[index];
          target.setAttribute("data-capture-id", String(index));
          const computed = frame.contentWindow.getComputedStyle(node);
          for (const property of properties)
            target.style.setProperty(
              property,
              computed.getPropertyValue(property),
              "important",
            );
          // Freeze animated dimensions while preserving normal flex and text layout.
          for (const animation of node.getAnimations()) {
            for (const keyframe of animation.effect?.getKeyframes() || []) {
              for (const property of ["width", "height"])
                if (property in keyframe)
                  target.style.setProperty(
                    property,
                    computed.getPropertyValue(property),
                    "important",
                  );
            }
          }
          if (node.matches("input, textarea")) {
            target.setAttribute("value", node.value);
            if (node.checked) target.setAttribute("checked", "");
            if (node.tagName === "TEXTAREA") target.textContent = node.value;
          }
          if (node.tagName === "CANVAS") {
            const bitmap = doc.createElement("img");
            bitmap.src = node.toDataURL();
            bitmap.style.cssText = target.style.cssText;
            bitmap.width = node.width;
            bitmap.height = node.height;
            target.replaceWith(bitmap);
          }
          for (const pseudo of ["::before", "::after"]) {
            const style = frame.contentWindow.getComputedStyle(node, pseudo);
            if (style.content === "none") continue;
            pseudoCSS +=
              `[data-capture-id="${index}"]${pseudo}{` +
              properties
                .map(
                  (property) =>
                    `${property}:${style.getPropertyValue(property)}!important`,
                )
                .join(";") +
              "}";
          }
        });
        clonedRoot.style.minHeight = clonedRoot.style.height = appPreview ? "780px" : "580px";
        clone.style.cssText =
          (appPreview ? "margin:0;padding:0;min-height:0;box-sizing:border-box;background:" : "margin:0;padding:28px 24px 18px;min-height:0;box-sizing:border-box;background:") +
          background;
        // Data-URI SVGs in source CSS contain XML characters. Escape style text
        // before embedding it in the outer SVG's XML foreignObject.
        const xmlCSS = (captureCSS + ' * , *::before, *::after {animation:none!important;transition:none!important} ' + pseudoCSS).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const html = `<html xmlns="http://www.w3.org/1999/xhtml" data-theme="${theme}"><head><style>${xmlCSS}</style></head>${new XMLSerializer().serializeToString(clone)}</html>`;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${outputWidth}" height="${outputHeight}"><foreignObject width="100%" height="100%">${html}</foreignObject></svg>`;
        const picture = new Image();
        await new Promise((resolve, reject) => {
          picture.onload = resolve;
          picture.onerror = () => reject(new Error("GIF 画面渲染失败"));
          picture.src =
            "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        });
        const canvas = document.createElement("canvas");
        canvas.width = outputWidth;
        canvas.height = outputHeight;
        const context = canvas.getContext("2d");
        context.fillStyle = background;
        context.fillRect(0, 0, outputWidth, outputHeight);
        context.drawImage(picture, 0, 0);
        snapshots.push(
          context.getImageData(0, 0, outputWidth, outputHeight).data,
        );
        canvas.width = canvas.height = 0;
        progress(Math.round((time / duration) * 85));
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      const { GIFEncoder, quantize, applyPalette } = window.GIFKit;
      const gif = GIFEncoder();
      const palette = quantize(snapshots[snapshots.length - 1], 192);
      snapshots.forEach((rgba, index) => {
        gif.writeFrame(applyPalette(rgba, palette), outputWidth, outputHeight, {
          palette,
          delay: index === snapshots.length - 1 ? 800 : step,
          repeat: -1,
        });
        progress(85 + Math.round(((index + 1) / snapshots.length) * 15));
      });
      gif.finish();
      return new Blob([gif.bytes()], { type: "image/gif" });
    } finally {
      frame.remove();
    }
  };
})();
