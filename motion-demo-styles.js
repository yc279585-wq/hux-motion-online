window.InteractionDemoCSS = String.raw`
:root {
  color-scheme: light;
  --page: #f8f7fc;
  --surface: #ffffffeb;
  --ink: #22263a;
  --muted: #66647a;
  --line: #dfdbea;
  --accent: #6450c6;
  --accent-soft: #ede8ff;
  --fill: linear-gradient(120deg, #6c57ce, #5844a9);
  --on-accent: #fff;
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --page: #191719;
  --surface: #262225ee;
  --ink: #f1ede7;
  --muted: #b3aaa0;
  --line: #514536;
  --accent: #e3bf83;
  --accent-soft: #3b3023;
  --fill: linear-gradient(120deg, #ebce98, #c29c60);
  --on-accent: #241c12;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html, body { margin: 0; min-height: 100%; overscroll-behavior: none; }
body { padding: 28px 24px 18px; background: var(--page); color: var(--ink); font: 15px/1.6 "PingFang SC", "Microsoft YaHei", system-ui, sans-serif; }
button, input, textarea { font: inherit; }
button, a, input { -webkit-tap-highlight-color: transparent; }
button { cursor: pointer; }
button:disabled { cursor: wait; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
h2, p { margin: 0; }
h2 { font-size: 25px; line-height: 1.35; font-weight: 600; }
h2 small { font-size: 14px; font-weight: 400; color: var(--muted); }
button { color: inherit; background: none; border: 0; }
label { display: block; font-size: 14px; }
input:not([type="range"]):not([type="checkbox"]):not([type="file"]), textarea {
  display: block; width: 100%; padding: 12px 14px; margin-top: 8px;
  color: var(--ink); border: 1px solid var(--line); background: var(--page); border-radius: 12px;
  transition: box-shadow .24s, border-color .24s, transform .24s;
}
input:focus, textarea:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); }
textarea { min-height: 100px; resize: vertical; }
.demo-root { min-height: calc(100vh - 100px); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; padding-block: 12px; }
.demo-card { width: min(100%, 380px); padding: 26px; border: 1px solid var(--line); border-radius: 24px; background: var(--surface); box-shadow: 0 12px 30px #0000000a, inset 0 1px 0 #ffffff12; }
.demo-card > * + * { margin-top: 16px; }
.eyebrow { color: var(--accent); font-size: 13px; font-weight: 500; }
.demo-caption { color: var(--muted); font-size: 13px; line-height: 1.6; }
.demo-primary, .demo-secondary { min-height: 42px; padding: 10px 19px; border-radius: 12px; font-size: 14px; font-weight: 500; line-height: 1.4; display: inline-flex; justify-content: center; align-items: center; gap: 8px; transition: transform .25s, background .25s, border-radius .3s; position: relative; }
.demo-primary { background: var(--fill); color: var(--on-accent); box-shadow: 0 4px 14px #00000010; }
.demo-secondary { border: 1px solid var(--line); background: var(--surface); }
.demo-primary:active, .demo-secondary:active { transform: scale(.97); }
.demo-card > .demo-primary { width: 100%; }
.demo-footer { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 18px; border-top: 1px solid var(--line); color: var(--muted); font-size: 12px; }
.demo-footer button { flex: none; color: var(--accent); padding: 5px 10px; border: 1px solid var(--line); border-radius: 8px; }
.demo-tabs { position: relative; display: flex; width: min(100%, 490px); padding: 5px; gap: 4px; border: 1px solid var(--line); background: var(--accent-soft); border-radius: 16px; }
.demo-tabs button { position: relative; z-index: 1; flex: 1; min-width: 0; padding: 11px 13px; border-radius: 11px; color: var(--muted); white-space: nowrap; transition: color .3s, background .3s; }
.demo-tabs button[aria-selected="true"], .demo-tabs button[aria-pressed="true"] { color: var(--ink); }
.demo-tabs button[aria-pressed="true"] { background: var(--surface); box-shadow: 0 2px 8px #0000000a; }
.tab-track { position: absolute; inset: 5px auto 5px 0; background: var(--surface); border-radius: 11px; box-shadow: 0 2px 10px #00000012; transition: transform .3s cubic-bezier(.22,.8,.25,1), width .3s; }
.plan-card { max-width: 365px; }
.plan-card h2 { font-size: 28px; }
.plan-card .demo-tabs { margin-bottom: 24px; }
.price { display: flex; align-items: baseline; gap: 5px; }
.price > span { align-self: flex-start; margin-top: 9px; font-size: 22px; }
.price strong { font-size: 58px; line-height: 1.1; font-weight: 600; letter-spacing: -.035em; }
.price small { color: var(--muted); font-size: 16px; }
.plan-note { font-size: 14px; color: var(--muted); }
.feature-list { padding: 0; list-style: none; color: var(--muted); font-size: 14px; }
.feature-list li { padding-block: 6px; }
.feature-list li::before { content: "✓"; display: inline-grid; place-items: center; width: 22px; height: 22px; margin-right: 10px; border-radius: 50%; background: var(--accent-soft); color: var(--accent); }
.action-demo { text-align: center; }
.action-demo > p { margin-top: 22px; }
.action-button { min-width: 150px; }
.action-button.loading::before { content: ""; height: 14px; width: 14px; border: 2px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: spin .8s linear infinite; }
.dust-out { animation: dust .5s ease-out; }
.burst { position: absolute; left: 50%; top: 50%; width: 5px; height: 5px; background: var(--accent); border-radius: 50%; animation: burst .6s ease-out forwards; pointer-events: none; }
.hold-button { isolation: isolate; position: relative; overflow: hidden; min-width: 230px; min-height: 56px; padding: 14px 24px; border: 1px solid var(--line); border-radius: 16px; background: var(--accent-soft); }
.hold-button i { z-index: -1; position: absolute; inset: 0; transform: scaleX(0); transform-origin: left; background: var(--fill); transition: transform .8s linear; opacity: .65; }
.range-demo, .input-demo { width: min(100%, 340px); }
.range-demo output { display: block; font-size: 46px; font-weight: 500; color: var(--accent); text-align: center; margin-block: 14px; }
input[type="range"] { --fill: 40%; display: block; width: 100%; height: 9px; appearance: none; border-radius: 9px; background: linear-gradient(to right, var(--accent) var(--fill), var(--accent-soft) var(--fill)); cursor: pointer; margin: 24px 0; }
input[type="range"]::-webkit-slider-thumb { appearance: none; width: 25px; height: 25px; border: 3px solid var(--surface); border-radius: 50%; background: var(--accent); box-shadow: 0 2px 12px #0002; transition: transform .2s; }
input[type="range"]:active::-webkit-slider-thumb { transform: scale(1.2); }
input[type="range"]::-moz-range-thumb { width: 22px; height: 22px; border: 3px solid var(--surface); border-radius: 50%; background: var(--accent); }
.dial-face { position: relative; height: 140px; width: 140px; border-radius: 50%; background: repeating-conic-gradient(var(--line) 0deg 2deg, transparent 2deg 15deg), radial-gradient(circle,var(--surface) 65%,transparent 66%); margin: 20px auto; border: 1px solid var(--line); }
.dial-face i { position: absolute; height: 48px; width: 3px; top: 22px; left: calc(50% - 1px); background: var(--accent); transform-origin: bottom center; transition: transform .3s; }
.strength-track { height: 5px; width: 100%; margin-top: 13px; border-radius: 6px; background: var(--accent-soft); overflow: hidden; }
.strength-track i { display: block; height: 100%; width: 0; background: var(--accent); transition: width .35s ease-out; }
.input-demo .demo-caption { margin-top: 12px; }
.otp-row { display: flex; gap: 9px; }
.otp-row input { width: 54px !important; height: 62px; text-align: center; font-size: 24px; }
.toggle-demo { display: flex; align-items: center; gap: 26px; font-size: 17px; }
[role="switch"] { width: 60px; height: 34px; border: 1px solid var(--line); border-radius: 30px; background: var(--accent-soft); padding: 3px; transition: background .3s; }
[role="switch"] i { display: block; width: 26px; height: 26px; border-radius: 50%; background: var(--surface); box-shadow: 0 2px 6px #0002; transition: transform .3s cubic-bezier(.2,.8,.2,1.15); }
[role="switch"][aria-checked="true"] { background: var(--accent); }
[role="switch"][aria-checked="true"] i { transform: translateX(25px); }
.stepper { display: flex; align-items: center; gap: 22px; padding: 8px; background: var(--surface); border: 1px solid var(--line); border-radius: 18px; }
.stepper button { font-size: 25px; width: 44px; height: 44px; border-radius: 10px; background: var(--accent-soft); }
.stepper output { min-width: 50px; text-align: center; font-size: 32px; }
.rating { display: flex; gap: 5px; }
.rating button { font-size: 38px; color: var(--line); transition: transform .2s, color .3s; }
.rating button[aria-pressed="true"] { color: var(--accent); transform: scale(1.06); }
.tag-list { display: flex; flex-wrap: wrap; gap: 7px; }
.tag { padding: 5px 9px; border-radius: 8px; color: var(--accent); background: var(--accent-soft); font-size: 13px; }
.checklist label { display: flex; align-items: center; gap: 12px; padding-block: 9px; }
input[type="checkbox"] { accent-color: var(--accent); width: 19px; height: 19px; }
.checklist input:checked + span { opacity: .55; text-decoration: line-through; }
.popover-anchor { position: relative; min-height: 160px; padding-top: 12px; }
.demo-popover { position: absolute; top: 64px; left: 50%; transform: translateX(-50%); width: 220px; padding: 10px; border: 1px solid var(--line); border-radius: 16px; background: var(--surface); box-shadow: 0 12px 25px #0002; }
.demo-popover button { display: block; width: 100%; padding: 10px; text-align: left; border-radius: 8px; font-size: 14px; }
.demo-popover button:hover { background: var(--accent-soft); }
.demo-popover p { font-size: 13px; color: var(--muted); }
.file-drop { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 30px; border: 1px dashed var(--line); border-radius: 20px; background: var(--surface); cursor: pointer; }
.file-drop strong { font-size: 32px; color: var(--accent); }
.file-drop input { width: 220px; font-size: 12px; }
.file-drop.dragging { border-color: var(--accent); background: var(--accent-soft); }
.signature { width: 100%; height: auto; border-radius: 12px; background: var(--page); border: 1px solid var(--line); touch-action: none; }
.wheel-demo { display: grid; text-align: center; width: 180px; padding: 12px; border: 1px solid var(--line); background: var(--surface); border-radius: 20px; }
.wheel-demo button { color: var(--muted); font-size: 24px; }
.wheel-demo output { border-block: 1px solid var(--line); padding: 12px; font-size: 30px; color: var(--accent); }
.page-demo { text-align: center; width: 300px; padding: 35px; border: 1px solid var(--line); border-radius: 20px; background: var(--surface); }
.page-title { font-size: 25px; margin-bottom: 35px; }
.page-dots { display: flex; justify-content: center; gap: 8px; }
.page-dots button { width: 9px; height: 9px; padding: 0; border-radius: 20px; background: var(--line); transition: width .3s, background .3s; }
.page-dots button[aria-pressed="true"] { width: 28px; background: var(--accent); }
.command-list { margin-top: 14px; display: grid; gap: 4px; }
.command-list button { padding: 9px; border-radius: 8px; text-align: left; }
.command-list button:hover { background: var(--accent-soft); }
.mini-workspace { width: 100%; max-width: 440px; display: flex; min-height: 225px; border: 1px solid var(--line); background: var(--surface); border-radius: 18px; overflow: hidden; }
.mini-sidebar { width: 175px; flex: none; background: var(--accent-soft); transition: width .35s; padding: 12px; }
.mini-sidebar > div, .mini-sidebar button { display: flex; gap: 12px; padding: 12px 8px; white-space: nowrap; overflow: hidden; }
.mini-sidebar i { min-width: 17px; font-style: normal; }
.mini-sidebar.collapsed { width: 61px; }
.mini-sidebar.collapsed span { opacity: 0; }
.mini-content { align-self: center; margin: auto; font-size: 18px; color: var(--muted); }
.dock { display: flex; gap: 9px; align-items: end; padding: 13px; background: var(--surface); border: 1px solid var(--line); border-radius: 22px; }
.dock button { height: 53px; width: 53px; border-radius: 14px; background: var(--accent-soft); color: var(--accent); font-size: 28px; transition: transform .25s cubic-bezier(.2,.8,.2,1.2); }
.dock button:hover, .dock button:focus-visible { transform: translateY(-8px) scale(1.16); }
.dock button.active { box-shadow: inset 0 -3px 0 var(--accent); }
.panel-layer { border: 1px solid var(--line); padding: 18px; border-radius: 12px; transition: transform .35s; }
.stack-panel.open .panel-layer:first-child { transform: translateX(-7px) scale(.96); opacity: .55; }
.stack-panel.open .panel-layer:last-of-type { transform: translateX(7px); }
.step-list { display: grid; gap: 18px; }
.step-item { display: flex; align-items: center; gap: 12px; color: var(--muted); transition: color .3s; }
.step-item i { display: grid; place-items: center; width: 28px; height: 28px; border: 1px solid var(--line); border-radius: 50%; font-size: 13px; font-style: normal; transition: background .3s; }
.step-item.complete { color: var(--ink); }
.step-item.complete i { background: var(--accent); color: var(--page); }
.stat-value { font-size: 60px; line-height: 1.2; font-weight: 500; display: block; }
.avatar-row { display: flex; padding-left: 8px; }
.avatar-row i { display: grid; place-items: center; width: 40px; height: 40px; margin-left: -8px; border: 3px solid var(--surface); border-radius: 50%; font-style: normal; color: var(--accent); background: var(--accent-soft); }
.focus-lines { display: grid; gap: 12px; }
.focus-lines i { display: block; height: 9px; border-radius: 9px; background: var(--line); transition: opacity .4s, filter .4s; }
.focus-lines i:nth-child(2) { width: 80%; }
.focus-lines i:nth-child(3) { width: 65%; }
.focused .focus-lines { opacity: .2; filter: blur(4px); }
.status-island { display: flex; align-items: center; justify-content: center; gap: 12px; width: 235px; max-width: 100%; min-height: 54px; padding: 12px 22px; border-radius: 30px; background: var(--ink); color: var(--page); transition: width .4s, min-height .4s, border-radius .4s; }
.status-island i { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); flex: none; }
.status-island.expanded { width: 360px; min-height: 90px; border-radius: 22px; }
.cover-art { width: 72px; height: 72px; flex: none; border-radius: 18px; display: grid; place-items: center; background: var(--fill); color: var(--on-accent); font-size: 32px; }
.glass-player { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.glass-player > * { margin-top: 0 !important; }
.glass-player h2 { font-size: 20px; }
.glass-player > button { margin-top: 12px !important; }
.audio-bars { height: 42px; display: flex; align-items: center; justify-content: center; gap: 5px; }
.audio-bars i { width: 4px; height: 10px; background: var(--accent); border-radius: 4px; }
.playing .audio-bars i { animation: audio .75s calc(var(--n) * -.09s) ease-in-out infinite alternate; }
.avatar-large { display: grid; place-items: center; width: 72px; height: 72px; background: var(--accent-soft); color: var(--accent); border-radius: 24px; font-size: 28px; }
.profile-card { text-align: center; }
.avatar-large { margin-inline: auto; }
.profile-details { color: var(--muted); padding: 12px; background: var(--page); border-radius: 12px; font-size: 14px; }
.detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 18px; }
.detail-grid span { color: var(--muted); font-size: 12px; }
.detail-grid strong { display: block; color: var(--ink); font-size: 22px; font-weight: 500; }
.card-details { font-size: 14px; line-height: 1.75; color: var(--muted); }
.interactive-card { transition: transform .3s, border-radius .4s; }
.card-open { border-radius: 18px; }
.ticket-card { border-style: dashed; }
.lens-card { background: radial-gradient(circle at var(--lens-x, 50%) var(--lens-y, 50%), var(--accent-soft), var(--surface) 65%); }
.card-deck { position: relative; height: 235px; width: min(100%, 340px); perspective: 850px; }
.deck-card { position: absolute; inset: 15px; padding: 26px; border: 1px solid var(--line); border-radius: 22px; background: var(--surface); transform: translateY(calc(var(--i) * -7px)) rotate(calc(var(--i) * 2deg - 2deg)); transition: transform .4s; }
.deck-card h2 { font-size: 24px; margin-block: 24px; }
.fan-deck.fanned .deck-card { transform: rotate(calc(var(--i) * 15deg - 15deg)) translateY(calc(var(--i) * -8px)); transform-origin: bottom center; }
.prompt-card textarea { min-height: 110px; }
.button-row { display: flex; flex-wrap: wrap; gap: 9px; }
.ai-state { text-align: center; }
.ai-state > * + * { margin-top: 24px; }
.energy-orb { width: 125px; height: 125px; margin-inline: auto; border-radius: 50%; background: radial-gradient(circle at 32% 30%, var(--surface), var(--accent) 36%, var(--accent-soft) 70%); box-shadow: inset -12px -15px 25px #0003, 0 0 30px var(--accent-soft); position: relative; overflow: hidden; }
.energy-orb i { position: absolute; inset: 10px; border: 2px solid #ffffff70; border-radius: 45%; transform: rotate(35deg); }
.playing .energy-orb { animation: orb 1.2s ease-in-out infinite alternate; }
.playing .energy-orb i { animation: spin 1.2s linear infinite; }
.thinking-dots { display: flex; justify-content: center; gap: 9px; min-height: 40px; }
.thinking-dots i { width: 15px; height: 15px; border-radius: 50%; background: var(--accent); }
.playing .thinking-dots i { animation: dots .8s ease-in-out infinite alternate; }
.playing .thinking-dots i:nth-child(2) { animation-delay: .13s; }
.playing .thinking-dots i:nth-child(3) { animation-delay: .26s; }
.face-frame { width: 140px; height: 140px; position: relative; display: grid; place-items: center; border: 2px solid var(--line); border-radius: 30px; font-size: 65px; color: var(--accent); overflow: hidden; }
.face-frame i { position: absolute; top: 0; left: 0; right: 0; height: 3px; background: var(--accent); opacity: 0; }
.scanning .face-frame i { opacity: .7; animation: scan .8s ease-in-out infinite alternate; }
.text-demo { width: 100%; text-align: center; }
.text-demo > * + * { margin-top: 24px; }
.animated-text { font-size: clamp(22px, 5vw, 34px); font-weight: 500; min-height: 1.6em; overflow-wrap: anywhere; }
.marked { background: linear-gradient(var(--accent-soft),var(--accent-soft)) 0 75% / 0 45% no-repeat; animation: marker .7s ease-out forwards; }
.weight-letter { display: inline-block; animation: weight 1.3s calc(var(--n) * .08s) ease-in-out 1; }
.read-letter { animation: read .5s ease-out; }
.animated-text a { color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: 7px; }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes dust { to { opacity: 0; filter: blur(6px); transform: translateY(-18px) scale(1.05); } }
@keyframes burst { to { transform: translate(var(--x), var(--y)); opacity: 0; } }
@keyframes audio { to { height: 35px; } }
@keyframes orb { to { transform: scale(1.06) rotate(8deg); filter: saturate(1.3); } }
@keyframes dots { to { transform: translateY(-9px) scale(.7); opacity: .45; } }
@keyframes scan { to { transform: translateY(135px); } }
@keyframes marker { to { background-size: 100% 45%; } }
@keyframes weight { 50% { font-weight: 900; transform: translateY(-3px); color: var(--accent); } }
@keyframes read { from { color: var(--accent); opacity: .2; } to { color: var(--ink); opacity: 1; } }
@media (max-width: 420px) {
  body { padding: 18px 14px 14px; }
  .demo-card { padding: 20px; }
  .demo-tabs button { padding-inline: 8px; font-size: 13px; }
  .toggle-demo { font-size: 15px; gap: 15px; }
  .demo-footer { align-items: start; }
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .001ms !important; animation-iteration-count: 1 !important; transition-duration: .001ms !important; }
}
`;

