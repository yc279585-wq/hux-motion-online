(function () {
  "use strict";

  // This function is self-contained: it is also embedded in copied snippets.
  function createBITreemap(chart, sourceOption, settings = {}) {
    const BLOCK_MS = 600;
    const LABEL_MS = 300;
    const TOTAL_MS = BLOCK_MS + LABEL_MS;
    const reduce = settings.reducedMotion ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = chart.getDom();
    let option = sourceOption;
    let cells = [], previous = [], displayed = [];
    let mode = 'entrance', elapsed = 0, started = 0, frameId = 0, disposed = false;
    let hoverId = null, hoverFrom = {}, hoverAt = 0;
    const hoverScales = {};
    const originalPosition = root.style.position;
    if (getComputedStyle(root).position === 'static') root.style.position = 'relative';
    const tooltip = document.createElement('div');
    tooltip.className = 'bi-treemap-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.style.cssText = 'position:absolute;z-index:10;pointer-events:none;padding:9px 12px;border:1px solid;border-radius:8px;font:13px/1.5 "PingFang SC","Microsoft YaHei",sans-serif;white-space:nowrap;box-shadow:0 4px 14px #0002;opacity:0;transform:translateY(4px);transition:opacity 120ms linear,transform 120ms ease-out;';
    root.append(tooltip);

    const clamp = value => Math.min(1, Math.max(0, value));
    const cubicOut = value => 1 - Math.pow(1 - clamp(value), 3);
    const lerp = (a, b, t) => a + (b - a) * t;
    function readData(nextOption) {
      const series = Array.isArray(nextOption.series) ? nextOption.series : [nextOption.series];
      const tree = series.find(item => item.type === 'treemap') || series[0];
      return (tree.data || []).filter(item => Number.isFinite(item.value) && item.value > 0)
        .map((item, index) => ({ id: String(item.id ?? item.name ?? index), name: String(item.name ?? index), value: item.value,
          color: item.itemStyle?.color || nextOption.color?.[index % nextOption.color.length] || '#5070ee82' }));
    }
    // Binary area partitioning uses stable IDs and deterministic order.
    function layout(data) {
      const width = Math.max(1, chart.getWidth() - 16), height = Math.max(1, chart.getHeight() - 16);
      const out = [];
      function split(items, x, y, w, h) {
        if (!items.length) return;
        if (items.length === 1) { out.push({ ...items[0], x, y, w, h }); return; }
        const total = items.reduce((sum, item) => sum + item.value, 0);
        let index = 1, sum = items[0].value;
        while (index < items.length - 1 && Math.abs(sum + items[index].value - total / 2) < Math.abs(sum - total / 2)) sum += items[index++].value;
        const ratio = sum / total;
        if (w >= h) { split(items.slice(0,index),x,y,w*ratio,h); split(items.slice(index),x+w*ratio,y,w*(1-ratio),h); }
        else { split(items.slice(0,index),x,y,w,h*ratio); split(items.slice(index),x,y+h*ratio,w,h*(1-ratio)); }
      }
      split(data, 8, 8, width, height);
      return out;
    }
    function refreshLayout() { cells = layout(readData(option)); }
    function hideTooltip() { tooltip.style.opacity = '0'; tooltip.style.transform = 'translateY(4px)'; }
    function placeTooltip(cell, event) {
      tooltip.textContent = cell.name + '：' + cell.value + (settings.unit ?? '%');
      tooltip.style.color = option.textStyle?.color || '#1c2540';
      tooltip.style.background = option.tooltip?.backgroundColor || '#fff';
      tooltip.style.borderColor = option.tooltip?.borderColor || '#dfe5f0';
      const x = event?.offsetX ?? cell.x + cell.w / 2;
      const y = event?.offsetY ?? cell.y + cell.h / 2;
      tooltip.style.left = Math.max(4, Math.min(x + 12, chart.getWidth() - tooltip.offsetWidth - 4)) + 'px';
      tooltip.style.top = Math.max(4, Math.min(y + 12, chart.getHeight() - tooltip.offsetHeight - 4)) + 'px';
      tooltip.style.opacity = '1'; tooltip.style.transform = 'translateY(0)';
    }
    function hover(id, event) {
      if (mode !== 'steady' || disposed) return;
      if (hoverId !== id) {
        hoverFrom = { ...hoverScales }; hoverId = id; hoverAt = performance.now();
        cancelAnimationFrame(frameId); frameId = requestAnimationFrame(tickHover);
      }
      const cell = cells.find(item => item.id === id);
      if (cell) placeTooltip(cell,event); else hideTooltip();
    }
    function tickHover(now) {
      if (disposed || mode !== 'steady') return;
      const p = reduce ? 1 : cubicOut((now-hoverAt)/120);
      cells.forEach(cell => { hoverScales[cell.id] = lerp(hoverFrom[cell.id] || 1, hoverId===cell.id?1.018:1, p); });
      draw(elapsed);
      if (p < 1) frameId = requestAnimationFrame(tickHover);
    }
    function draw(time) {
      elapsed = Math.max(0, time);
      const entrance = mode === 'entrance';
      const p = reduce ? 1 : cubicOut(elapsed / BLOCK_MS);
      const opacity = reduce || !entrance ? 1 : clamp((elapsed - BLOCK_MS) / LABEL_MS);
      const old = new Map(previous.map(cell => [cell.id, cell]));
      displayed = cells.map(cell => {
        if (mode === 'update') {
          const from = old.get(cell.id) || { ...cell, x:cell.x+cell.w/2, y:cell.y+cell.h/2, w:0, h:0 };
          return { ...cell, x:lerp(from.x,cell.x,p), y:lerp(from.y,cell.y,p), w:lerp(from.w,cell.w,p), h:lerp(from.h,cell.h,p) };
        }
        return { ...cell };
      });
      const groups = displayed.map(cell => {
        const scale = entrance ? p : (hoverScales[cell.id] || 1);
        const cx = cell.x + cell.w / 2;
        const cy = cell.y + cell.h / 2;
        const gap = 3;
        const active = hoverId===cell.id && mode==='steady';
        return {type:'group',id:'bi-tile-'+cell.id,$action:'merge',x:cx-cell.w/2,y:cy-cell.h/2,originX:cell.w/2,originY:cell.h/2,scaleX:scale,scaleY:scale,z:active?20:1,
          onmouseover:event=>hover(cell.id,event),onmousemove:event=>hover(cell.id,event),onmouseout:()=>hover(null),
          children:[
            {type:'rect',id:'bi-block-'+cell.id,z:active?20:1,shape:{x:gap/2,y:gap/2,width:Math.max(0,cell.w-gap),height:Math.max(0,cell.h-gap)},style:{fill:cell.color,stroke:active?'#e4ebff':'transparent',lineWidth:active?2:0}},
            {type:'text',id:'bi-label-'+cell.id,z:active?21:2,silent:true,x:cell.w/2,y:cell.h/2,style:{text:cell.name,fill:option.textStyle?.color||'#fff',font:'600 13px "PingFang SC","Microsoft YaHei",sans-serif',align:'center',verticalAlign:'middle',opacity:cell.w<42||cell.h<24?0:opacity}}
          ]};
      });
      chart.setOption({animation:false,tooltip:{show:false},series:[],graphic:{elements:groups}},{replaceMerge:['series'],lazyUpdate:false});
      root.dataset.treemapPhase = entrance ? (elapsed < BLOCK_MS?'blocks':elapsed<TOTAL_MS?'labels':'steady') : mode;
      root.dataset.treemapHover = hoverId || '';
      root.dataset.treemapElapsed = String(Math.round(elapsed));
      root.dataset.treemapLabelOpacity = String(opacity);
      root.dataset.treemapBlockScale = String(entrance ? p : 1);
    }
    function tick(now) {
      if(disposed) return;
      const end=mode==='update'?BLOCK_MS:TOTAL_MS;
      const time=Math.min(end,now-started);
      draw(time);
      if(time<end) frameId=requestAnimationFrame(tick);
      else {mode='steady';draw(end);}
    }
    function play() {
      cancelAnimationFrame(frameId); hideTooltip(); hoverId=null; cells.forEach(cell=>{hoverScales[cell.id]=1;}); previous=[];mode='entrance';refreshLayout();
      chart.clear();draw(reduce?TOTAL_MS:0);
      if(reduce){mode='steady';draw(TOTAL_MS);} else {started=performance.now();frameId=requestAnimationFrame(tick);}
      return api;
    }
    function update(next) {
      cancelAnimationFrame(frameId);hideTooltip();hoverId=null;cells.forEach(cell=>{hoverScales[cell.id]=1;});
      previous=displayed.map(cell=>({...cell}));
      option=Array.isArray(next)?{...option,series:[{type:'treemap',data:next}]}:next;
      refreshLayout();
      // Clear stale graphic IDs once when category membership changes; keep the geometry snapshot for interpolation.
      if(cells.length!==previous.length||cells.some(cell=>!previous.some(old=>old.id===cell.id)))chart.clear();
      mode='update';draw(reduce?BLOCK_MS:0);
      if(reduce){mode='steady';draw(BLOCK_MS);}else{started=performance.now();frameId=requestAnimationFrame(tick);}
      return api;
    }
    function seek(time) {cancelAnimationFrame(frameId);mode='entrance';draw(time);if(time>=TOTAL_MS){mode='steady';draw(time);}return api;}
    function cancel() {cancelAnimationFrame(frameId);disposed=true;observer?.disconnect();tooltip.remove();root.style.position=originalPosition;}
    const observer = typeof ResizeObserver==='function'?new ResizeObserver(()=>{
      if(disposed)return;refreshLayout();draw(elapsed);
    }):null;
    observer?.observe(root);
    const api={play,update,seek,cancel,getState:()=>({phase:root.dataset.treemapPhase,elapsed,labelOpacity:Number(root.dataset.treemapLabelOpacity),blockScale:Number(root.dataset.treemapBlockScale),cells:displayed.map(cell=>({...cell})),hoverId})};
    refreshLayout();
    return api;
  }
  window.BITreemap={create:createBITreemap};
})();
