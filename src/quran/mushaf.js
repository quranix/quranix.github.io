/* Mushaf reader: page renderer, footer, ayah picker and settings sheet.
 * Edit rules: see README.md. */
(function(){
  const style = document.createElement("style");
  style.id = "qx-mushaf-styles";
  style.textContent = [
    "/* Quranix Mushaf styles — injected by src/quran/mushaf/mushaf.js */",
    ".qx-mushaf-overlay{position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;width:100%;height:100dvh;min-height:0;background:var(--qx-bg);color:var(--qx-text-color);padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom);box-sizing:border-box}",
    "body.qx-mushaf-open>header,body.qx-mushaf-open.qx-mushaf-full>#nav{display:none}",
    // Mouse PCs keep the [SIDEBAR] beside the Mushaf; everything else hides the bottom bar
    "@media not all and (min-width:900px) and (hover:hover) and (pointer:fine){body.qx-mushaf-open>#nav{display:none}}",
    "@media (min-width:900px) and (hover:hover) and (pointer:fine){body:not(.qx-mushaf-full)>.qx-mushaf-overlay{left:calc(var(--qx-side-w) + env(safe-area-inset-left));width:auto}}",
    "html:has(body.qx-mushaf-open),body.qx-mushaf-open{overflow:hidden;overscroll-behavior:none}",
    ".qx-mushaf-overlay.qx-mushaf-controls-hidden .qx-mushaf-header,.qx-mushaf-overlay.qx-mushaf-controls-hidden .qx-mushaf-toolbar,.qx-mushaf-overlay.qx-mushaf-controls-hidden .qx-mushaf-status,.qx-mushaf-overlay.qx-mushaf-controls-hidden .qx-mushaf-navigation{display:none}",
    ".qx-mushaf-header{position:relative;display:flex;align-items:center;justify-content:space-between;background:var(--qx-card-bg)}",
    ".qx-mushaf-header strong{font-size:var(--qx-fs-lg)}",
    ".qx-mushaf-actions{display:flex;align-items:center;gap:8px}",
    ".qx-mushaf-iconbtn{padding:0;border-radius:50%;color:var(--qx-text-color);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}",
    ".qx-mushaf-toolbar{display:flex;align-items:center;justify-content:flex-start;gap:8px;padding:6px 10px;background:transparent}",
    ".qx-mushaf-toolbar select{flex:1;min-width:0;max-width:260px;min-height:36px;padding:5px 10px;border:1px solid var(--qx-border);border-radius:var(--qx-radius);background:var(--qx-bg);color:var(--qx-text-color);font:inherit}",
    ".qx-mushaf-pagebox{display:flex;align-items:center;gap:4px;min-height:36px;padding:0 10px;border:1px solid var(--qx-border);border-radius:var(--qx-radius);background:var(--qx-bg);color:var(--qx-text-color);flex:none}",
    ".qx-mushaf-pagebox input{width:46px;min-height:0;padding:0;border:0;background:transparent;color:inherit;font:inherit;text-align:center;-moz-appearance:textfield;appearance:textfield}",
    ".qx-mushaf-pagebox input::-webkit-outer-spin-button,.qx-mushaf-pagebox input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}",
    ".qx-mushaf-pagebox input:focus{outline:none}",
    ".qx-mushaf-pagebox:focus-within{border-color:var(--qx-main-color)}",
    ".qx-mushaf-page-count{font-size:var(--qx-fs-sm);color:var(--qx-meta-color);white-space:nowrap}",
    ".qx-mushaf-status{flex:none;margin:0;padding:8px 12px;text-align:center;color:var(--qx-meta-color);font-size:var(--qx-fs-sm)}",
    ".qx-mushaf-status:empty{display:none}",
    ".qx-mushaf-status .qx-btn{margin-inline-start:8px}",
    ".qx-mushaf-viewport{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:flex;justify-content:center;align-items:flex-start;padding:8px 8px 16px;background:var(--qx-outer-bg)}",
    ".qx-mushaf-viewport>.qx-mushaf-page{margin:auto}",
    ".qx-mushaf-page{position:relative;width:min(100%,500px);height:auto;aspect-ratio:5/7;flex:none;box-sizing:border-box;display:grid;grid-template-rows:repeat(15,minmax(0,1fr));padding:0 2.35%;border:1px solid #d6d0c4;background:#fff;color:#171717;box-shadow:0 3px 16px rgba(0,0,0,.12);line-height:1.25;white-space:nowrap;direction:rtl;text-align:right;overflow:hidden;filter:brightness(var(--qx-mushaf-bright,1))}",
    ".qx-mushaf-indopak{font-family:\"DigitalKhatt IndoPak\",\"Scheherazade New\",serif;background-image:none}",
    ".qx-mushaf-indopak.qx-mushaf-surah-start{background-image:none}",
    ".qx-mushaf-madina{font-family:\"DigitalKhatt New Madina\",\"Scheherazade New\",serif;background-image:none}",
    ".qx-mushaf-madina.qx-mushaf-surah-start{background-image:none}",
    ".qx-mushaf-frame{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%;pointer-events:none;overflow:visible}",
    ".qx-mushaf-line{position:relative;z-index:1;min-width:0;max-width:100%;margin-block:auto;padding-block:.045em;box-sizing:border-box;line-height:1.25;white-space:nowrap;overflow:visible;text-align:justify;text-align-last:justify;font-weight:400}",
    ".qx-mushaf-line:first-child{padding-top:.4em}",
    ".qx-mushaf-sura,.qx-mushaf-basmala{width:100%;text-align:center;text-align-last:center;position:relative}",
    ".qx-mushaf-sura{width:90%;margin-inline:auto;background-position:top;background-repeat:no-repeat;background-size:contain;background-origin:content-box;background-clip:content-box;box-sizing:content-box;padding-block:.20em}",
    ".qx-mushaf-madina .qx-mushaf-sura{background-image:url(assets/images/sura-heading-madani.svg)}",
    ".qx-mushaf-indopak .qx-mushaf-sura{background-image:url(assets/images/sura-heading-indopak.svg)}",
    ".qx-mushaf-sura-text{position:relative;font-size:.88em}",
    ".qx-mushaf-initial .qx-mushaf-sura{grid-row:auto;margin-block:0}",
    ".qx-mushaf-initial .qx-mushaf-sura-text{display:inline-block}",
    ".qx-mushaf-page:not(.qx-mushaf-initial) .qx-mushaf-sura{height:100%;margin-block:0;padding:.20em 0;box-sizing:border-box;display:flex;align-items:center;justify-content:center;background-position:center}",
    ".qx-mushaf-content{word-spacing:.1px;transform-origin:right center}",
    ".qx-mushaf-sura{font-size:.88em}",
    ".qx-mushaf-basmala{top:-.2em;font-size:.95em}",
    ".qx-mushaf-bism-feature{font-feature-settings:\"bism\"}",
    ".qx-mushaf-basm-feature{font-feature-settings:\"basm\"}",
    ".qx-mushaf-sajda{position:relative}",
    ".qx-mushaf-sajda::before{content:\"\";position:absolute;right:0;top:14%;width:100%;border-bottom:.08em solid rgba(0,0,0,.8)}",
    ".qx-mushaf-navigation{display:flex;flex-direction:column;background:var(--qx-card-bg)}",
    ".qx-mushaf-info{justify-content:space-between;gap:8px;color:var(--qx-meta-color)}",
    ".qx-mushaf-ayah-picker-trigger{border:0;background:transparent;font:inherit;padding:6px 8px;border-radius:8px;cursor:pointer}",
    ".qx-mushaf-ayah-picker{display:flex;flex-wrap:wrap;gap:8px;padding:8px 4px;border-top:1px solid var(--qx-border)}",
    ".qx-mushaf-ayah-picker[hidden]{display:none}",
    ".qx-mushaf-ayah-picker select,.qx-mushaf-ayah-picker input{min-width:0;flex:1;min-height:36px;padding:6px 8px;border:1px solid var(--qx-border);border-radius:8px;background:var(--qx-bg);color:var(--qx-text-color);font:inherit}",
    ".qx-mushaf-ayah-picker button{padding:6px 14px;border:1px solid var(--qx-border);border-radius:8px;background:var(--qx-card-bg);color:var(--qx-text-color)}",
    ".qx-mushaf-footer-settings{width:32px;height:32px;flex:none}",
    ".qx-mushaf-info-surah{font-family:\"DigitalKhatt IndoPak\",\"Scheherazade New\",serif;font-size:1.05em;color:var(--qx-text-color);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".qx-mushaf-overlay[data-layout=\"madina15\"] .qx-mushaf-info-surah{font-family:\"DigitalKhatt New Madina\",\"Scheherazade New\",serif}",
    ".qx-mushaf-navrow{display:flex;align-items:center;direction:ltr}",
    ".qx-mushaf-navbtn{padding:0;border:0;border-radius:50%;color:var(--qx-text-color);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none}",
    ".qx-mushaf-navbtn:disabled{opacity:.35;cursor:not-allowed}",
    ".qx-mushaf-slider{flex:1;min-width:0;height:20px;margin:0;accent-color:var(--qx-main-color)}",
    ".qx-mushaf-sheetwrap{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;justify-content:flex-end;visibility:hidden;pointer-events:none;transition:visibility 0s .25s}",
    ".qx-mushaf-sheetwrap.open{visibility:visible;pointer-events:auto;transition:none}",
    ".qx-mushaf-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.45);opacity:0;transition:opacity .25s ease}",
    ".qx-mushaf-sheetwrap.open .qx-mushaf-backdrop{opacity:1}",
    ".qx-mushaf-sheet{position:relative;width:100%;max-width:560px;max-height:80%;margin:0 auto;overflow:auto;overscroll-behavior:contain;box-sizing:border-box;padding:0 16px calc(14px + env(safe-area-inset-bottom));background:var(--qx-card-bg);color:var(--qx-text-color);border:1px solid var(--qx-border);border-bottom:0;border-radius:18px 18px 0 0;transform:translateY(100%);transition:transform .25s ease}",
    ".qx-mushaf-sheetwrap.open .qx-mushaf-sheet{transform:translateY(0)}",
    ".qx-mushaf-sheet.dragging{transition:none}",
    ".qx-mushaf-sheet-head{position:sticky;top:0;z-index:1;padding:8px 0 8px;background:var(--qx-card-bg);touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none}",
    ".qx-mushaf-sheet-head strong{font-size:var(--qx-fs-lg)}",
    ".qx-mushaf-grabber{width:40px;height:4px;margin:0 auto 10px;border-radius:2px;background:color-mix(in srgb,var(--qx-meta-color) 55%,transparent)}",
    ".qx-mushaf-row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;border-top:1px solid var(--qx-border)}",
    ".qx-mushaf-row-label{min-width:0;flex:1 1 auto}",
    ".qx-mushaf-row-label small{display:block;margin-top:2px;color:var(--qx-meta-color);font-size:var(--qx-fs-sm);line-height:1.35}",
    ".qx-mushaf-switch{position:relative;flex:none;padding:0;border:0;border-radius:999px;background:var(--qx-border);cursor:pointer;transition:background-color .2s ease}",
    ".qx-mushaf-switch::after{content:\"\";position:absolute;top:3px;left:3px;border-radius:50%;background:#fff;transition:transform .2s ease}",
    ".qx-mushaf-switch.on{background:var(--qx-main-color)}",
    ".qx-mushaf-overlay input.qx-mushaf-slider{box-sizing:border-box;min-height:0;padding:0;margin-inline:0;border:0;border-radius:0;background:transparent;box-shadow:none;height:36px}",
    ".qx-mushaf-tip{margin:4px 0 0;padding-top:10px;border-top:1px solid var(--qx-border);color:var(--qx-meta-color);font-size:var(--qx-fs-sm);line-height:1.45}",
    "@media(min-width:600px){.qx-mushaf-viewport{padding:14px} .qx-mushaf-page{width:min(100%,520px)}}",
    "@media(max-width:360px){.qx-mushaf-toolbar{gap:6px;padding-inline:8px} .qx-mushaf-toolbar select{padding-inline:6px;font-size:12px} .qx-mushaf-pagebox{padding:0 8px} .qx-mushaf-pagebox input{width:38px}}",
    "@media(prefers-reduced-motion:reduce){.qx-mushaf-overlay *{scroll-behavior:auto;transition:none}}",
    "/* Larger tap targets and readable sizes */",
    ".qx-mushaf-toolbar select,.qx-mushaf-pagebox{min-height:44px}",
    ".qx-mushaf-info{font-size:max(14px,var(--qx-fs-sm));cursor:pointer}",
    ".qx-mushaf-switch{width:54px;height:32px}",
    ".qx-mushaf-switch::after{width:26px;height:26px}",
    ".qx-mushaf-switch::before{content:\"\";position:absolute;inset:-7px -2px}",
    ".qx-mushaf-switch.on::after{transform:translateX(22px)}",
    "/* Large-text mode: no frame, full-width text */",
    ".qx-mushaf-big .qx-mushaf-viewport{padding:2px}",
    ".qx-mushaf-big .qx-mushaf-frame{display:none}",
    ".qx-mushaf-big .qx-mushaf-page{border:0;box-shadow:none}",
    "/* Header and footer: single-row header, light footer */",
    ".qx-mushaf-header{gap:8px;padding:6px 8px;border-bottom:0;box-shadow:0 1px 0 var(--qx-border)}",
    ".qx-mushaf-header .qx-mushaf-toolbar{flex:1;min-width:0;padding:0;border:0;background:transparent;gap:8px}",
    ".qx-mushaf-header .qx-mushaf-toolbar select{flex:0 1 auto;max-width:220px;min-height:40px;border:0;border-radius:999px;background:var(--qx-bg);padding:0 14px;font-size:var(--qx-fs-sm)}",
    ".qx-mushaf-header .qx-mushaf-pagebox{min-height:40px;border:0;border-radius:999px;background:var(--qx-bg);padding:0 12px}",
    ".qx-mushaf-iconbtn{width:40px;height:40px;border:1px solid var(--qx-border);background:var(--qx-bg)}",
    ".qx-mushaf-iconbtn:hover,.qx-mushaf-iconbtn:active{background:var(--qx-card-bg);border-color:var(--qx-border-accent)}",
    ".qx-mushaf-navigation{gap:2px;padding:6px 12px calc(6px + 2px);border-top:1px solid var(--qx-border);box-shadow:none}",
    ".qx-mushaf-navbtn{width:40px;height:40px;background:var(--qx-bg)}",
    ".qx-mushaf-navbtn svg{width:22px;height:22px}",
    ".qx-mushaf-navrow{gap:10px}",
    ".qx-mushaf-info{padding:0 6px}",
    "@media(max-width:360px){.qx-mushaf-header .qx-mushaf-toolbar select{padding:0 10px;font-size:12px}}",
    ".qx-mushaf-ayah-picker-trigger{display:inline-flex;align-items:center;gap:8px}",
    ".qx-mushaf-ayah-picker-trigger svg{width:20px;height:20px;flex:none}",
    ".qx-mushaf-ayah-picker-trigger span{color:var(--qx-meta-color)}",
    ".qx-mushaf-info{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}",
    ".qx-mushaf-ayah-picker-trigger{justify-self:start;color:var(--qx-meta-color)}",
    ".qx-mushaf-info-surah{justify-self:end}",
    "/* Header mushaf select: borderless, title-style dropdown */",
    ".qx-mushaf-overlay .qx-mushaf-header .qx-mushaf-toolbar{border:0;box-shadow:none;outline:0;background:transparent}",
    ".qx-mushaf-overlay .qx-mushaf-header .qx-mushaf-toolbar select{-webkit-appearance:none;appearance:none;border:1px solid var(--qx-border);outline:0;box-shadow:none;background-color:var(--qx-bg);background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23667085' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 10px center;background-size:16px;min-height:44px;max-width:260px;padding:0 34px 0 16px;border-radius:999px;color:var(--qx-text-color);font-size:17px;font-weight:700;text-align:center;text-align-last:center;cursor:pointer}",
    ".qx-mushaf-overlay .qx-mushaf-header .qx-mushaf-toolbar select:hover,.qx-mushaf-overlay .qx-mushaf-header .qx-mushaf-toolbar select:focus-visible{background-color:var(--qx-card-bg);border-color:var(--qx-border-accent)}",
    "/* Footer info row: page label, chevron and surah name on one line */",
    ".qx-mushaf-overlay .qx-mushaf-info{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;min-height:44px;padding:0 4px}",
    ".qx-mushaf-overlay .qx-mushaf-info>*{display:flex;align-items:center;align-self:center;height:44px;margin:0;line-height:1.2}",
    ".qx-mushaf-overlay .qx-mushaf-ayah-picker-trigger{justify-self:start;padding:0 8px;font-size:15px;background:transparent;border:0}",
    ".qx-mushaf-overlay .qx-mushaf-info>.qx-mushaf-play{justify-self:center;justify-content:center;width:44px;color:var(--qx-main-color)}",
    ".qx-mushaf-overlay .qx-mushaf-info-surah{justify-self:end;justify-content:flex-end;min-width:0}",
    "/* Gap between the page and the footer */",
    ".qx-mushaf-overlay .qx-mushaf-viewport{padding-bottom:8px}",
    "/* Ayah audio */",
    ".qx-mushaf-aya{border-radius:4px;-webkit-box-decoration-break:clone;box-decoration-break:clone;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}",
    ".qx-mushaf-aya.qx-playing{background:linear-gradient(rgba(184,145,58,.28),rgba(184,145,58,.28)) center/100% 1.25em no-repeat}",
    "body.qx-mushaf-open .audio-bar,body.qx-mushaf-open .audio-bar.with-nav{z-index:10001;left:0;right:0;bottom:env(safe-area-inset-bottom)}",
    "body.qx-mushaf-open .audio-float{z-index:10001;right:calc(28px + env(safe-area-inset-right));bottom:calc(110px + env(safe-area-inset-bottom))}",
    "body.qx-mushaf-open.qx-mushaf-full .audio-float{bottom:calc(20px + env(safe-area-inset-bottom))}",
    "body.qx-mushaf-open .qx-audio-timer-pop{z-index:10002}",
    "body.qx-mushaf-open .toast{z-index:10003}",
    "body.qx-mushaf-open #audioExpand{display:none}",
    "body.qx-mushaf-open #audioTitle{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    "body.qx-mushaf-open #audioBar:not(.qx-expanded){padding-bottom:10px}",
    /* Search and settings sheets must not be covered; audio keeps playing */
    "html.qx-picker-open body.qx-mushaf-open .audio-bar,html.qx-picker-open body.qx-mushaf-open .audio-float,body.qx-mushaf-open.qx-mushaf-sheet-open .audio-float{visibility:hidden}",
    /* [MUSHAF-SIDE] Surah and juz list on the right, wide mouse PCs only */
    ".qx-mushaf-side{display:none}",
    "@media (min-width:1200px) and (hover:hover) and (pointer:fine){"
      + ".qx-mushaf-overlay{--qx-mside-w:calc(280px * var(--qx-scale,1));padding-right:var(--qx-mside-w)}"
      + ".qx-mushaf-side{position:absolute;top:0;right:0;bottom:0;width:var(--qx-mside-w);display:flex;flex-direction:column;background:var(--qx-card-bg);border-left:1px solid var(--qx-border);box-sizing:border-box;padding-bottom:var(--qx-mbar-h,0px)}"
      + ".qx-mushaf-overlay.qx-mushaf-controls-hidden{padding-right:0}"
      + ".qx-mushaf-overlay.qx-mushaf-controls-hidden .qx-mushaf-side{display:none}"
      /* The ayah player docks under the list */
      + "body.qx-mushaf-open:not(.qx-mushaf-full) #audioBar:not(.qx-expanded){left:auto;right:0;bottom:0;width:calc(280px * var(--qx-scale,1));max-width:none;margin:0;box-sizing:border-box;border-width:1px 0 0 1px;border-radius:0}"
      + "body.qx-mushaf-open:not(.qx-mushaf-full) #audioBar:not(.qx-expanded) .audio-inner{grid-template-columns:minmax(0,1fr) auto}"
      + "body.qx-mushaf-open:not(.qx-mushaf-full) #audioBar:not(.qx-expanded) .audio-top-actions{grid-area:1 / 2}"
      + "body.qx-mushaf-open:not(.qx-mushaf-full) #audioBar:not(.qx-expanded) .audio-ctrls{grid-area:2 / 1 / auto / -1;justify-content:center}"
      + "body.qx-mushaf-open:not(.qx-mushaf-full) #audioBar:not(.qx-expanded) .audio-status{grid-area:3 / 1 / auto / -1}"
      + "body.qx-mushaf-open:not(.qx-mushaf-full) .audio-float{right:calc(280px * var(--qx-scale,1) + 28px)}"
    + "}",
    ".qx-mushaf-side-tabs{display:flex;gap:6px;padding:10px;border-bottom:1px solid var(--qx-border)}",
    ".qx-mushaf-side-tabs button{flex:1;min-height:36px;border:1px solid var(--qx-border);border-radius:var(--qx-radius);background:var(--qx-bg);color:var(--qx-text-color);font:inherit;cursor:pointer}",
    ".qx-mushaf-side-tabs button[aria-pressed=true]{border-color:var(--qx-main-color);color:var(--qx-main-color);font-weight:700}",
    ".qx-mushaf-side-list{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px}",
    ".qx-mushaf-side-list[hidden]{display:none}",
    ".qx-mushaf-side-item{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border:0;border-radius:var(--qx-radius);background:transparent;color:var(--qx-text-color);font:inherit;text-align:left;cursor:pointer}",
    ".qx-mushaf-side-item:hover{background:var(--qx-bg)}",
    ".qx-mushaf-side-item[aria-current=true]{background:var(--qx-bg);box-shadow:inset 3px 0 0 var(--qx-main-color);color:var(--qx-main-color)}",
    ".qx-mushaf-side-num{flex:none;min-width:30px;color:var(--qx-meta-color);font-size:var(--qx-fs-sm)}",
    ".qx-mushaf-side-item small{display:block;color:var(--qx-meta-color);font-size:var(--qx-fs-sm)}"
  ].join("\n");
  document.head.appendChild(style);
})();

(function(){
  "use strict";

  const LINE_WIDTHS = {
    indopak15: new Map([
      [255*15+4,.9],[312*15+4,.6],[331*15+12,.7],[349*15+15,.9],
      [396*15+8,.7],[417*15+15,.8],[440*15+7,.5],[452*15+11,.8],
      [495*15+11,.8],[498*15+7,.7],[510*15+15,.6],[523*15+8,.8],
      [528*15+11,.7],[531*15+7,.7],[548*15+15,.5],[554*15+9,.7],
      [569*15+10,.8],[573*15+12,.3],[576*15+2,.5],[577*15+15,.5],
      [580*15+5,.7],[581*15+15,.5],[584*15+2,.3],[590*15+10,.8],
      [591*15+11,.5],[592*15+8,.7],[594*15+2,.8],[595*15+3,.6],
      [596*15+4,.7],[596*15+15,.6],[598*15+9,.8],[599*15+15,.5],
      [602*15+2,.5],[602*15+15,.5],[605*15+10,.5],[606*15+2,.5],
      [606*15+9,.8],[606*15+15,.7],[609*15+11,.7],[609*15+15,.7],
      [610*15+5,.5],[610*15+10,.7]
    ]),
    madina15: new Map([
      [255*15+2,.74],[528*15+9,.6],[534*15+6,.7],[545*15+6,.75],
      [586*15+1,.81],[593*15+2,.81],[594*15+5,.63],[600*15+10,.75],
      [602*15+5,.63],[602*15+11,.9],[602*15+15,.53],[603*15+10,.66],
      [603*15+15,.60],[604*15+4,.55],[604*15+9,.55],[604*15+14,.675],
      [604*15+15,.5]
    ])
  };

  function adjustMushafText(text){
    let value = String(text || "");
    value = value.replaceAll("\u0627\u0653","\u0627\u034F\u0653");
    value = value.replaceAll("\u0627\u0654","\u0627\u034F\u0654\u034F");
    value = value.replaceAll("\u0648\u0654","\u0648\u034F\u0654\u034F");
    value = value.replaceAll("\u064A\u0654","\u064A\u034F\u0654\u034F");
    return value;
  }

  const SAJDA_PATTERN = new RegExp(adjustMushafText(
    "(وَٱسْجُدْ) وَٱقْتَرِب|(خَرُّوا۟ سُجَّدࣰا)|(وَلِلَّهِ يَسْجُدُ)|(يَسْجُدُونَ)۩|" +
    "(فَٱسْجُدُوا۟ لِلَّهِ)|(وَٱسْجُدُوا۟ لِلَّهِ)|(أَلَّا يَسْجُدُوا۟ لِلَّهِ)|" +
    "(وَخَرَّ رَاكِعࣰا)|(يَسْجُدُ لَهُ)|(يَخِرُّونَ لِلْأَذْقَانِ سُجَّدࣰا)|" +
    "(ٱسْجُدُوا۟) لِلرَّحْمَٰنِ|ٱرْكَعُوا۟ (وَٱسْجُدُوا۟)"
  ),"u");

  function lineWidth(layout, pageIndex, lineIndex){
    const key = (pageIndex + 1) * 15 + lineIndex + 1;
    let ratio = LINE_WIDTHS[layout].get(key) || 1;
    if(pageIndex < 2){
      const pageNo = pageIndex + 1;
      if(layout === "madina15"){
        const initial = [.5, .7, .9, 1, .9, .7, .4];
        if(key >= pageNo*15+2 && key <= pageNo*15+8){
          ratio = .95 * (key === pageNo*15+2 ? (pageIndex === 0 ? .5 : .45) : initial[key-(pageNo*15+2)]);
        }
      } else if(key >= pageNo*15+2 && key <= pageNo*15+8){
        ratio = .7 * (key === pageNo*15+2 ? .8 : 1);
      }
    }
    return ratio;
  }

  /* Text area inside the frame, as ratios of the page size, measured from the 1344x1792 border image.
     l/r: left/right inset (ratio of page width); t/b: top/bottom inset (ratio of page height);
     font: font size (ratio of page width).
     Corner ornaments extend inward, so t/b include their height to keep the first and last lines clear. */
  const MUSHAF_SURA_FRAME_RATIO = 2080 / 170; /* Aspect ratio (width/height) of sura-heading-madani.svg and sura-heading-indopak.svg */
  const MUSHAF_FIT = {
    indopak15: { l: .070, r: .070, t: .070, b: .070, font: .0495 },
    madina15:  { l: .0735, r: .0735, t: .065, b: .065, font: .0490 }
  };

  /* Large-text mode has no frame, so insets are smaller and the font is larger */
  const MUSHAF_BIG_FIT = { l: .0235, r: .0235, t: .015, b: .015, scale: 1.11, maxFont: 36 };

  /* Short screens (phone on its side): a whole page is too small to read, so fill the width */
  const MUSHAF_SHORT_SCREEN = 500;
  function isShortMushafScreen(){ return window.innerHeight < MUSHAF_SHORT_SCREEN && window.innerWidth > window.innerHeight; }

  function fitMushafPage(root, viewport){
    if(!root || !viewport) return;
    const style = getComputedStyle(viewport);
    const availableWidth = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const availableHeight = viewport.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const big = viewport.dataset && viewport.dataset.big === "1";
    const fitWidth = big || isShortMushafScreen() || (viewport.dataset && viewport.dataset.fit === "width");
    const pageWidth = Math.max(1,fitWidth ? Math.min(640,availableWidth) : Math.min(640,availableWidth,availableHeight * 5 / 7));
    const pageHeight = pageWidth * 7 / 5;
    root.style.width = pageWidth + "px";
    root.style.height = pageHeight + "px";
    /* Start text at the inner edge of the border; padding and font scale with the page size (px) */
    const fitCfg = root.classList.contains("qx-mushaf-indopak") ? MUSHAF_FIT.indopak15 : (root.classList.contains("qx-mushaf-madina") ? MUSHAF_FIT.madina15 : null);
    if(fitCfg){
      const box = big ? MUSHAF_BIG_FIT : fitCfg;
      root.style.padding = (pageHeight * box.t) + "px " + (pageWidth * box.r) + "px " + (pageHeight * box.b) + "px " + (pageWidth * box.l) + "px";
      const fontSize = pageWidth * fitCfg.font * (big ? MUSHAF_BIG_FIT.scale : 1);
      root.style.fontSize = Math.max(11,Math.min(big ? MUSHAF_BIG_FIT.maxFont : 28,fontSize)) + "px";
    } else {
      root.style.padding = "";
      root.style.fontSize = Math.max(12,Math.min(30,pageWidth * .055)) + "px";
    }
    /* Keep the surah name clear of the name cell edges: cap its width and font size */
    root.querySelectorAll(".qx-mushaf-sura").forEach(function(line){
      const title = line.querySelector(".qx-mushaf-sura-text");
      if(!title) return;
      title.style.fontSize = "";
      title.style.marginTop = "";
      const bannerWidth = Math.min(line.clientWidth, line.clientHeight * MUSHAF_SURA_FRAME_RATIO);
      const room = bannerWidth * .29;
      const natural = title.getBoundingClientRect().width;
      if(natural > room && natural > 0) title.style.fontSize = (parseFloat(getComputedStyle(title).fontSize) * room / natural) + "px";
      const maxSize = bannerWidth / MUSHAF_SURA_FRAME_RATIO * .34;
      if(maxSize > 0 && parseFloat(getComputedStyle(title).fontSize) > maxSize) title.style.fontSize = maxSize + "px";
      /* On the first two pages the banner spans 3 rows but the image sits at the top; center the text on the banner */
      if(root.classList.contains("qx-mushaf-initial")){
        const bannerHeight = bannerWidth / MUSHAF_SURA_FRAME_RATIO;
        title.style.marginTop = Math.max(0,(bannerHeight - title.offsetHeight) / 2) + "px";
      }
    });
    const lines = Array.from(root.querySelectorAll(".qx-mushaf-content"));
    const range = document.createRange();
    lines.forEach(function(line){
      line.style.transform = "";
      const box = line.getBoundingClientRect();
      range.selectNodeContents(line);
      const contentBox = range.getBoundingClientRect();
      const measuredWidth = box.right - contentBox.left;
      if(box.width > 0 && measuredWidth > box.width){
        line.style.transform = "scaleX(" + (box.width / measuredWidth) + ")";
      }
    });
  }

  /* [MUSHAF-SIDE] Surah and juz list; onPick(sura, aya) moves the page */
  function makeMushafSide(onPick){
    const el = document.createElement("aside");
    el.className = "qx-mushaf-side";
    el.setAttribute("aria-label","সূরা ও পারার তালিকা");
    const tabs = document.createElement("div");
    tabs.className = "qx-mushaf-side-tabs";
    el.appendChild(tabs);
    let picked = null, shownPage = 1, info = null;

    const views = ["সূরা","পারা"].map((label,index) => {
      const tab = document.createElement("button");
      tab.type = "button";
      tab.textContent = label;
      tab.addEventListener("click",() => select(index));
      tabs.appendChild(tab);
      const list = document.createElement("div");
      list.className = "qx-mushaf-side-list";
      el.appendChild(list);
      return {tab,list,items:[]};
    });

    // Scroll only the list, never the overlay around it
    function reveal(view){
      const item = view.list.querySelector("[aria-current=true]");
      if(!item || !view.list.clientHeight) return;
      const box = view.list.getBoundingClientRect(), row = item.getBoundingClientRect();
      if(row.top < box.top || row.bottom > box.bottom) view.list.scrollTop += row.top - box.top - (box.height - row.height) / 2;
    }
    function select(index){
      views.forEach((view,i) => {
        view.tab.setAttribute("aria-pressed",String(i === index));
        view.list.hidden = i !== index;
      });
      reveal(views[index]);
    }
    function addItem(view,type,number,title,note,sura,aya){
      const item = document.createElement("button");
      item.type = "button";
      item.className = "qx-mushaf-side-item";
      const num = document.createElement("span");
      num.className = "qx-mushaf-side-num";
      num.textContent = mxBn(number);
      const text = document.createElement("span");
      const sub = document.createElement("small");
      sub.textContent = note;
      text.append(title,sub);
      item.append(num,text);
      item.addEventListener("click",() => {
        picked = {type,number,page:0};
        onPick(sura,aya);
      });
      view.list.appendChild(item);
      view.items.push(item);
    }
    function mark(view,number){
      view.items.forEach((item,i) => item.setAttribute("aria-current",String(i + 1 === number)));
      reveal(view);
    }

    select(0);
    return {
      el,
      setData(names,meta){
        views.forEach(view => { view.list.replaceChildren(); view.items = []; });
        names.forEach((sura,i) => addItem(views[0],0,i+1,sura.name,mxBn(sura.count) + " আয়াত",i+1,1));
        meta.events.filter(event => event.type === "juz").forEach(event => {
          const number = Number(event.index), sura = Number(event.sura), aya = Number(event.aya);
          addItem(views[1],1,number,"পারা " + mxBn(number),names[sura-1].name + ", আয়াত " + mxBn(aya),sura,aya);
        });
      },
      // A picked entry stays marked while its page is open (short surahs share pages)
      setPage(page,surah,juz){
        shownPage = page;
        info = [surah,juz];
        if(picked && !picked.page) picked.page = shownPage;
        if(picked && picked.page !== shownPage) picked = null;
        views.forEach((view,i) => mark(view,picked && picked.type === i ? picked.number : info[i]));
      }
    };
  }

  function addButton(parent, label, text, handler){
    const button = document.createElement("button");
    button.type = "button";
    button.className = "qx-btn ghost";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", handler);
    parent.appendChild(button);
    return button;
  }

  async function fetchIndoPak(){
    const response = await fetch("./data/mushaf-indopak-15.json");
    if(!response.ok) throw new Error("ইন্দোপাক মুসহাফ ডেটা লোড করা যায়নি");
    const pages = await response.json();
    if(!Array.isArray(pages) || pages.length !== 610) throw new Error("ইন্দোপাক মুসহাফের পৃষ্ঠা-তথ্য সঠিক নয়");
    return pages;
  }

  async function fetchMadinah(){
    const store = window.quranixPackageStore;
    if(!store || typeof store.getMushafData !== "function") return null;
    const pages = await store.getMushafData("madina15");
    if(!Array.isArray(pages) || pages.length !== 604) return null;
    return pages;
  }

  /* On the first two pages the heading takes 3 rows; text lines are spread evenly over the remaining 12 */
  function mushafInitialRows(lines){
    if(!SURA_LINE.test(String(lines[0] || ""))) return null;
    let last = 0;
    for(let i=1;i<lines.length;i++) if(String(lines[i] || "").trim()) last = i;
    return last ? {count:last, pitch:12/last} : null;
  }
  function mushafRowCenter(pageIndex, lines, lineIndex){ return lineIndex + 0.5; }

  /* Splits lines into ayahs: each numbered end mark closes one. IndoPak 1:1 (basmala) has no number. */
  function buildAyahSegments(pages){
    let ordinal = 0, afterHeading = false;
    const firstPage = [];
    const parts = pages.map((page,pageIndex) => page.map(raw => {
      const text = adjustMushafText(raw);
      if(!text.trim()) return null;
      if(/^سُورَةُ\s/.test(String(raw))){ afterHeading = true; return null; }
      const marks = Array.from(text.matchAll(pageIndex === 0 ? /\u06DD[٠-٩]*\S*/g : /\u06DD[٠-٩]+\S*/g));
      const basmalaHeader = afterHeading && !marks.length && (text.startsWith("بِسْمِ") || text.startsWith("بِّسْمِ"));
      afterHeading = false;
      if(basmalaHeader) return null;
      const list = [];
      let start = 0;
      const add = end => {
        list.push({start,end,ordinal});
        if(firstPage[ordinal] === undefined) firstPage[ordinal] = pageIndex;
        start = end;
      };
      marks.forEach(mark => { add(mark.index + mark[0].length); ordinal++; });
      if(text.slice(start).replace(/[۩۞\s]/g,"")) add(text.length);
      return list;
    }));
    return {parts,firstPage,total:ordinal};
  }

  function fillLine(line, text, parts, sajdaStart, sajdaEnd){
    const put = (parent, from, to) => {
      const a = Math.max(from,sajdaStart), b = Math.min(to,sajdaEnd);
      if(a >= b){ parent.append(text.slice(from,to)); return; }
      const sajda = document.createElement("span");
      sajda.className = "qx-mushaf-sajda";
      sajda.textContent = text.slice(a,b);
      parent.append(text.slice(from,a),sajda,text.slice(b,to));
    };
    let pos = 0;
    (parts || []).forEach(part => {
      let start = part.start;
      while(start < part.end && /\s/.test(text[start])) start++;
      put(line,pos,start);
      const span = document.createElement("span");
      span.className = "qx-mushaf-aya";
      span.dataset.aya = part.ordinal;
      put(span,start,part.end);
      line.appendChild(span);
      pos = part.end;
    });
    put(line,pos,text.length);
  }

  function makePage(pages, pageIndex, layout, frameTemplate, frameData, surahLabel, indopakFrameTemplates, indopakFrameData, pageParts){
    const page = document.createElement("article");
    const pageLines = pages[pageIndex] || [];
    const firstPageSurah = pageLines.find(line => SURA_LINE.test(String(line || ""))) || "";
    page.className = "qx-mushaf-page " + (layout === "indopak15" ? "qx-mushaf-indopak" : "qx-mushaf-madina") + (pageIndex < 2 ? " qx-mushaf-initial" : "") + (firstPageSurah ? " qx-mushaf-surah-start" : "");
    page.setAttribute("lang","ar");
    page.setAttribute("dir","rtl");
    page.setAttribute("aria-label","পৃষ্ঠা " + (pageIndex+1));

    if(layout==="indopak15"&&indopakFrameTemplates&&indopakFrameData){
      const frame=(pageIndex<2?indopakFrameTemplates.star:indopakFrameTemplates.plain).cloneNode(true);
      frame.classList.add("qx-mushaf-frame");frame.setAttribute("preserveAspectRatio","none");
      frame.setAttribute("role","img");frame.setAttribute("aria-label","ইন্দোপাক মুসহাফের পৃষ্ঠা "+(pageIndex+1));
      const setFrameText=(id,value)=>{const node=frame.querySelector("#"+id);if(node)node.textContent=value;};
      setFrameText("qx-surah-name",String(firstPageSurah||"").replace(/^سُورَةُ\s*/,""));
      setFrameText("qx-juz","الجزء "+mxArabicDigits(indopakFrameData.juzByPage[pageIndex]||1));
      setFrameText("qx-page-no",mxArabicDigits(pageIndex+1));
      frame.querySelectorAll('g[id^="qx-marker-"]').forEach(marker=>marker.setAttribute("display","none"));
      page.appendChild(frame);
    }

    if(layout === "madina15" && frameTemplate && frameData){
      const frame = (pageIndex < 2 ? frameTemplate.rosette : frameTemplate.plain).cloneNode(true);
      frame.classList.add("qx-mushaf-frame");
      frame.setAttribute("preserveAspectRatio","none");
      frame.setAttribute("role","img");
      frame.setAttribute("aria-label","মাদানি মুসহাফের পৃষ্ঠা " + (pageIndex+1));
      frame.style.setProperty("--qx-frame-font",'"DigitalKhatt New Madina","Amiri Quran","Amiri",serif');
      const setFrameText = (id,value) => {
        const node = frame.querySelector("#" + id);
        if(node) node.textContent = value;
      };
      setFrameText("qx-surah-name",String(surahLabel || "").replace(/^سُورَةُ\s*/,""));
      setFrameText("qx-juz","الجزء " + mxArabicDigits(frameData.juzByPage[pageIndex] || 1));
      setFrameText("qx-page-no",mxArabicDigits(pageIndex+1));
      const events = frameData.eventsByPage[pageIndex] || [];
      const contentTop = 1840 * MUSHAF_FIT.madina15.t;
      const contentHeight = 1840 * (1 - MUSHAF_FIT.madina15.t - MUSHAF_FIT.madina15.b);
      events.forEach((event,index) => {
        const marker = frame.querySelector("#qx-marker-" + (index+1));
        if(!marker) return;
        marker.removeAttribute("display");
        const y = contentTop + contentHeight * mushafRowCenter(pageIndex, pages[pageIndex] || [], event.lineIndex) / 15;
        marker.setAttribute("transform","translate(1312 " + y.toFixed(2) + ")");
        marker.setAttribute("role","img");
        const label = event.type === "hizb" ? "হিজব " + event.index : "সিজদা";
        marker.setAttribute("aria-label",label);
        const title = document.createElementNS("http://www.w3.org/2000/svg","title");
        title.textContent = label;
        marker.insertBefore(title,marker.firstChild);
        const symbol = marker.querySelector(".qx-marker-symbol");
        if(symbol){
          const href = event.type === "sajda" ? "#qx-sym-rosette" : "#qx-sym-star";
          symbol.setAttribute("href",href);
          symbol.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",href);
        }
      });
      page.appendChild(frame);
    }

    const lines = pages[pageIndex] || [];
    for(let lineIndex=0; lineIndex<15; lineIndex++){
      const line = document.createElement("div");
      line.className = "qx-mushaf-line";
      const text = lines[lineIndex] || "";
      if(!text){
        line.setAttribute("aria-hidden","true");
        page.appendChild(line);
        continue;
      }

      if(/^سُورَةُ\s/.test(text)){
        line.classList.add("qx-mushaf-sura");
      } else if(text.startsWith("بِسْمِ") || text.startsWith("بِّسْمِ")){
        line.classList.add("qx-mushaf-basmala", pageIndex < 2 ? "qx-mushaf-bism-feature" : "qx-mushaf-basm-feature");
      } else {
        line.classList.add("qx-mushaf-content");
        const ratio = lineWidth(layout, pageIndex, lineIndex);
        line.style.width = (ratio * 100) + "%";
        line.style.marginInline = "auto";
      }

      const adjustedText = adjustMushafText(text);
      if(line.classList.contains("qx-mushaf-sura")){
        const title = document.createElement("span");
        title.className = "qx-mushaf-sura-text";
        title.textContent = adjustedText;
        line.appendChild(title);
      } else {
        const sajdaMatch = adjustedText.match(SAJDA_PATTERN);
        const sajdaText = sajdaMatch ? sajdaMatch.slice(1).find(Boolean) : "";
        const sajdaStart = sajdaText ? adjustedText.indexOf(sajdaText) : -1;
        fillLine(line,adjustedText,pageParts && pageParts[lineIndex],sajdaStart,sajdaText ? sajdaStart + sajdaText.length : -1);
      }
      page.appendChild(line);
    }
    return page;
  }

  const MX_PREF = {
    get: function(key, fallback){ try{ const v = localStorage.getItem(key); return v === null ? fallback : v; }catch(e){ return fallback; } },
    set: function(key, value){ try{ localStorage.setItem(key, String(value)); }catch(e){} }
  };
  const SURA_LINE = /^سُورَةُ\s/;

  function mxBn(n){ return typeof toBn === "function" ? toBn(n) : String(n); }
  function mxArabicDigits(value){
    return String(value).replace(/[0-9]/g,d => "٠١٢٣٤٥٦٧٨٩"[Number(d)]);
  }
  async function fetchMushafMeta(){
    const response = await fetch("./data/mushaf-meta.json");
    if(!response.ok) throw new Error("মুসহাফের আয়াত-তথ্য লোড করা যায়নি");
    const meta = await response.json();
    if(!meta || meta.version !== 2 || !Array.isArray(meta.suras) || !Array.isArray(meta.events)){
      throw new Error("মুসহাফের আয়াত-তথ্য সঠিক নয়");
    }
    return meta;
  }
  async function fetchMadaniFrame(){
    async function load(path){
      const response = await fetch(path);
      if(!response.ok) throw new Error("মাদানি মুসহাফের পৃষ্ঠা-ফ্রেম লোড করা যায়নি");
      const source = await response.text();
      const doc = new DOMParser().parseFromString(source,"image/svg+xml");
      if(doc.querySelector("parsererror")) throw new Error("মাদানি মুসহাফের SVG ফ্রেমটি সঠিক নয়");
      return document.importNode(doc.documentElement,true);
    }
    const [plain,rosette] = await Promise.all([
      load("./assets/images/mushaf-madina-plain.svg"),
      load("./assets/images/mushaf-madina-rosette.svg")
    ]);
    return {plain,rosette};
  }
  async function fetchIndopakFrames(){
    const load=async name=>{
      const response=await fetch("./assets/images/mushaf-indopak-"+name+".svg");
      if(!response.ok) throw new Error("ইন্দোপাক মুসহাফের "+name+" ফ্রেম লোড করা যায়নি");
      const doc=new DOMParser().parseFromString(await response.text(),"image/svg+xml");
      if(doc.querySelector("parsererror")) throw new Error("ইন্দোপাক মুসহাফের SVG ফ্রেমটি সঠিক নয়");
      return document.importNode(doc.documentElement,true);
    };
    const [plain,star]=await Promise.all([load("plain"),load("star")]);
    return {plain,star};
  }
  /* Place the sajda mark on the sajda line, not the ayah's first line:
     search from the ayah start to its own number line for the sajda sign (۩ or the IndoPak ࣛ); fall back to the number line. */
  function findSajdaPosition(pages, markerByKey, sura, aya, start){
    const target = markerByKey.get(sura + ":" + aya);
    if(!target || !start) return start;
    for(let pageIndex=start.pageIndex; pageIndex<=target.pageIndex; pageIndex++){
      const firstLine = pageIndex === start.pageIndex ? start.lineIndex : 0;
      const lastLine = pageIndex === target.pageIndex ? target.lineIndex : pages[pageIndex].length - 1;
      for(let lineIndex=firstLine; lineIndex<=lastLine; lineIndex++){
        if(/[\u06E9\u08DB]/u.test(String(pages[pageIndex][lineIndex] || ""))) return {pageIndex,lineIndex};
      }
    }
    return {pageIndex:target.pageIndex,lineIndex:target.lineIndex};
  }
  /* Margin-marker groups in the IndoPak frame SVG (qx-marker-1 to 4) */
  const MUSHAF_INDOPAK_MARKERS = 4;
  function buildIndopakFrameData(pages,meta){
    const suras=meta.suras,totalAyas=suras.reduce((sum,sura)=>sum+Number(sura.ayas||0),0);
    if(pages.length!==610||suras.length!==114||totalAyas!==6236) throw new Error("ইন্দোপাক মুসহাফের পৃষ্ঠা বা সূরা-তথ্যের সংখ্যা মেলেনি");
    const markers=[],markerByKey=new Map(),firstMarkerByPage=new Array(pages.length).fill(null),surahHeadings=[];
    let suraIndex=0,ayahNo=0,ordinal=0;
    const digitValue=value=>Number(value.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)));
    pages.forEach((page,pageIndex)=>page.forEach((line,lineIndex)=>{if(SURA_LINE.test(String(line||"")))surahHeadings.push({pageIndex,lineIndex});}));
    if(surahHeadings.length!==114)throw new Error("ইন্দোপাক মুসহাফে ১১৪টি সূরার শিরোনাম শনাক্ত করা যায়নি");
    function findSurahStart(sura){
      const heading=surahHeadings[sura-1];if(!heading)return null;
      for(let pi=heading.pageIndex;pi<pages.length;pi++){
        const first=pi===heading.pageIndex?heading.lineIndex+1:0;
        for(let li=first;li<pages[pi].length;li++){
          const line=String(pages[pi][li]||"");
          if(!line.trim())continue;
          if(line.startsWith("بِسْمِ"))continue;
          if(SURA_LINE.test(line))continue;
          return {pageIndex:pi,lineIndex:li};
        }
      }
      return null;
    }
    pages.forEach((page,pageIndex)=>page.forEach((line,lineIndex)=>{
      const text=String(line||"");
      for(const match of text.matchAll(/[٠-٩]+/g)){
        if(suraIndex>=suras.length) throw new Error("ইন্দোপাক মুসহাফে অতিরিক্ত আয়াত নম্বর পাওয়া গেছে");
        if(ayahNo>=Number(suras[suraIndex].ayas)){suraIndex++;ayahNo=0;}
        ayahNo++;
        if(digitValue(match[0])!==ayahNo) throw new Error("ইন্দোপাক মুসহাফে আয়াত নম্বরের অমিল: পৃষ্ঠা "+(pageIndex+1)+", লাইন "+(lineIndex+1));
        const marker={sura:suraIndex+1,aya:ayahNo,ordinal,pageIndex,lineIndex,endIndex:match.index+match[0].length,line:text};
        markers.push(marker);markerByKey.set(marker.sura+":"+marker.aya,marker);
        if(!firstMarkerByPage[pageIndex])firstMarkerByPage[pageIndex]=marker;
        ordinal++;
      }
    }));
    if(ordinal!==totalAyas) throw new Error("ইন্দোপাক মুসহাফের ৬২৩৬ আয়াতের সব নম্বর যাচাই হয়নি");
    const offsets=[];let offset=0;suras.forEach(x=>{offsets.push(offset);offset+=Number(x.ayas);});
    const ordinalOf=(sura,aya)=>offsets[sura-1]+aya-1;
    function findStartPosition(sura,aya){
      const target=markerByKey.get(sura+":"+aya);if(!target)return null;
      if(sura===1&&aya===1){const lineIndex=pages[0].findIndex(line=>String(line||"").startsWith("بِسْمِ"));return lineIndex>=0?{pageIndex:0,lineIndex}:null;}
      if(aya===1)return findSurahStart(sura);
      const previous=markers[target.ordinal-1];if(!previous)return null;
      const tail=previous.line.slice(previous.endIndex).replace(/[۩۞\s]/gu,"");
      if(tail)return {pageIndex:previous.pageIndex,lineIndex:previous.lineIndex};
      for(let pi=previous.pageIndex;pi<pages.length;pi++){
        const first=pi===previous.pageIndex?previous.lineIndex+1:0;
        for(let li=first;li<pages[pi].length;li++){const line=String(pages[pi][li]||"");if(!line.trim()||SURA_LINE.test(line)||line.startsWith("بِسْمِ"))continue;return {pageIndex:pi,lineIndex:li};}
      }
      return null;
    }
    const eventsByPage=Array.from({length:pages.length},()=>[]),juzEvents=[];
    for(const event of meta.events){
      const start=findStartPosition(Number(event.sura),Number(event.aya));
      const position=event.type==="sajda"?findSajdaPosition(pages,markerByKey,Number(event.sura),Number(event.aya),start):start;
      if(!position||position.lineIndex<0||position.lineIndex>=15)throw new Error("ইন্দোপাক মুসহাফের ইভেন্ট-অবস্থান নির্ণয় করা যায়নি: "+event.type+" "+event.sura+":"+event.aya);
      const mapped={...event,...position,ordinal:ordinalOf(Number(event.sura),Number(event.aya))};
      if(event.type==="juz")juzEvents.push(mapped);
      if(event.type==="hizb"||event.type==="sajda"||event.type==="manzil")eventsByPage[position.pageIndex].push(mapped);
    }
    /* Ruku: use the line holding the IndoPak text's own ruku sign (ࣖ, after the ayah number), not the meta list */
    let rukuIndex=0;
    pages.forEach((page,pageIndex)=>page.forEach((line,lineIndex)=>{
      for(const match of String(line||"").matchAll(/\u08D6/gu)){
        rukuIndex++;
        eventsByPage[pageIndex].push({type:"ruku",index:rukuIndex,pageIndex,lineIndex,offset:match.index});
      }
    }));
    eventsByPage.forEach(list=>list.sort((a,b)=>a.lineIndex-b.lineIndex||(a.offset||0)-(b.offset||0)));
    if(eventsByPage.some(list=>list.length>MUSHAF_INDOPAK_MARKERS))throw new Error("ইন্দোপাক পৃষ্ঠায় প্রত্যাশার চেয়ে বেশি মার্জিন-চিহ্ন পাওয়া গেছে");
    let currentJuz=1;
    const juzByPage=pages.map((page,pageIndex)=>{const first=firstMarkerByPage[pageIndex];if(first)for(const event of juzEvents){if(event.ordinal<=first.ordinal)currentJuz=Number(event.index);else break;}return currentJuz;});
    const ayahPageMap = new Array(6236);
    markers.forEach(marker => { ayahPageMap[marker.ordinal] = marker.pageIndex; });
    return {eventsByPage,juzByPage,ayahPageMap};
  }
  /* IndoPak margin markers: hizb ✳, sajda (rosette), ruku ع, manzil (منزل + number).
     When several markers share a line, stack them around the line's center so they do not overlap. */
  const MUSHAF_INDOPAK_SYMBOL = { hizb:"#qx-sym-star", sajda:"#qx-sym-rosette", ruku:"#qx-sym-ruku", manzil:"#qx-sym-manzil" };
  const MUSHAF_MARKER_STEP = 58; /* Medal diameter (54) plus gap, in SVG units */
  function positionIndopakMarkers(page,pageIndex,frameData){
    if(!page||!frameData)return;
    const frame=page.querySelector(".qx-mushaf-frame");
    if(!frame)return;
    const events=frameData.eventsByPage[pageIndex]||[];
    const pageRect=page.getBoundingClientRect();
    const lines=page.querySelectorAll(".qx-mushaf-line");
    const perLine=new Map();
    events.forEach(event=>perLine.set(event.lineIndex,(perLine.get(event.lineIndex)||0)+1));
    const seenOnLine=new Map();
    events.forEach((event,index)=>{
      const marker=frame.querySelector("#qx-marker-"+(index+1));
      const line=lines[event.lineIndex];
      if(!marker||!line)return;
      const rect=line.getBoundingClientRect();
      const count=perLine.get(event.lineIndex)||1;
      const slot=seenOnLine.get(event.lineIndex)||0;
      seenOnLine.set(event.lineIndex,slot+1);
      const y=((rect.top+rect.height/2-pageRect.top)/pageRect.height)*1840+(slot-(count-1)/2)*MUSHAF_MARKER_STEP;
      marker.removeAttribute("display");
      marker.setAttribute("transform","translate(1312 "+y.toFixed(2)+")");
      const label=event.type==="hizb"?"হিজব "+event.index:event.type==="ruku"?"রুকু":event.type==="manzil"?"মঞ্জিল "+event.index:"সিজদা";
      marker.setAttribute("role","img");marker.setAttribute("aria-label",label);
      const oldTitle=marker.querySelector("title");if(oldTitle)oldTitle.remove();
      const title=document.createElementNS("http://www.w3.org/2000/svg","title");
      title.textContent=label;marker.insertBefore(title,marker.firstChild);
      const symbol=marker.querySelector(".qx-marker-symbol");
      if(symbol){const href=MUSHAF_INDOPAK_SYMBOL[event.type]||MUSHAF_INDOPAK_SYMBOL.hizb;symbol.setAttribute("href",href);symbol.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",href);}
      const text=marker.querySelector(".qx-marker-label");
      if(text)text.textContent=event.type==="manzil"?mxArabicDigits(event.index):"";
    });
  }

  function buildMadinaFrameData(pages, meta){
    const suras = meta.suras;
    const totalAyas = suras.reduce((sum,sura) => sum + Number(sura.ayas || 0),0);
    if(pages.length !== 604 || suras.length !== 114 || totalAyas !== 6236){
      throw new Error("মাদানি মুসহাফের পৃষ্ঠা বা সূরা-তথ্যের সংখ্যা মেলেনি");
    }
    const suraOffsets = [];
    let offset = 0;
    suras.forEach(sura => { suraOffsets.push(offset); offset += Number(sura.ayas); });
    const keyOf = (sura,aya) => sura + ":" + aya;
    const ordinalOf = (sura,aya) => suraOffsets[sura-1] + aya - 1;
    const markers = [];
    const markerByKey = new Map();
    const firstMarkerByPage = new Array(pages.length).fill(null);
    const surahHeadings = [];
    let suraIndex = 0, ayahNo = 0, ordinal = 0;
    pages.forEach((page,pageIndex) => page.forEach((line,lineIndex) => { if(SURA_LINE.test(String(line || ""))) surahHeadings.push({pageIndex,lineIndex}); }));
    if(surahHeadings.length !== 114) throw new Error("মাদানি মুসহাফে ১১৪টি সূরার শিরোনাম শনাক্ত করা যায়নি");
    function findSurahStart(sura){
      const heading = surahHeadings[sura-1];
      if(!heading) return null;
      for(let pageIndex=heading.pageIndex;pageIndex<pages.length;pageIndex++){
        const firstLine = pageIndex===heading.pageIndex ? heading.lineIndex+1 : 0;
        for(let lineIndex=firstLine;lineIndex<pages[pageIndex].length;lineIndex++){
          const line = String(pages[pageIndex][lineIndex] || "");
          if(!line.trim() || line.startsWith("بِسْمِ") || SURA_LINE.test(line)) continue;
          return {pageIndex,lineIndex};
        }
      }
      return null;
    }
    pages.forEach((page,pageIndex) => {
      page.forEach((line,lineIndex) => {
        const text = String(line || "");
        for(const match of text.matchAll(/۝([٠-٩]+)/g)){
          if(ayahNo >= Number(suras[suraIndex].ayas)){ suraIndex++; ayahNo = 0; }
          ayahNo++;
          const printed = Number(match[1].replace(/[٠-٩]/g,d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)));
          if(printed !== ayahNo) throw new Error("মাদানি মুসহাফে আয়াত নম্বরের অমিল: পৃষ্ঠা " + (pageIndex+1) + ", লাইন " + (lineIndex+1));
          const marker = {sura:suraIndex+1,aya:ayahNo,ordinal,pageIndex,lineIndex,endIndex:match.index+match[0].length,line:text};
          markers.push(marker);
          markerByKey.set(keyOf(marker.sura,marker.aya),marker);
          if(!firstMarkerByPage[pageIndex]) firstMarkerByPage[pageIndex] = marker;
          ordinal++;
        }
      });
    });
    if(ordinal !== totalAyas) throw new Error("মাদানি মুসহাফের ৬২৩৬ আয়াতের সব নম্বর যাচাই হয়নি");
    function findStartPosition(sura,aya){
      const targetOrdinal = ordinalOf(sura,aya);
      if(targetOrdinal === 0){
        const lineIndex = pages[0].findIndex(line => String(line || "").startsWith("بِسْمِ"));
        return lineIndex >= 0 ? {pageIndex:0,lineIndex} : null;
      }
      if(aya === 1) return findSurahStart(sura);
      const previous = markers[targetOrdinal-1];
      if(!previous) return null;
      const tail = previous.line.slice(previous.endIndex).replace(/[۩۞\s]/gu,"");
      if(tail) return {pageIndex:previous.pageIndex,lineIndex:previous.lineIndex};
      for(let pageIndex=previous.pageIndex;pageIndex<pages.length;pageIndex++){
        const firstLine = pageIndex === previous.pageIndex ? previous.lineIndex + 1 : 0;
        for(let lineIndex=firstLine;lineIndex<pages[pageIndex].length;lineIndex++){
          const line = String(pages[pageIndex][lineIndex] || "");
          if(!line.trim() || /^سُورَةُ\s/.test(line) || line.startsWith("بِسْمِ")) continue;
          return {pageIndex,lineIndex};
        }
      }
      return null;
    }
    const eventsByPage = Array.from({length:pages.length},() => []);
    const juzEvents = [];
    for(const event of meta.events){
      const start = findStartPosition(Number(event.sura),Number(event.aya));
      const position = event.type === "sajda" ? findSajdaPosition(pages,markerByKey,Number(event.sura),Number(event.aya),start) : start;
      if(!position || position.lineIndex < 0 || position.lineIndex >= 15){
        throw new Error("মুসহাফ ইভেন্টের লাইন-অবস্থান নির্ণয় করা যায়নি: " + event.type + " " + event.sura + ":" + event.aya);
      }
      const mapped = {...event,...position,ordinal:ordinalOf(Number(event.sura),Number(event.aya))};
      if(event.type === "juz") juzEvents.push(mapped);
      if(event.type === "hizb" || event.type === "sajda") eventsByPage[position.pageIndex].push(mapped);
    }
    eventsByPage.forEach(list => list.sort((a,b) => a.lineIndex-b.lineIndex));
    if(eventsByPage.some(list => list.length > 2)) throw new Error("একটি পৃষ্ঠায় প্রত্যাশার চেয়ে বেশি মুসহাফ চিহ্ন পাওয়া গেছে");
    let currentJuz = 1;
    const juzByPage = pages.map((page,pageIndex) => {
      const first = firstMarkerByPage[pageIndex];
      if(first){
        for(const event of juzEvents){
          if(event.ordinal <= first.ordinal) currentJuz = Number(event.index);
          else break;
        }
      }
      return currentJuz;
    });
    const ayahPageMap = new Array(6236);
    markers.forEach(marker => { ayahPageMap[marker.ordinal] = marker.pageIndex; });
    return {eventsByPage,juzByPage,ayahPageMap};
  }

  function mxIcon(d){
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox","0 0 24 24");
    svg.setAttribute("width","22");
    svg.setAttribute("height","22");
    svg.setAttribute("fill","none");
    svg.setAttribute("stroke","currentColor");
    svg.setAttribute("stroke-width","1.8");
    svg.setAttribute("stroke-linecap","round");
    svg.setAttribute("stroke-linejoin","round");
    svg.setAttribute("aria-hidden","true");
    const path = document.createElementNS(ns,"path");
    path.setAttribute("d",d);
    svg.appendChild(path);
    return svg;
  }
  const MX_ICON = {
    back: "M19 12H5M11 6l-6 6 6 6",
    left: "M15 6l-6 6 6 6",
    right: "M9 6l6 6-6 6",
    up: "M6 15l6-6 6 6",
    down: "M6 9l6 6 6-6",
    sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4v6M9 14v6",
    play: "M8 5l11 7-11 7z",
    pause: "M9 5v14M15 5v14",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"
  };

  // Swap a drawn icon for a Material Symbols one
  function useMs(button,name){
    const span = document.createElement("span");
    span.className = "ms";
    span.style.fontSize = "24px";
    span.setAttribute("aria-hidden","true");
    span.textContent = name;
    button.replaceChildren(span);
  }
  function mxIconButton(className, label, iconPath, handler){
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.setAttribute("aria-label", label);
    button.title = label;
    button.appendChild(mxIcon(iconPath));
    button.addEventListener("click", handler);
    return button;
  }

  window.qxOpenMushaf = function(){
    const existing = document.querySelector(".qx-mushaf-overlay");
    if(existing && typeof window.qxCloseMushaf === "function") window.qxCloseMushaf();
    else if(existing) existing.remove();

    const overlay = document.createElement("section");
    overlay.className = "qx-mushaf-overlay";
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-label","মুসহাফ পাঠ");

    let sheetOpen = false;
    let loadSequence = 0;
    let mushafResizeObserver = null;
    const previousBodyOverflow = document.body.style.overflow;
    // The Mushaf updates the global last position, but must not replace an
    // already-open Quran reader\x27s in-memory reading context when the overlay closes.
    const previousReading = typeof reading !== "undefined" ? reading : null;

    /* ---- Ayah audio ---- */
    let ayahSegments = null, playingAyah = -1, audioList = null, turningTo = 0;
    function ayahRef(ordinal){
      let sura = 0, rest = ordinal;
      while(rest >= Number(mushafMeta.suras[sura].ayas)){ rest -= Number(mushafMeta.suras[sura].ayas); sura++; }
      return {sura:sura+1,aya:rest+1};
    }
    function ayahOrdinal(sura,aya){
      return mushafMeta.suras.slice(0,sura-1).reduce((sum,item) => sum + Number(item.ayas),0) + aya - 1;
    }
    function surahInfo(sura){
      return (typeof surahs !== "undefined" && surahs && surahs.find(item => item.number === sura)) || {number:sura,englishName:mushafMeta.suras[sura-1].tname};
    }
    function surahList(sura){
      const info = surahInfo(sura);
      audioList = Array.from({length:Number(mushafMeta.suras[sura-1].ayas)},(_,i) => ({s:info,no:i+1}));
      return audioList;
    }
    /* Ayahs of the page holding this ayah (the open page first), for page repeat */
    function pageList(sura,aya){
      if(!ayahSegments || !mushafMeta) return null;
      const target = ayahOrdinal(sura,aya);
      const has = index => (ayahSegments.parts[index] || []).some(line => (line || []).some(part => part.ordinal === target));
      const index = has(pageNo-1) ? pageNo-1 : ayahSegments.firstPage[target];
      if(!Number.isInteger(index)) return null;
      const ordinals = new Set();
      ayahSegments.parts[index].forEach(line => (line || []).forEach(part => ordinals.add(part.ordinal)));
      return Array.from(ordinals).sort((a,b) => a-b).map(ordinal => {
        const ref = ayahRef(ordinal);
        return {s:surahInfo(ref.sura),no:ref.aya};
      });
    }
    function playSurahFrom(sura,aya){
      if(!audioList || audioList[0].s.number !== sura || currentPlaylist !== audioList) surahList(sura);
      playAyahFromList(audioList,sura,aya);
    }
    function playOrdinal(ordinal){
      if(!mushafMeta || !Number.isInteger(ordinal)) return;
      const ref = ayahRef(ordinal);
      playSurahFrom(ref.sura,ref.aya);
    }
    function paintAyah(){
      viewport.querySelectorAll(".qx-mushaf-aya").forEach(el => el.classList.toggle("qx-playing",Number(el.dataset.aya) === playingAyah));
    }
    function onAudioAyah(event){
      const d = event.detail;
      playingAyah = d && mushafMeta ? ayahOrdinal(d.s,d.a) : -1;
      // Turn the page only when the playing ayah is not on the open one
      if(playingAyah >= 0 && ayahSegments && !viewport.querySelector('.qx-mushaf-aya[data-aya="' + playingAyah + '"]')){
        const page = ayahSegments.firstPage[playingAyah];
        if(Number.isInteger(page)) turnPage(page+1);
      }
      paintAyah();
    }
    // Soft slide and fade for page turns made by the audio
    function turnPage(number){
      const old = viewport.firstElementChild;
      const still = document.hidden || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
      if(!old || !old.animate || still){ showPage(number); return; }
      if(number === turningTo) return;
      turningTo = number;
      // The next page comes in from the left, as in a right-to-left book
      const dir = number > pageNo ? 1 : -1;
      const out = old.animate([{opacity:1,translate:"0"},{opacity:0,translate:(dir*48)+"px"}],{duration:180,easing:"ease-in",fill:"forwards"});
      out.onfinish = () => {
        // Skip if another turn or a manual page change came first
        if(turningTo !== number || viewport.firstElementChild !== old){ turningTo = 0; return; }
        turningTo = 0;
        showPage(number);
        viewport.firstElementChild.animate([{opacity:0,translate:(-dir*48)+"px"},{opacity:1,translate:"0"}],{duration:320,easing:"ease-out"});
      };
    }
    function onListEnded(){
      const item = currentPlaylist[currentPlayIdx];
      if(!item || currentPlaylist !== audioList || item.s.number >= 114) return false;
      playSurahFrom(item.s.number+1,1);
      return true;
    }

    // A sidebar click leaves the Mushaf first, so the new page is not hidden behind it
    const sideNav = document.getElementById("nav");
    function onSideNavClick(event){ if(event.target.closest("button")) closeMushaf(); }
    if(sideNav) sideNav.addEventListener("click",onSideNavClick,true);

    function closeMushaf(){
      if(sideNav) sideNav.removeEventListener("click",onSideNavClick,true);
      loadSequence++;
      document.removeEventListener("qx-audio-ayah",onAudioAyah);
      clearTimeout(playIconTimer);
      playElements.forEach(el => playEvents.forEach(name => el.removeEventListener(name,syncPlayButton)));
      if(window.qxAudioListEnded === onListEnded) delete window.qxAudioListEnded;
      if(window.qxEndPageRepeat) window.qxEndPageRepeat();
      delete window.qxMushafRepeat;
      // Leaving the Mushaf keeps the audio playing, minimised to the floating button
      if(audioBar.style.display === "block"){
        qxSetAudioExpanded(false);
        document.getElementById("audioHide").click();
      }
      if(window.qxMushafPageApi === showPage) delete window.qxMushafPageApi;
      if(mushafResizeObserver) mushafResizeObserver.disconnect();
      if(barObserver) barObserver.disconnect();
      overlay.remove();
      document.removeEventListener("keydown",onMushafKeyDown);
      document.body.classList.remove("qx-mushaf-open","qx-mushaf-sheet-open","qx-mushaf-full");
      if(document.body.style.overflow === "hidden") document.body.style.overflow = previousBodyOverflow;
      // Keep the Mushaf page in persistent last for Resume, while restoring
      // the underlying Quran reader context for scroll saving and reader controls.
      try { if (typeof reading !== "undefined") reading = previousReading; } catch(e) {}
      qxStartAutoScroll();
      if(window.qxCloseMushaf === closeMushaf) delete window.qxCloseMushaf;
    }
    function onMushafKeyDown(event){
      if(event.key !== "Escape") return;
      if(ayahPick && overlay.querySelector(".qx-sa")) ayahPick.close(); else if(sheetOpen) closeSheet(); else closeMushaf();
    }
    window.qxCloseMushaf = closeMushaf;

    /* ---- Header: title, settings, close ---- */
    const header = document.createElement("header");
    header.className = "qx-mushaf-header";
    const closeBtn = mxIconButton("qx-mushaf-iconbtn qx-mushaf-close","ফিরে যান",MX_ICON.back,closeMushaf);
    header.append(closeBtn);
    const toolbar = document.createElement("div");
    toolbar.className = "qx-mushaf-toolbar";
    const layoutSelect = document.createElement("select");
    layoutSelect.setAttribute("aria-label","মুসহাফের ধরন");
    layoutSelect.add(new Option("ইন্দোপাক মুসহাফ","indopak15"));
    layoutSelect.add(new Option("মাদানি মুসহাফ","madina15"));
    toolbar.append(layoutSelect);
    header.append(toolbar);
    const settingsBtn = mxIconButton("qx-mushaf-iconbtn qx-mushaf-header-settings","মুসহাফ সেটিং",MX_ICON.sliders,() => openSheet());
    useMs(settingsBtn,"tune");
    const playBtn = mxIconButton("qx-mushaf-iconbtn qx-mushaf-play","পৃষ্ঠার শুরু থেকে শুনুন",MX_ICON.play,() => {
      // Pause or resume the loaded ayah; otherwise start from the top of the page
      const loaded = currentPlayIdx >= 0 && !!audioObj.getAttribute("src");
      if(isAudioPlaying() || (loaded && viewport.querySelector('.qx-mushaf-aya[data-aya="' + playingAyah + '"]'))){
        document.getElementById("audioPlayPause").click();
        return;
      }
      const first = viewport.querySelector(".qx-mushaf-aya");
      if(first) playOrdinal(Number(first.dataset.aya));
    });
    function isAudioPlaying(){ return currentPlayIdx >= 0 && !audioObj.paused && !audioObj.ended; }
    let playIconTimer = 0;
    const playEvents = ["play","pause","ended","emptied"];
    const playElements = [audioObj,_nextAudioObj]; // they swap roles between ayahs
    useMs(playBtn,"play_arrow");
    function paintPlayButton(){
      const playing = isAudioPlaying();
      playBtn.firstElementChild.textContent = playing ? "pause" : "play_arrow";
      playBtn.setAttribute("aria-label",playing ? "বিরতি দিন" : "পৃষ্ঠার শুরু থেকে শুনুন");
    }
    // Short delay: no flicker in the gap between two ayahs
    function syncPlayButton(){ clearTimeout(playIconTimer); playIconTimer = setTimeout(paintPlayButton,150); }
    const actions = document.createElement("div");
    actions.className = "qx-mushaf-actions";
    const searchBtn = mxIconButton("qx-mushaf-iconbtn qx-mushaf-search","আয়াত খুঁজুন",MX_ICON.up,() => openAyahPicker());
    useMs(searchBtn,"search");
    actions.append(searchBtn,settingsBtn);
    header.appendChild(actions);

    const status = document.createElement("p");
    status.className = "qx-mushaf-status";
    status.setAttribute("role","status");
    const viewport = document.createElement("div");
    viewport.className = "qx-mushaf-viewport";

    /* ---- Footer: info row, previous / slider / next ---- */
    const navigation = document.createElement("div");
    navigation.className = "qx-mushaf-navigation";
    navigation.setAttribute("role","navigation");
    const infoRow = document.createElement("div");
    infoRow.className = "qx-mushaf-info";
    const infoPage = document.createElement("button");
    infoPage.type = "button";
    const infoPageLabel = document.createElement("span");
    infoPage.append(infoPageLabel);
    infoPage.className = "qx-mushaf-ayah-picker-trigger";
    infoPage.setAttribute("aria-label","আয়াত নির্বাচন করুন");
    const infoSurah = document.createElement("span");
    infoSurah.className = "qx-mushaf-info-surah";
    infoSurah.setAttribute("lang","ar");
    infoSurah.setAttribute("dir","rtl");
    infoRow.append(infoPage,playBtn,infoSurah);
    const navRow = document.createElement("div");
    navRow.className = "qx-mushaf-navrow";
    const slider = document.createElement("input");
    slider.type = "range";
    slider.min = "1";
    slider.step = "1";
    slider.value = "1";
    slider.className = "qx-mushaf-slider";
    slider.setAttribute("dir","rtl");
    slider.setAttribute("aria-label","পৃষ্ঠায় যান");
    /* The mushaf reads right to left: the left button is next page, the right button is previous page */
    const next = mxIconButton("qx-mushaf-navbtn","পরের পৃষ্ঠা",MX_ICON.left,() => showPage(pageNo+1));
    const previous = mxIconButton("qx-mushaf-navbtn","আগের পৃষ্ঠা",MX_ICON.right,() => showPage(pageNo-1));
    navRow.append(next,slider,previous);
    navigation.append(infoRow,navRow);
    let ayahPick = null; // open surah + ayah picker (QXPicker.openSurahAyah)

    /* ---- Settings bottom sheet ---- */
    const sheetWrap = document.createElement("div");
    sheetWrap.className = "qx-mushaf-sheetwrap";
    sheetWrap.setAttribute("aria-hidden","true");
    const backdrop = document.createElement("div");
    backdrop.className = "qx-mushaf-backdrop";
    const sheet = document.createElement("div");
    sheet.className = "qx-mushaf-sheet";
    sheet.setAttribute("role","dialog");
    sheet.setAttribute("aria-label","মুসহাফ সেটিং");
    const sheetHead = document.createElement("div");
    sheetHead.className = "qx-mushaf-sheet-head";
    const grabber = document.createElement("div");
    grabber.className = "qx-mushaf-grabber";
    const sheetTitle = document.createElement("strong");
    sheetTitle.textContent = "মুসহাফ সেটিং";
    sheetHead.append(grabber,sheetTitle);
    sheet.appendChild(sheetHead);
    sheetWrap.append(backdrop,sheet);

    function makeRow(labelText, hintText, control){
      const row = document.createElement("div");
      row.className = "qx-mushaf-row";
      const label = document.createElement("div");
      label.className = "qx-mushaf-row-label";
      label.textContent = labelText;
      if(hintText){
        const hint = document.createElement("small");
        hint.textContent = hintText;
        label.appendChild(hint);
      }
      row.append(label,control);
      return row;
    }
    function makeSwitch(labelText, on, onChange){
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = "qx-mushaf-switch" + (on ? " on" : "");
      sw.setAttribute("role","switch");
      sw.setAttribute("aria-checked",on ? "true" : "false");
      sw.setAttribute("aria-label",labelText);
      sw.addEventListener("click",() => {
        const value = !sw.classList.contains("on");
        sw.classList.toggle("on",value);
        sw.setAttribute("aria-checked",value ? "true" : "false");
        onChange(value);
      });
      return sw;
    }

    // Page fit is a mouse-PC setting; elsewhere a saved "width" would have no switch to undo it
    const desktop = window.matchMedia("(min-width:900px) and (hover:hover) and (pointer:fine)").matches;
    let fit = desktop && MX_PREF.get("qx_mushaf_fit","page") === "width" ? "width" : "page";
    let swipeOn = MX_PREF.get("qx_mushaf_swipe","1") !== "0";
    let pressPlayOn = MX_PREF.get("qx_mushaf_longpress","1") !== "0";

    let big = MX_PREF.get("qx_mushaf_big","0") === "1";

    function applyView(){
      overlay.classList.toggle("qx-mushaf-big",big);
      viewport.dataset.big = big ? "1" : "0";
      viewport.dataset.fit = fit;
      const page = viewport.firstElementChild;
      if(page){
        fitMushafPage(page,viewport);
        if(layout === "indopak15") positionIndopakMarkers(page,pageNo-1,indopakFrameData);
      }
    }

    const fitRow = makeRow("পৃষ্ঠা ফিট","পুরো পৃষ্ঠা এক স্ক্রিনে; বন্ধ করলে প্রস্থ ভরে স্ক্রল",makeSwitch("পৃষ্ঠা ফিট",fit === "page",value => {
      fit = value ? "page" : "width";
      MX_PREF.set("qx_mushaf_fit",fit);
      applyView();
      viewport.scrollTop = 0;
    }));
    sheet.append(
      makeRow("বড় লেখা","নকশা সরিয়ে লেখা বড় করে; পৃষ্ঠা নিচে স্ক্রল করে পড়ুন",makeSwitch("বড় লেখা",big,value => {
        big = value;
        MX_PREF.set("qx_mushaf_big",value ? "1" : "0");
        applyView();
        viewport.scrollTop = 0;
      })),
      fitRow,
      makeRow("সোয়াইপে পৃষ্ঠা বদল","বাম থেকে ডানে টানলে পরের পৃষ্ঠা",makeSwitch("সোয়াইপে পৃষ্ঠা বদল",swipeOn,value => {
        swipeOn = value;
        MX_PREF.set("qx_mushaf_swipe",value ? "1" : "0");
      })),
      makeRow("লং প্রেসে অডিও","আয়াত চেপে ধরলে তিলাওয়াত শুরু হয়",makeSwitch("লং প্রেসে অডিও",pressPlayOn,value => {
        pressPlayOn = value;
        MX_PREF.set("qx_mushaf_longpress",value ? "1" : "0");
      }))
    );
    const tip = document.createElement("p");
    tip.className = "qx-mushaf-tip";
    tip.textContent = "পৃষ্ঠায় একবার ট্যাপ করলে হেডার ও ফুটার লুকায়, আবার ট্যাপ করলে ফিরে আসে।";
    sheet.appendChild(tip);

    function openSheet(){
      /* Fit mode matters only when the whole page is limited by height (not on portrait phones). */
      const vs = getComputedStyle(viewport);
      const w = viewport.clientWidth - parseFloat(vs.paddingLeft) - parseFloat(vs.paddingRight);
      const h = viewport.clientHeight - parseFloat(vs.paddingTop) - parseFloat(vs.paddingBottom);
      fitRow.style.display = desktop && !isShortMushafScreen() && h * 5 / 7 < Math.min(640, w) ? "" : "none";
      sheetOpen = true;
      sheet.style.transform = "";
      sheetWrap.classList.add("open");
      document.body.classList.add("qx-mushaf-sheet-open");
      sheetWrap.setAttribute("aria-hidden","false");
    }
    function closeSheet(){
      sheetOpen = false;
      sheet.classList.remove("dragging");
      sheet.style.transform = "";
      sheetWrap.classList.remove("open");
      document.body.classList.remove("qx-mushaf-sheet-open");
      sheetWrap.setAttribute("aria-hidden","true");
    }
    backdrop.addEventListener("click",closeSheet);

    /* Swipe down to dismiss */
    let dragStartY = null, dragDy = 0, dragStartTime = 0;
    sheetHead.addEventListener("pointerdown",event => {
      dragStartY = event.clientY;
      dragDy = 0;
      dragStartTime = Date.now();
      sheet.classList.add("dragging");
      try{ sheetHead.setPointerCapture(event.pointerId); }catch(e){}
    });
    sheetHead.addEventListener("pointermove",event => {
      if(dragStartY === null) return;
      dragDy = Math.max(0,event.clientY - dragStartY);
      sheet.style.transform = "translateY(" + dragDy + "px)";
    });
    function endDrag(){
      if(dragStartY === null) return;
      const fast = dragDy > 30 && (Date.now() - dragStartTime) < 250;
      dragStartY = null;
      sheet.classList.remove("dragging");
      if(dragDy > 90 || fast) closeSheet(); else sheet.style.transform = "";
      dragDy = 0;
    }
    sheetHead.addEventListener("pointerup",endDrag);
    sheetHead.addEventListener("pointercancel",endDrag);

    /* Touch: drag down from inside the sheet while it is scrolled to the top. */
    let touchStart = null;
    sheet.addEventListener("touchstart",event => {
      touchStart = null;
      if(!sheetOpen || event.touches.length !== 1 || sheet.scrollTop > 0) return;
      if(typeof qxGestureOn === "function" && !qxGestureOn("popup")) return;
      if(event.target.closest("input,select,textarea,[data-no-swipe],.qx-mushaf-sheet-head")) return;
      const t = event.touches[0];
      touchStart = { x:t.clientX, y:t.clientY, time:Date.now() };
    },{passive:true});
    sheet.addEventListener("touchmove",event => {
      if(!touchStart) return;
      const t = event.touches[0];
      const dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y;
      if(dragStartY === null){
        if(event.touches.length !== 1){ touchStart = null; return; }
        /* Upward or sideways moves stay as normal scrolling. */
        if(dy <= 0 || Math.abs(dx) > dy){ if(Math.abs(dx) > 8 || dy < 0) touchStart = null; else event.preventDefault(); return; }
        event.preventDefault();
        if(dy < 8) return;
        dragStartY = touchStart.y;
        dragStartTime = touchStart.time;
        sheet.classList.add("dragging");
      }
      event.preventDefault();
      dragDy = Math.max(0,dy);
      sheet.style.transform = "translateY(" + dragDy + "px)";
    },{passive:false});
    sheet.addEventListener("touchend",() => {
      if(!touchStart) return;
      touchStart = null;
      endDrag();
    });
    sheet.addEventListener("touchcancel",() => {
      if(!touchStart) return;
      touchStart = null;
      dragDy = 0;
      endDrag();
    });

    /* ---- Page data and display ---- */
    let pages = [];
    let pageSurah = [];
    let pageNo = 1;
    let layout = "indopak15";
    let madinaFontFace = null;
    let madinaFrameTemplates = null;
    let madinaFrameData = null;
    let madinaMeta = null;
    let mushafMeta = null;
    let indopakFrameTemplates = null;
    let indopakFrameData = null;

    let pageSuraIndex = [];
    function buildSurahLabels(){
      let current = "", count = 0;
      pageSuraIndex = [];
      pageSurah = pages.map(function(lines){
        (Array.isArray(lines) ? lines : []).forEach(function(text){
          if(SURA_LINE.test(String(text || ""))){ current = String(text).trim(); count++; }
        });
        pageSuraIndex.push(Math.max(1,count));
        return current;
      });
    }
    function surahNames(){
      return mushafMeta.suras.map((sura,index) => ({
        name: String((window.QX_BN_SURAH && window.QX_BN_SURAH[index]) || sura.bname || sura.tname || sura.name || "").replace(/^[\s0-9\u0966-\u096F\u09E6-\u09EF\u0660-\u0669.\-–—)]+/,""),
        count: Number(sura.ayas)
      }));
    }
    function openAyahPicker(){
      if(!mushafMeta || !mushafMeta.suras) return;
      ayahPick = window.QXPicker.openSurahAyah({
        container: overlay,
        surah: pageSuraIndex[pageNo-1] || 1,
        surahs: surahNames(),
        onSelect: jumpToAyah
      });
    }
    function jumpToAyah(sura,aya){
      const data = layout === "indopak15" ? indopakFrameData : madinaFrameData;
      if(!data || !data.ayahPageMap || !mushafMeta) return;
      const ordinal = mushafMeta.suras.slice(0,sura-1).reduce((sum,item)=>sum+Number(item.ayas),0)+aya-1;
      const pageIndex = data.ayahPageMap[ordinal];
      if(Number.isInteger(pageIndex)) showPage(pageIndex+1);
    }
    function updateInfo(number){
      const englishDigits = (document.documentElement.lang || "bn").toLowerCase().startsWith("en");
      const formatNumber = value => englishDigits ? String(value) : mxBn(value);
      infoPageLabel.textContent = formatNumber(number) + " / " + formatNumber(pages.length);
      infoSurah.textContent = pageSurah[number-1] || "";
    }

    function showPage(number){
      if(!pages.length) return;
      pageNo = Math.max(1,Math.min(pages.length,Number(number)||1));
slider.max = String(pages.length);
      slider.value = String(pageNo);
      updateInfo(pageNo);
      const frameData = layout === "indopak15" ? indopakFrameData : madinaFrameData;
      side.setPage(pageNo,pageSuraIndex[pageNo-1] || 1,(frameData && frameData.juzByPage[pageNo-1]) || 1);
      previous.disabled = pageNo === 1;
      next.disabled = pageNo === pages.length;
      viewport.replaceChildren(makePage(pages,pageNo-1,layout,madinaFrameTemplates,madinaFrameData,pageSurah[pageNo-1],indopakFrameTemplates,indopakFrameData,ayahSegments && ayahSegments.parts[pageNo-1]));
      paintAyah();
      fitMushafPage(viewport.firstElementChild,viewport);
      requestAnimationFrame(() => {
        const page=viewport.firstElementChild;
        fitMushafPage(page,viewport);
        if(layout==="indopak15") positionIndopakMarkers(page,pageNo-1,indopakFrameData);
      });
      viewport.scrollTop = 0;
      try { localStorage.setItem("qx_mushaf_page",String(pageNo)); } catch(e) {}
      // History entry: mushaf page (t: "m")
      try{
        const _m = {t:"m", n:pageNo, y:0, m:layout, at: Date.now()};
        if(typeof qxPushHistory === "function") qxPushHistory(_m);
        // Also store it as the last mushaf position, used to resume reading
        if(typeof reading !== "undefined"){
          reading = last = {t:"m", n:pageNo, y:0, m:layout, at: Date.now()};
          lsSet("last", last);
        }
      }catch(e){}
    }

    window.qxMushafPageApi = showPage;

    async function loadLayout(value){
      const requestId = ++loadSequence;
      layout = value;
      overlay.dataset.layout = layout;
      try { localStorage.setItem("qx_mushaf_layout",layout); } catch(e) {}
      pages = [];
      ayahSegments = null;
      pageSurah = [];
      madinaFrameTemplates = null;
      madinaFrameData = null;
      madinaMeta = null;
      indopakFrameTemplates = null;
      indopakFrameData = null;
      viewport.replaceChildren();
      status.replaceChildren();
      status.textContent = "মুসহাফ লোড হচ্ছে…";

      try{
        if(layout === "indopak15"){
          const loadedPages = await fetchIndoPak();
          if(requestId !== loadSequence) return;
          pages = loadedPages;
          await document.fonts.load('400 24px "DigitalKhatt IndoPak"');
          if(requestId !== loadSequence) return;
          const loadedMeta = await fetchMushafMeta();
          if(requestId !== loadSequence) return;
          mushafMeta = loadedMeta;
          const loadedFrames = await fetchIndopakFrames();
          if(requestId !== loadSequence) return;
          indopakFrameData = buildIndopakFrameData(pages,loadedMeta);
          indopakFrameTemplates = loadedFrames;
        } else {
          const loadedPages = await fetchMadinah();
          if(requestId !== loadSequence) return;
          const fontBlob = loadedPages ? await window.quranixPackageStore.getMushafFont() : null;
          if(requestId !== loadSequence) return;
          if(!loadedPages || !fontBlob){
            status.textContent = "মাদানি মুসহাফ অফলাইনে ব্যবহারের আগে ডাউনলোড করতে হবে।";
            const downloadBtn = document.createElement("button");
            downloadBtn.type = "button";
            downloadBtn.className = "qx-btn";
            downloadBtn.textContent = "মাদানি মুসহাফ ডাউনলোড";
            downloadBtn.onclick = () => {
              if(typeof window.runPackage === "function"){
                closeMushaf();
                window.runPackage("mushaf","madina-15","মাদানি মুসহাফ");
              } else {
                status.textContent = "ডাউনলোড ম্যানেজার পাওয়া যায়নি।";
              }
            };
            status.appendChild(downloadBtn);
            return;
          }
          const fontData = await fontBlob.arrayBuffer();
          if(requestId !== loadSequence) return;
          const loadedFontFace = new FontFace("DigitalKhatt New Madina",fontData,{weight:"400 700"});
          await loadedFontFace.load();
          if(requestId !== loadSequence) return;
          if(madinaFontFace) document.fonts.delete(madinaFontFace);
          madinaFontFace = loadedFontFace;
          document.fonts.add(madinaFontFace);
          await document.fonts.load('400 24px "DigitalKhatt New Madina"');
          if(requestId !== loadSequence) return;
          const loadedMeta = await fetchMushafMeta();
          if(requestId !== loadSequence) return;
          mushafMeta = loadedMeta;
          const loadedFrame = await fetchMadaniFrame();
          if(requestId !== loadSequence) return;
          pages = loadedPages;
          madinaMeta = loadedMeta;
          madinaFrameTemplates = loadedFrame;
        }
        if(requestId !== loadSequence) return;
        if(!Array.isArray(pages) || !pages.length) throw new Error("মুসহাফের ডেটা পাওয়া যায়নি");
        status.textContent = "";
    buildSurahLabels();
        if(layout === "madina15") madinaFrameData = buildMadinaFrameData(pages,madinaMeta);
        ayahSegments = buildAyahSegments(pages);
        const current = audioBar.style.display === "block" && currentPlaylist[currentPlayIdx];
        playingAyah = current ? ayahOrdinal(current.s.number,current.no) : -1;
        side.setData(surahNames(),mushafMeta);
        const savedPage = Number(localStorage.getItem("qx_mushaf_page")) || 1;
        showPage(savedPage);
      } catch(error){
        if(requestId === loadSequence) status.textContent = error.message || "মুসহাফ লোড করা যায়নি।";
      }
    }

slider.addEventListener("input",() => { updateInfo(Number(slider.value) || 1); });
    slider.addEventListener("change",() => showPage(slider.value));
    layoutSelect.addEventListener("change",() => loadLayout(layoutSelect.value));
    infoRow.addEventListener("click",event => { if(!event.target.closest(".qx-mushaf-play")) openAyahPicker(); });
    /* Long press on an ayah: play from there */
    let pressTimer = 0, longPressed = false, pressX = 0, pressY = 0;
    const cancelPress = () => clearTimeout(pressTimer);
    viewport.addEventListener("pointerdown",event => {
      cancelPress();
      longPressed = false;
      const ayah = event.target.closest(".qx-mushaf-aya");
      if(!pressPlayOn || !ayah || !event.isPrimary || event.button !== 0) return;
      pressX = event.clientX; pressY = event.clientY;
      pressTimer = setTimeout(() => { longPressed = true; playOrdinal(Number(ayah.dataset.aya)); },550);
    });
    viewport.addEventListener("pointermove",event => {
      if(Math.hypot(event.clientX-pressX,event.clientY-pressY) > 10) cancelPress();
    });
    viewport.addEventListener("pointerup",cancelPress);
    viewport.addEventListener("pointercancel",cancelPress);
    viewport.addEventListener("contextmenu",event => { if(event.target.closest(".qx-mushaf-aya")) event.preventDefault(); });

    viewport.addEventListener("click",event => {
      if(longPressed){ longPressed = false; return; }
      if(!event.target.closest(".qx-mushaf-page")) return;
      document.body.classList.toggle("qx-mushaf-full",overlay.classList.toggle("qx-mushaf-controls-hidden"));
    });

    /* Swipe: a rightward drag goes to the next page (right-to-left book order) */
    let touchX = null, touchY = null;
    viewport.addEventListener("touchstart",event => {
      if(event.touches.length !== 1){ touchX = null; return; }
      touchX = event.touches[0].clientX;
      touchY = event.touches[0].clientY;
    },{passive:true});
    viewport.addEventListener("touchend",event => {
      if(touchX === null || !swipeOn || longPressed) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - touchX;
      const dy = touch.clientY - touchY;
      touchX = null;
      if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) showPage(pageNo + (dx > 0 ? 1 : -1));
    },{passive:true});

    const side = makeMushafSide(jumpToAyah);
    const barObserver = window.ResizeObserver ? new ResizeObserver(() => side.el.style.setProperty("--qx-mbar-h",audioBar.offsetHeight + "px")) : null;
    if(barObserver) barObserver.observe(audioBar);
    overlay.append(header,status,viewport,navigation,side.el,sheetWrap);
    document.body.appendChild(overlay);
    document.body.classList.add("qx-mushaf-open");
    applyView();
    if(window.ResizeObserver){
      mushafResizeObserver = new ResizeObserver(() => {
        const page = viewport.firstElementChild;
        if(page){
          fitMushafPage(page,viewport);
          if(layout==="indopak15") positionIndopakMarkers(page,pageNo-1,indopakFrameData);
        }
      });
      mushafResizeObserver.observe(viewport);
    }
    qxStopAutoScrollFrame();
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown",onMushafKeyDown);
    document.addEventListener("qx-audio-ayah",onAudioAyah);
    window.qxAudioListEnded = onListEnded;
    playElements.forEach(el => playEvents.forEach(name => el.addEventListener(name,syncPlayButton)));
    paintPlayButton();
    window.qxMushafRepeat = {pageList,surahList};
    closeBtn.focus();
    try {
      layout = String(localStorage.getItem("qx_mushaf_layout") || "").replace(/^"|"$/g, "") === "madina15" ? "madina15" : "indopak15";
      pageNo = Number(localStorage.getItem("qx_mushaf_page")) || 1;
    } catch(e) {}
    layoutSelect.value = layout;
    loadLayout(layout);
  };

  window.qxShowMushafPage = function(number){
    const page = Math.max(1,Math.floor(Number(number)||1));
    try { localStorage.setItem("qx_mushaf_page",String(page)); } catch(e) {}
    const overlay = document.querySelector(".qx-mushaf-overlay");
    if(overlay && typeof window.qxMushafPageApi === "function"){
      window.qxMushafPageApi(page);
      return true;
    }
    if(typeof window.qxOpenMushaf === "function"){
      window.qxOpenMushaf();
      return true;
    }
    return false;
  };
})();