// Shared elevation for control surfaces, including UI reference variants.
window.InteractionDemoCSS += String.raw`
:root{
 --control-surface-shadow:0 3px 12px rgba(30,38,65,.11),0 1px 3px rgba(30,38,65,.05);
 --control-icon-shadow:0 1px 2px rgba(30,38,65,.16);
}
:root[data-theme=dark]{
 --control-surface-shadow:0 3px 12px rgba(0,0,0,.3),0 1px 3px rgba(0,0,0,.18);
 --control-icon-shadow:0 1px 2px rgba(0,0,0,.3);
}
:root :is(.control-card,.demo-card,.sprite-frame,.sprite-backtop,.display-collapse,.reference-slider,
 .choice-reference,.wheel-picker,.local-float-panel,.local-cascader,.upload-file,.upload-tile,
 .overlay-panel,.op-switch,.reference-popover,.popup-phone,.feedback-case-button,
 .popover-trigger,.message-trigger,.wheel-reopen){box-shadow:var(--control-surface-shadow)}
.feedback-loading :is(.feedback-ring,.feedback-spokes){filter:drop-shadow(var(--control-icon-shadow))}
:root[data-theme=light] .input-reference .upload-file{background:#fff}
/* Odometer: a big number whose digit columns roll on their own springs, so a carry ripples
   left. Digits sit on a shallow drum with motion blur from their own speed; columns grow in
   and fold away. Shares its engine with rolling-counter (copied in, one script per component). */
.num{
  position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);cursor:pointer;
  font-family:inherit;font-size:min(64px,calc(100vw * .13));font-weight:600;letter-spacing:-.03em;color:var(--ink);
}
.num:focus-visible{outline:2px solid var(--accent);outline-offset:8px;border-radius:12px}
.odo{
  position:relative;display:inline-flex;align-items:center;height:1.32em;overflow:hidden;
  font-variant-numeric:tabular-nums;line-height:1;vertical-align:middle;
  -webkit-mask-image:linear-gradient(transparent,#000 20%,#000 80%,transparent);mask-image:linear-gradient(transparent,#000 20%,#000 80%,transparent);
}
.odo .col{position:relative;display:block;height:1em;flex:none;will-change:transform,width}
.odo .dg{position:absolute;left:50%;top:0;height:1em;line-height:1;will-change:transform,opacity}
.odo .sep,.odo .pre{display:block;flex:none;line-height:1;text-align:center;overflow:hidden}
.odo .pre{color:var(--muted);margin-right:.04em}
.odo .probe{position:absolute;left:0;top:0;visibility:hidden;line-height:1}

:root{--spring-settle:280 22;--count-width:380 22}
.odometer-demo{width:100%;text-align:center;color:var(--ink)}
.odometer-label{color:var(--muted);font-size:15px;margin-bottom:10px}
.odometer-value{display:flex;justify-content:center;align-items:baseline;gap:8px;min-height:100px}
.odometer-demo .num{position:relative;left:auto;top:auto;transform:none;font-size:clamp(34px,11vw,58px);font-family:inherit;white-space:nowrap;border-radius:12px;min-height:1.32em}
.odometer-unit{color:var(--muted);font-size:14px}
.odometer-note{font-size:12px;color:var(--muted);margin:10px 0 22px}
.odometer-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
.odometer-actions button{border:1px solid var(--line);background:var(--surface);color:var(--accent);border-radius:12px;padding:8px 12px;font-size:13px}
.odometer-actions button:active{background:var(--accent-soft)}

body:has(.odometer-demo){height:100dvh;padding:12px;background:transparent;overflow:hidden}body:has(.odometer-demo) .demo-root{height:100%;min-height:0;padding:0;gap:0}body:has(.odometer-demo) .demo-footer{display:none}.odometer-value{min-height:72px}.odometer-label{font-size:14px;margin-bottom:4px}.odometer-demo .num{font-size:clamp(30px,10vw,52px)}.odometer-note{margin:4px 0 12px}.odometer-actions button{padding:6px 10px;font-size:12px}
`;
