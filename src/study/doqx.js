/* Document viewer for PDF, TXT and Markdown files, plus a TXT/Markdown editor.
 * Lazy-loaded by src/core/pwa.js; not listed in index.html. Exposes only window.QXDoc. Edit rules: see README.md. */
(function(){
"use strict";

if (window.QXDoc && window.QXDoc.version) return;

/* [DOQX-CONFIG] start */
var DOQX_VERSION = "doqx-2.2.0";
var PDFJS_DIR = "assets/libs/";
var MAX_TEXT_BYTES = 10 * 1024 * 1024;
var MAX_CANVAS_PIXELS = 16 * 1024 * 1024;
var MAX_PIXEL_RATIO = 2;
var ZOOM_MIN = 0.4;
var ZOOM_MAX = 4;
var ZOOM_STEP = 1.2;
var FIT_MAX_WIDTH = 900;
var PAGE_PAD = 8;
var SEARCH_DELAY = 250;
/* [DOQX-CONFIG] end */

/* [DOQX-STYLES] start */
var DOQX_CSS = [
  ".qx-doc-overlay{position:fixed;inset:0;z-index:var(--qx-z-document,110);display:flex;background:var(--qx-bg,#F5F5F5)}",
  ".qx-doc{display:flex;flex-direction:column;width:100%;height:100%;min-height:0;background:var(--qx-bg,#F5F5F5);color:var(--qx-text-color,#222);outline:none}",
  ".qx-doc-bar{display:flex;align-items:center;gap:4px;padding:calc(8px + env(safe-area-inset-top,0px)) 6px 8px;background:var(--qx-card-bg,#fff);border-bottom:1px solid var(--qx-border,#ddd)}",
  ".qx-doc-title{flex:1;min-width:0;margin:0;font-size:var(--qx-fs-md,16px);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".qx-doc-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}",
  ".qx-doc-subbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 10px;background:var(--qx-card-bg,#fff);border-bottom:1px solid var(--qx-border,#ddd)}",
  ".qx-doc-subbar[hidden]{display:none}",
  ".qx-doc-sep{width:1px;align-self:stretch;margin:2px 4px;background:var(--qx-border,#ddd)}",
  ".qx-doc-btn{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:36px;height:36px;padding:0 10px;border:1px solid var(--qx-border,#ddd);border-radius:var(--qx-radius-lg,12px);background:var(--qx-card-bg,#fff);color:var(--qx-text-color,#222);font:inherit;font-size:var(--qx-fs-sm,14px);line-height:1;cursor:pointer}",
  ".qx-doc-btn:hover{background:var(--qx-main-soft,#E6F2F0)}",
  ".qx-doc-btn:active{transform:scale(.96)}",
  ".qx-doc-btn:focus-visible,.qx-doc-pageinput:focus-visible,.qx-doc-searchinput:focus-visible,.qx-doc-pwinput:focus-visible{outline:2px solid var(--qx-main-color,#0F766E);outline-offset:2px}",
  ".qx-doc-scroll:focus-visible,.qx-doc-textwrap:focus-visible{outline:2px solid var(--qx-main-color,#0F766E);outline-offset:-2px}",
  ".qx-doc-title[data-dirty=true]::before{content:\"\\25CF \";color:var(--qx-main-color,#0F766E)}",
  ".qx-doc-confirm{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 10px;background:var(--qx-main-soft,#E6F2F0);border-bottom:1px solid var(--qx-border,#ddd)}",
  ".qx-doc-confirm span{flex:1;min-width:12em;font-size:var(--qx-fs-sm,14px)}",
  ".qx-ed{flex:1;display:flex;flex-direction:column;min-height:0}",
  ".qx-ed-toolbar{display:flex;align-items:center;gap:6px;width:100%;min-width:0;overflow-x:auto}",
  ".qx-ed-toolbar>*{flex:none}",
  ".qx-ed-label{display:none}",
  "@media (min-width:900px){.qx-ed-label{display:inline}}",
  ".qx-ed-flip{transform:scaleX(-1)}",
  ".qx-ed-find{display:flex;flex-direction:column;gap:6px;padding:6px 10px;background:var(--qx-card-bg,#fff);border-bottom:1px solid var(--qx-border,#ddd)}",
  ".qx-ed-find[hidden]{display:none}",
  ".qx-ed-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
  ".qx-ed-field{flex:1;min-width:8em;height:36px;padding:0 10px;border:1px solid var(--qx-border,#ddd);border-radius:var(--qx-radius-lg,12px);background:var(--qx-bg,#F5F5F5);color:var(--qx-text-color,#222);font:inherit;font-size:var(--qx-fs-sm,14px)}",
  ".qx-ed-field:focus-visible{outline:2px solid var(--qx-main-color,#0F766E);outline-offset:2px}",
  ".qx-ed-count{min-width:5.5em;font-size:var(--qx-fs-sm,14px);color:var(--qx-meta-color,#666);text-align:center}",
  ".qx-ed-box{position:relative;flex:1;min-height:0;background:var(--qx-card-bg,#fff)}",
  ".qx-ed-text{box-sizing:border-box;margin:0;padding:16px;border:0;font:inherit;font-size:var(--qx-fs-md,16px);line-height:1.7;white-space:pre-wrap;overflow-wrap:break-word;word-break:break-word;letter-spacing:normal;tab-size:4;overflow-x:hidden;overflow-y:scroll}",
  ".qx-ed-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.95em}",
  ".qx-ed-mirror,.qx-ed-input{position:absolute;inset:0;width:100%;height:100%}",
  ".qx-ed-mirror{color:transparent;pointer-events:none;scrollbar-color:transparent transparent}",
  ".qx-ed-input{resize:none;background:transparent;color:var(--qx-text-color,#222);outline:none;caret-color:var(--qx-main-color,#0F766E)}",
  ".qx-ed-input:focus,.qx-ed-input:focus-visible{outline:none;box-shadow:none}",
  ".qx-ed-hit{color:transparent;background:rgba(255,213,0,.55);border-radius:2px}",
  ".qx-ed-hit-cur{background:rgba(255,120,0,.7)}",
  ".qx-ed-status{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 12px;border-top:1px solid var(--qx-border,#ddd);background:var(--qx-card-bg,#fff);font-size:var(--qx-fs-xs,12px);color:var(--qx-meta-color,#666)}",
  ".qx-ed-status [hidden]{display:none}",
  ".qx-ed-dirty{color:var(--qx-main-color,#0F766E);font-weight:600}",
  ".qx-ed-b{font-weight:700}.qx-ed-i{font-style:italic}",
  ".qx-doc-dom-hit{color:inherit;background:rgba(255,213,0,.6);border-radius:2px}",
  ".qx-doc-dom-hit-cur{background:rgba(255,120,0,.75)}",
  ".qx-doc-library-panels{display:contents}",
  ".qx-doc-library-panels>.qx-doc-panel{z-index:4}",
  ".qx-doc-panel{box-sizing:border-box;position:absolute;inset-inline:0;bottom:0;width:100%;max-width:100%;max-height:65%;overflow:auto;overscroll-behavior:contain;padding:10px;background:var(--qx-card-bg,#fff);border-top:1px solid var(--qx-border,#ddd);box-shadow:0 -4px 14px rgba(0,0,0,.18)}",
  ".qx-doc-panel[hidden]{display:none}",
  ".qx-doc-panel-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}",
  ".qx-doc-panel-head strong{flex:1}",
  ".qx-doc-panel-form{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}",
  ".qx-doc-panel-form[hidden]{display:none}",
  ".qx-doc-panel-area{height:auto;padding:8px 10px;resize:vertical}",
  ".qx-doc-panel-title{margin:8px 0 6px;font-size:var(--qx-fs-sm,14px);font-weight:600;color:var(--qx-meta-color,#666)}",
  ".qx-doc-row{display:flex;align-items:center;gap:6px;margin-bottom:6px}",
  ".qx-doc-grow{flex:1;justify-content:flex-start;text-align:start}",
  ".qx-doc-toc>.qx-doc-btn{box-sizing:border-box;width:100%;height:auto;min-height:44px;padding:8px 12px;line-height:1.4;border:0;border-radius:9px;background:var(--qx-chip-bg,var(--qx-main-soft,#E6F2F0));color:var(--qx-text-color,#222);text-align:start}",
  ".qx-doc-toc>.qx-doc-btn:hover,.qx-doc-toc>.qx-doc-btn:focus-visible{background:var(--qx-main-soft,#E6F2F0)}",
  ".qx-doc-mark>.qx-doc-grow{height:auto;min-height:44px;padding:8px 12px;line-height:1.4;gap:12px}",
  ".qx-doc-mark>.qx-doc-btn:last-child{height:44px}",
  ".qx-doc-date{margin-inline-start:auto;flex:none;color:var(--qx-meta-color,#666);font-size:var(--qx-fs-xs,12px)}",
  ".qx-doc-note{padding:8px 10px;margin-bottom:8px;border:1px solid var(--qx-border,#ddd);border-radius:var(--qx-radius-lg,12px);background:var(--qx-bg,#F5F5F5)}",
  ".qx-doc-note-snippet{margin-bottom:4px;font-style:italic;color:var(--qx-meta-color,#666);font-size:var(--qx-fs-sm,14px)}",
  ".qx-doc-note-snippet[hidden]{display:none}",
  ".qx-doc-note-text{white-space:pre-wrap;word-break:break-word}",
  ".qx-doc-btn[aria-pressed=true]{background:var(--qx-main-color,#0F766E);border-color:var(--qx-main-color,#0F766E);color:var(--qx-on-main,#fff)}",
  ".qx-doc-btn[disabled]{opacity:.45;cursor:default}",
  ".qx-doc-btn[hidden]{display:none}",
  ".qx-doc-btn.qx-doc-ok{background:var(--qx-main-color,#0F766E);border-color:var(--qx-main-color,#0F766E);color:var(--qx-on-main,#fff)}",
  ".qx-doc-btn .ms{font-size:20px}",
  ".qx-doc-pageinput{width:3.2em;height:36px;padding:0 6px;border:1px solid var(--qx-border,#ddd);border-radius:var(--qx-radius-lg,12px);background:var(--qx-card-bg,#fff);color:var(--qx-text-color,#222);font:inherit;font-size:var(--qx-fs-sm,14px);text-align:center}",
  ".qx-doc-pagecount{font-size:var(--qx-fs-sm,14px);color:var(--qx-meta-color,#666);white-space:nowrap}",
  ".qx-doc-body{flex:1;display:flex;flex-direction:column;min-height:0;position:relative}",
  ".qx-doc-msg{margin:24px 16px;text-align:center;color:var(--qx-meta-color,#666)}",
  ".qx-doc-msg.qx-doc-err{color:var(--qx-danger,#B3261E)}",
  ".qx-doc-search{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;min-width:0;padding:6px 10px;background:var(--qx-card-bg,#fff);border-bottom:1px solid var(--qx-border,#ddd)}",
  ".qx-doc-search[hidden]{display:none}",
  ".qx-doc-search .qx-doc-btn{flex:none}",
  ".qx-doc-search .qx-doc-btn:disabled{opacity:.35;cursor:default}",
  ".qx-doc-searchinput{box-sizing:border-box;flex:1 1 0;min-width:0;width:100%;height:36px;padding:0 10px;border:1px solid var(--qx-border,#ddd);border-radius:var(--qx-radius-lg,12px);background:var(--qx-bg,#F5F5F5);color:var(--qx-text-color,#222);font:inherit;font-size:var(--qx-fs-sm,14px)}",
  ".qx-doc-searchinfo{flex:none;font-size:var(--qx-fs-sm,14px);color:var(--qx-meta-color,#666);text-align:center}",
  ".qx-doc-scroll{flex:1;min-height:0;overflow:auto;position:relative;background:color-mix(in srgb,var(--qx-text-color,#222) 9%,var(--qx-bg,#F5F5F5));-webkit-overflow-scrolling:touch;overscroll-behavior:contain}",
  ".qx-doc-pages{box-sizing:border-box;display:flex;width:100%;min-width:0;flex-direction:column;align-items:center;align-items:safe center;gap:12px;padding:12px " + PAGE_PAD + "px}",
  ".qx-doc-page{position:relative;flex:none;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.25);--scale-round-x:1px;--scale-round-y:1px}",
  ".qx-doc-page::before{content:attr(data-page);position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#9aa0a6;font-size:28px}",
  ".qx-doc-page+.qx-doc-page::after{content:'';position:absolute;left:0;right:0;bottom:100%;margin-bottom:4px;height:4px;border-radius:4px;background:var(--qx-main-color,#0F766E)}",
  ".qx-doc-h{scroll-snap-type:x mandatory}",
  ".qx-doc-h.qx-doc-zoomed{scroll-snap-type:x proximity}",
  ".qx-doc-h>.qx-doc-pages{flex-direction:row;align-items:flex-start;width:max-content;min-width:100%;gap:0;padding-inline:0}",
  ".qx-doc-h .qx-doc-page{scroll-snap-align:center;scroll-snap-stop:always}",
  ".qx-doc-h .qx-doc-page+.qx-doc-page::after{display:none}",
  ".qx-doc-hl{position:absolute;border-radius:2px;opacity:.4;mix-blend-mode:multiply;pointer-events:none;z-index:1}",
  ".qx-doc-hlbar{position:absolute;left:50%;bottom:8px;z-index:5;transform:translateX(-50%);display:flex;flex-wrap:nowrap;align-items:center;gap:6px;max-width:calc(100% - 12px);overflow-x:auto;padding:6px 10px;border:1px solid var(--qx-border,#ddd);border-radius:999px;background:var(--qx-card-bg,#fff);box-shadow:0 6px 20px rgba(0,0,0,.25)}",
  ".qx-doc-hlbar[hidden]{display:none}",
  ".qx-doc-swatch{box-sizing:border-box;flex:none;width:32px;height:32px;padding:0;border:2px solid var(--qx-border,#ddd);border-radius:50%;background:none;cursor:pointer}",
  ".qx-doc-hlbar>.qx-doc-btn{flex:none}",
  ".qx-doc-canvas{position:absolute;left:0;top:0;display:block}",
  ".qx-doc-page .textLayer{color-scheme:only light;position:absolute;inset:0;overflow:clip;opacity:1;line-height:1;text-align:initial;-webkit-text-size-adjust:none;text-size-adjust:none;forced-color-adjust:none;transform-origin:0 0;z-index:1;--min-font-size:1;--text-scale-factor:calc(var(--total-scale-factor) * var(--min-font-size));--min-font-size-inv:calc(1 / var(--min-font-size))}",
  ".qx-doc-page .textLayer :is(span,br){color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0% 0%;-webkit-user-select:text;user-select:text}",
  ".qx-doc-page .textLayer > :not(.markedContent),.qx-doc-page .textLayer .markedContent span:not(.markedContent){z-index:1;--font-height:0;font-size:calc(var(--text-scale-factor) * var(--font-height));--scale-x:1;--rotate:0deg;transform:rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv))}",
  ".qx-doc-page .textLayer .markedContent{display:contents}",
  ".qx-doc-page .textLayer span[role=img]{-webkit-user-select:none;user-select:none;cursor:default}",
  ".qx-doc-page .textLayer ::selection{background:rgba(0,90,255,.3)}",
  ".qx-doc-hit{color:transparent;background:rgba(255,213,0,.55);border-radius:2px}",
  ".qx-doc-hit-cur{background:rgba(255,120,0,.7)}",
  ".qx-doc-textwrap{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:16px;font-size:var(--qx-fs-md,16px)}",
  ".qx-doc-text{max-width:820px;margin:0 auto;white-space:pre-wrap;word-break:break-word;font:inherit;font-size:inherit;line-height:1.7}",
  ".qx-doc-pw{display:flex;flex-direction:column;align-items:center;gap:10px;margin:32px 16px}",
  ".qx-doc-pwinput{width:min(320px,100%);height:40px;padding:0 12px;border:1px solid var(--qx-border,#ddd);border-radius:var(--qx-radius-lg,12px);background:var(--qx-card-bg,#fff);color:var(--qx-text-color,#222);font:inherit}",
  ".qx-md{max-width:820px;margin:0 auto;font-size:inherit;line-height:1.7;word-break:break-word}",
  ".qx-md>:first-child{margin-top:0}",
  ".qx-md h1,.qx-md h2,.qx-md h3,.qx-md h4,.qx-md h5,.qx-md h6{margin:1.4em 0 .5em;line-height:1.35}",
  ".qx-md h1{font-size:1.7em}.qx-md h2{font-size:1.45em}.qx-md h3{font-size:1.25em}.qx-md h4{font-size:1.1em}.qx-md h5,.qx-md h6{font-size:1em}",
  ".qx-md h1,.qx-md h2{padding-bottom:.25em;border-bottom:1px solid var(--qx-border,#ddd)}",
  ".qx-md p,.qx-md ul,.qx-md ol,.qx-md blockquote,.qx-md pre,.qx-md .qx-md-table{margin:0 0 1em}",
  ".qx-md ul,.qx-md ol{padding-inline-start:1.6em}",
  ".qx-md li>ul,.qx-md li>ol{margin:.25em 0}",
  ".qx-md blockquote{padding:.2em 1em;border-inline-start:4px solid var(--qx-main-color,#0F766E);background:var(--qx-main-soft,#E6F2F0);border-radius:0 var(--qx-radius-lg,12px) var(--qx-radius-lg,12px) 0}",
  ".qx-md blockquote>:last-child{margin-bottom:0}",
  ".qx-md hr{border:0;border-top:1px solid var(--qx-border,#ddd);margin:1.5em 0}",
  ".qx-md code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.92em}",
  ".qx-md .qx-md-code{padding:.1em .4em;border-radius:6px;background:var(--qx-code-bg,color-mix(in srgb,var(--qx-text-color,#222) 9%,var(--qx-bg,#F5F5F5)));color:var(--qx-text-color,#222)}",
  ".qx-md pre{box-sizing:border-box;position:relative;max-width:100%;padding:12px 14px;overflow:auto;border-radius:var(--qx-radius-lg,12px);background:var(--qx-code-bg,color-mix(in srgb,var(--qx-text-color,#222) 9%,var(--qx-bg,#F5F5F5)));color:var(--qx-text-color,#222);white-space:pre;direction:ltr;text-align:left}",
  ".qx-md pre[data-lang]::before{content:attr(data-lang);display:block;margin-bottom:6px;font-size:.78em;color:var(--qx-meta-color,#666)}",
  ".qx-md pre code{padding:0;background:none}",
  ".qx-md a{color:var(--qx-main-color,#0F766E);text-decoration:underline}",
  ".qx-md .qx-md-table{overflow-x:auto}",
  ".qx-md table{border-collapse:collapse;min-width:50%}",
  ".qx-md th,.qx-md td{padding:6px 12px;border:1px solid var(--qx-border,#ddd)}",
  ".qx-md th{background:color-mix(in srgb,var(--qx-text-color,#222) 9%,var(--qx-bg,#F5F5F5))}",
  ".qx-md .qx-md-img{color:var(--qx-meta-color,#666);font-style:italic}",
  ".qx-md .qx-md-task{margin-inline-end:.4em}",
  ".qx-doc-head{flex:1;min-width:0}",
  ".qx-doc-head .qx-doc-title{display:block}",
  ".qx-doc-info{display:block;font-size:var(--qx-fs-sm,13px);color:var(--qx-meta-color,#666)}",
  ".qx-doc-info:empty{display:none}",
  ".qx-doc-menu{position:absolute;top:56px;inset-inline-end:8px;z-index:5;display:flex;flex-direction:column;gap:2px;min-width:220px;max-width:calc(100% - 16px);max-height:70%;overflow:auto;padding:10px;background:var(--qx-card-bg,#fff);border:1px solid var(--qx-border,#ddd);border-radius:14px;box-shadow:0 10px 34px rgba(0,0,0,.25);transform-origin:top right;animation:qxDocMenuDrop .14s ease-out}",
  "@keyframes qxDocMenuDrop{from{opacity:0;transform:translateY(-8px) scale(.96)}}",
  "@media(prefers-reduced-motion:reduce){.qx-doc-menu{animation:none}}",
  ".qx-doc-menu[hidden]{display:none}",
  ".qx-doc-menu-row{display:flex;align-items:center;justify-content:center;gap:6px}",
  ".qx-doc-menu-row>.qx-doc-btn:only-child{flex:1}",
  ".qx-doc-savename{display:block;box-sizing:border-box;flex:none;width:100%;margin-bottom:8px}",
  ".qx-doc>.qx-doc-panel.qx-doc-savesheet{inset-inline:0;margin-inline:auto;max-width:420px;border:1px solid var(--qx-border,#ddd);border-radius:24px 24px 0 0}",
  ".qx-doc-savesheet::before{content:'';display:block;flex:none;width:36px;height:4px;margin:0 auto;border-radius:999px;background:var(--qx-border,#ddd)}",
  ".qx-doc-savesheet .qx-doc-panel-head .qx-doc-btn{width:32px;height:32px;min-width:32px;min-height:32px;padding:0;border-radius:50%}",
  ".qx-doc-saveacts .qx-doc-btn{min-height:48px;border-radius:12px}",
  ".qx-doc-saveacts{display:flex;gap:8px}",
  ".qx-doc-saveacts .qx-doc-btn{flex:1 1 0}",
  ".qx-doc-menu-name{flex:1;display:flex;align-items:center;gap:14px;padding-inline-start:10px;font-size:var(--qx-fs-sm,14px)}",
  ".qx-doc-menu .qx-doc-btn[data-label]::after{content:attr(data-label)}",
  ".qx-doc-bar .qx-doc-btn{min-width:44px;height:44px;border-color:transparent;background:transparent}",
  ".qx-doc-menu .qx-doc-btn{height:44px;border-color:transparent;background:transparent}",
  ".qx-doc-menu-row>.qx-doc-btn:only-child{justify-content:flex-start;gap:14px}",
  ".qx-doc-bar .qx-doc-btn:hover,.qx-doc-menu .qx-doc-btn:hover{background:var(--qx-main-soft,#E6F2F0)}",
  ".qx-doc-bar .qx-doc-save,.qx-doc-bar .qx-doc-save:hover{padding:0 16px;background:var(--qx-main-color,#0F766E);color:#fff}",
  ".qx-doc-foot{display:flex;justify-content:space-around;gap:6px;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px));background:var(--qx-card-bg,#fff);border-top:1px solid var(--qx-border,#ddd)}",
  ".qx-doc-foot[hidden]{display:none}",
  ".qx-doc-foot .qx-doc-btn{flex:1;flex-direction:column;gap:2px;height:auto;min-height:48px;border-color:transparent;background:transparent;font-size:12px}",
  ".qx-doc-foot .qx-doc-btn::after{content:attr(data-label)}",
  ".qx-doc-immersive>.qx-doc-bar,.qx-doc-immersive>.qx-doc-subbar,.qx-doc-immersive>.qx-doc-foot{display:none}",
  ".qx-doc>.qx-doc-panel{z-index:4}"
].join("\n");

function ensureStyles(){
  if (document.getElementById("qx-doc-style")) return;
  var style = document.createElement("style");
  style.id = "qx-doc-style";
  style.textContent = DOQX_CSS;
  document.head.appendChild(style);
}
/* [DOQX-STYLES] end */

/* [DOQX-HELPERS] start */
function el(tag, cls, text){
  var node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

function icon(name){
  var span = el("span", "ms", name);
  span.setAttribute("aria-hidden", "true");
  span.setAttribute("data-nosnippet", "");
  return span;
}

// opts: { icon, text, cls }. The label is used for aria-label and tooltip.
function button(label, onClick, opts){
  opts = opts || {};
  var btn = el("button", "qx-doc-btn" + (opts.cls ? " " + opts.cls : ""));
  btn.type = "button";
  btn.setAttribute("aria-label", label);
  btn.title = label;
  if (opts.icon) btn.appendChild(icon(opts.icon));
  if (opts.text) btn.appendChild(el("span", "", opts.text));
  btn.addEventListener("click", onClick);
  return btn;
}

// Shows a check mark on the button for a moment instead of a toast.
function flashButton(btn){
  if (btn._qxFlash) return;
  var saved = Array.prototype.slice.call(btn.childNodes);
  btn.classList.add("qx-doc-ok");
  btn.textContent = "";
  btn.appendChild(icon("check"));
  btn._qxFlash = setTimeout(function(){
    btn.textContent = "";
    saved.forEach(function(node){ btn.appendChild(node); });
    btn.classList.remove("qx-doc-ok");
    btn._qxFlash = 0;
  }, 900);
}

function copyText(text){
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
  return new Promise(function(resolve, reject){
    var area = el("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch(e){}
    area.remove();
    if (ok) resolve(); else reject(new Error("copy failed"));
  });
}

function clamp(value, min, max){ return Math.min(max, Math.max(min, value)); }

// Lower-casing char by char keeps offsets aligned with the original text.
// Bengali letters that can be typed as one code point or two must match either way.
var SAME_LETTERS = [["\u09a1\u09bc", "\u09dc"], ["\u09a2\u09bc", "\u09dd"], ["\u09af\u09bc", "\u09df"], ["\u09c7\u09be", "\u09cb"], ["\u09c7\u09d7", "\u09cc"]];
function findPattern(query){
  var src = query;
  SAME_LETTERS.forEach(function(p){ src = src.split(p[1]).join(p[0]); });
  src = src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  SAME_LETTERS.forEach(function(p){ src = src.split(p[0]).join("(?:" + p[0] + "|" + p[1] + ")"); });
  return new RegExp(src, "gi");
}

function fold(text){
  var out = "";
  for (var k = 0; k < text.length; k++) {
    var lowered = text[k].toLowerCase();
    out += lowered.length === 1 ? lowered : text[k];
  }
  return out;
}

// BOM-aware decoding. Plain UTF-8 is the default.
function decodeText(buffer){
  var bytes = new Uint8Array(buffer);
  var label = "utf-8";
  if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) label = "utf-16le";
  else if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) label = "utf-16be";
  return new TextDecoder(label).decode(bytes);
}
/* [DOQX-HELPERS] end */

/* [DOQX-SHELL] start */
var currentShell = null;

/* One full-screen dialog for every viewer. It uses the app's .modal-overlay class,
   so qxNav (Back button, Android back, swipe) closes it like any other popup. */
function createShell(title){
  ensureStyles();
  if (currentShell) currentShell.close();

  var overlay = el("div", "qx-doc-overlay");
  var dialog = el("div", "qx-doc");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-label", title);
  dialog.tabIndex = -1;

  var bar = el("div", "qx-doc-bar");
  var tools = el("div", "qx-doc-tools");
  var sub = el("div", "qx-doc-subbar");
  sub.hidden = true;
  var body = el("div", "qx-doc-body");

  var closers = [];
  var closed = false;
  var dirty = false;
  var confirmBar = null;
  var titleEl = el("h3", "qx-doc-title", title);
  var shell = {
    overlay: overlay,
    dialog: dialog,
    tools: tools,
    sub: sub,
    body: body,
    handle: null,
    escape: null,
    focusEditor: null,
    onClose: function(fn){ closers.push(fn); },
    close: function(){ overlay.remove(); finish(); },
    isDirty: function(){ return dirty; },
    setDirty: function(value){
      dirty = !!value;
      if (dirty) titleEl.setAttribute("data-dirty", "true"); else titleEl.removeAttribute("data-dirty");
    },
    // Close button and Esc go through here so unsaved edits are not lost by accident.
    requestClose: function(){
      if (shell.savePanel) { shell.savePanel(); return; }
      if (confirmBar) { dismissConfirm(); return; }
      if (!dirty) { shell.close(); return; }
      confirmBar = el("div", "qx-doc-confirm");
      confirmBar.setAttribute("role", "alertdialog");
      confirmBar.setAttribute("aria-label", "সংরক্ষণ না করা পরিবর্তন");
      confirmBar.appendChild(el("span", "", "সংরক্ষণ করা হয়নি এমন পরিবর্তন আছে। বন্ধ করলে সেগুলো হারিয়ে যাবে।"));
      var keep = button("সম্পাদনায় ফিরুন", dismissConfirm, { text: "সম্পাদনায় ফিরুন" });
      confirmBar.appendChild(keep);
      confirmBar.appendChild(button("পরিবর্তন বাদ দিয়ে বন্ধ করুন", function(){ shell.close(); }, { text: "বাদ দিয়ে বন্ধ করুন" }));
      dialog.insertBefore(confirmBar, sub);
      keep.focus();
    }
  };

  function dismissConfirm(){
    if (confirmBar) { confirmBar.remove(); confirmBar = null; }
    if (shell.focusEditor) shell.focusEditor(); else dialog.focus();
  }

  function onBeforeUnload(e){
    if (!dirty) return;
    e.preventDefault();
    e.returnValue = "";
  }
  window.addEventListener("beforeunload", onBeforeUnload);

  function finish(){
    if (closed) return;
    closed = true;
    watcher.disconnect();
    window.removeEventListener("beforeunload", onBeforeUnload);
    if (document.fullscreenElement && document.exitFullscreen) {
      try { document.exitFullscreen(); } catch(e){}
    }
    closers.forEach(function(fn){ try { fn(); } catch(e){ console.warn("doqx close handler failed:", e); } });
    if (currentShell === shell) currentShell = null;
  }

  // Back button or outside removal also lands here.
  var watcher = new MutationObserver(function(){ if (!overlay.isConnected) finish(); });
  watcher.observe(document.body, { childList: true });

  bar.appendChild(button("বন্ধ করুন", function(){ shell.requestClose(); }, { icon: "close" }));
  var head = el("div", "qx-doc-head");
  shell.info = el("small", "qx-doc-info");
  head.appendChild(titleEl);
  head.appendChild(shell.info);
  bar.appendChild(head);
  bar.appendChild(tools);
  dialog.appendChild(bar);
  dialog.appendChild(sub);
  dialog.appendChild(body);
  overlay.appendChild(dialog);

  if (document.fullscreenEnabled && dialog.requestFullscreen) {
    var fsBtn = button("পূর্ণ পর্দা", function(){
      if (document.fullscreenElement) document.exitFullscreen();
      else dialog.requestFullscreen().catch(function(){});
    }, { text: "পূর্ণ পর্দা" });
    shell.fullscreenButton = fsBtn;
  }

  dialog.addEventListener("keydown", function(e){
    if (e.key === "Escape") {
      if (document.fullscreenElement) return;
      if (shell.closeMenu && shell.closeMenu()) { e.preventDefault(); return; }
      if (shell.escape && shell.escape()) { e.preventDefault(); return; }
      e.preventDefault();
      shell.requestClose();
      return;
    }
    if (e.key === "Tab") {
      var items = dialog.querySelectorAll("button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex='0']");
      var list = Array.prototype.filter.call(items, function(node){ return node.offsetParent !== null; });
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // Back closes the menu or panel first, then asks before dropping edits.
  overlay.qxRequestClose = function(){
    if (shell.closeMenu && shell.closeMenu()) return;
    if (shell.escape && shell.escape()) return;
    shell.requestClose();
  };

  document.body.appendChild(overlay);
  dialog.focus();
  currentShell = shell;
  return shell;
}

/* Reading layout: search and a menu on top, library actions at the bottom; a tap on the page hides both. */
function readerLayout(shell, getFile){
  var menu = el("div", "qx-doc-menu");
  var foot = el("div", "qx-doc-foot");
  menu.hidden = true;
  foot.hidden = true;
  var moreBtn = button("আরও", function(){ show(menu.hidden); }, { icon: "more_vert" });
  function show(on){
    menu.hidden = !on;
    moreBtn.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) menu.style.top = (moreBtn.getBoundingClientRect().bottom - shell.dialog.getBoundingClientRect().top + 4) + "px";
  }
  function closeOnScroll(e){ if (!menu.hidden && !menu.contains(e.target)) show(false); }
  shell.dialog.addEventListener("wheel", closeOnScroll, { passive: true });
  shell.dialog.addEventListener("touchmove", closeOnScroll, { passive: true });
  show(false);
  shell.dialog.appendChild(menu);
  shell.dialog.appendChild(foot);
  menu.addEventListener("click", function(e){
    // Zoom, font size and page steps stay open for repeated taps.
    var btn = e.target.closest("button");
    if (btn && btn.hasAttribute("data-label")) show(false);
  });
  shell.body.addEventListener("click", function(e){
    if (!menu.hidden || !tocPanel.hidden) { show(false); tocPanel.hidden = true; return; }
    if (e.target.closest("button,a,input,textarea,mark,.qx-doc-panel,.qx-doc-search,.qx-ed,.qx-ed-find")) return;
    if (String(window.getSelection())) return;
    shell.dialog.classList.toggle("qx-doc-immersive");
  });
  var tocPanel = el("div", "qx-doc-panel");
  tocPanel.hidden = true;
  shell.dialog.appendChild(tocPanel);
  var tocItems = [], footArgs = [null, false];
  var tocBtn = button("সূচি", function(){ show(false); tocPanel.hidden = !tocPanel.hidden; }, { icon: "format_list_bulleted" });
  tocBtn.setAttribute("data-label", "সূচি");

  var shareBtn = menuItem(button("শেয়ার", function(){ shareFile(getFile()); }, { icon: "share" }), "শেয়ার");
  var libBtn = menuItem(button("লাইব্রেরি খুলুন", function(){
    if (shell.isDirty()) { shell.requestClose(); return; }
    // Tells the "Open with" watcher in pwa.js not to leave the app.
    window.qxStayInApp = true;
    shell.close();
    setTimeout(function(){
      if (typeof window.setMode === "function") window.setMode("library");
      window.qxStayInApp = false;
    }, 300);
  }, { icon: "library_books" }), "লাইব্রেরি খুলুন");

  shell.closeMenu = function(){
    if (menu.hidden && tocPanel.hidden) return false;
    show(false); tocPanel.hidden = true; return true;
  };
  return {
    moreBtn: moreBtn,
    menu: function(rows){
      menu.textContent = "";
      rows.concat([[shareBtn], [libBtn]]).forEach(function(nodes){
        var row = el("div", "qx-doc-menu-row");
        nodes.forEach(function(node){ if (node) row.appendChild(node); });
        if (row.firstChild) menu.appendChild(row);
      });
      show(false);
    },
    toc: function(items){
      tocItems = items;
      tocPanel.textContent = "";
      var parents = [];
      items.forEach(function(item){
        while (parents.length && parents[parents.length - 1] >= item.level) parents.pop();
        var depth = parents.length;
        parents.push(item.level);
        var row = button(item.label, function(){ tocPanel.hidden = true; item.go(); }, { text: item.label, cls: "qx-doc-grow" });
        var line = el("div", "qx-doc-row qx-doc-toc");
        line.style.paddingInlineStart = depth * 16 + "px";
        line.appendChild(row);
        tocPanel.appendChild(line);
      });
      this.foot(footArgs[0], footArgs[1]);
    },
    foot: function(lib, withToc){
      footArgs = [lib, withToc];
      tocPanel.hidden = true;
      foot.textContent = "";
      if (withToc && tocItems.length) foot.appendChild(tocBtn);
      if (lib) [[lib.bookmarkBtn, "বুকমার্ক"], [lib.panelBtn, "নোট"], [lib.keepBtn, "রাখুন"]].forEach(function(item){
        var btn = item[0];
        if (!btn) return;
        if (btn === lib.keepBtn) { btn.textContent = ""; btn.appendChild(icon("add")); }
        btn.setAttribute("data-label", item[1]);
        foot.appendChild(btn);
      });
      foot.hidden = !foot.firstChild;
    }
  };
}
function bnNum(n){ return String(n).replace(/\d/g, function(d){ return "০১২৩৪৫৬৭৮৯"[d]; }); }
// Shares the file itself: the Capacitor Share plugin in the APK, the Web Share API elsewhere.
function shareFile(file){
  function fail(){ if (typeof window.showToast === "function") window.showToast("এই ডিভাইসে ফাইল শেয়ার করা গেল না"); }
  var cap = window.Capacitor, P = cap && cap.Plugins;
  if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
    if (!P || !P.Filesystem || !P.Share || !window.qxBlobToBase64) return fail();
    window.qxBlobToBase64(file).then(function(data){
      return P.Filesystem.writeFile({ path: file.name.replace(/[\\/]/g, "_"), data: data, directory: "CACHE" });
    }).then(function(saved){
      return P.Share.share({ files: [saved.uri] });
    }).catch(function(e){ if (!/cancel/i.test(e && e.message)) fail(); });
    return;
  }
  if (!navigator.canShare || !navigator.canShare({ files: [file] })) return fail();
  navigator.share({ files: [file] }).catch(function(e){ if (e.name !== "AbortError") fail(); });
}
// Resolves to a success message, or "" when cancelled or failed.
// App-styled save sheet. Resolves with the file name, or "" when cancelled.
// Compact save sheet. Resolves with { as: false } (save), { as: true, name } (save as) or null.
function askSave(shell, name){
  return new Promise(function(resolve){
    var panel = el("div", "qx-doc-panel qx-doc-savesheet");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "ফাইল সেভ");
    var input = el("input", "qx-ed-field qx-doc-savename");
    input.type = "text";
    input.value = name;
    input.setAttribute("aria-label", "নতুন নামে সেভের জন্য ফাইলের নাম");
    function done(result){ shell.savePanel = null; panel.remove(); resolve(result); }
    function saveAs(){
      var picked = input.value.trim().replace(/[\\\/:*?"<>|]/g, "-");
      if (!picked) { input.focus(); return; }
      var ext = (/\.[^.]+$/.exec(name) || [""])[0];
      if (ext && picked.slice(-ext.length).toLowerCase() !== ext.toLowerCase()) picked += ext;
      done({ as: true, name: picked });
    }
    input.addEventListener("keydown", function(e){ if (e.key === "Enter") saveAs(); });
    var head = el("div", "qx-doc-panel-head");
    head.appendChild(el("strong", "", "ফাইল সেভ"));
    head.appendChild(button("বাতিল", function(){ done(null); }, { icon: "close" }));
    var actions = el("div", "qx-doc-saveacts");
    actions.appendChild(button("নতুন নামে সেভ", saveAs, { text: "নতুন নামে সেভ" }));
    actions.appendChild(button("সেভ করুন", function(){ done({ as: false }); }, { icon: "save", text: "সেভ", cls: "qx-doc-ok" }));
    panel.appendChild(head);
    panel.appendChild(input);
    panel.appendChild(actions);
    shell.savePanel = function(){ done(null); };
    shell.dialog.appendChild(panel);
    actions.lastChild.focus();
  });
}

function saveTextFile(shell, file, value, choice, library){
  var type = file.type || "text/plain";
  var name = choice.as ? choice.name : file.name;
  var cap = window.Capacitor;
  var native = !!(cap && cap.isNativePlatform && cap.isNativePlatform());
  var kept = !!(library && library.replace && (!library.saved || library.saved()));
  function write(handle){
    return handle.createWritable().then(function(out){
      return out.write(value).then(function(){ return out.close(); });
    });
  }
  function fail(e){
    if (!(e && e.name === "AbortError") && typeof window.showToast === "function") window.showToast("সেভ করা গেল না");
    return "";
  }
  function updateLibrary(){ return kept ? library.replace(new Blob([value], { type: type })) : Promise.resolve(); }
  function copy(){
    if (native) {
      if (!window.qxSaveToDownloads) return Promise.resolve(fail());
      return window.qxSaveToDownloads(name, type, value, false).then(function(ok){ return ok ? "Downloads-এ কপি সেভ হয়েছে" : fail(); });
    }
    var url = URL.createObjectURL(new Blob([value], { type: type }));
    var link = el("a");
    link.href = url; link.download = name; link.click();
    setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    return Promise.resolve("কপি ডাউনলোড হচ্ছে");
  }
  if (choice.as) {
    if (!native && window.showSaveFilePicker) {
      return window.showSaveFilePicker({ suggestedName: name }).then(function(handle){
        return write(handle).then(function(){ return "নতুন কপি সেভ হয়েছে"; });
      }).catch(fail);
    }
    return copy();
  }
  var handle = shell.handle;
  if (handle && handle.createWritable) {
    var ask = handle.requestPermission ? handle.requestPermission({ mode: "readwrite" }) : Promise.resolve("granted");
    return ask.then(function(state){
      if (state !== "granted") return fail();
      return write(handle).then(updateLibrary).then(function(){ return "সেভ হয়েছে"; });
    }).catch(fail);
  }
  // No file on disk to write to: replace the Library copy.
  if (kept) return updateLibrary().then(function(){ return "লাইব্রেরিতে সেভ হয়েছে"; }).catch(fail);
  return copy();
}

function menuItem(btn, label){ btn.setAttribute("data-label", label); return btn; }

// Call after the tool buttons are added so the fullscreen button stays last.
function addFullscreenButton(shell){
  if (shell.fullscreenButton) shell.tools.appendChild(shell.fullscreenButton);
}

function showMessage(shell, text, isError){
  shell.body.textContent = "";
  var p = el("p", "qx-doc-msg" + (isError ? " qx-doc-err" : ""), text);
  if (isError) p.setAttribute("role", "alert");
  shell.body.appendChild(p);
}
/* [DOQX-SHELL] end */

/* [DOQX-MARKDOWN] start */
/* Safe Markdown renderer. Output is built from DOM nodes and textContent only:
   raw HTML in the source is shown as plain text, images are never loaded,
   and only http, https and mailto links are made clickable. */
var LIST_RE = /^( {0,3})([-*+]|\d{1,9}[.)])([ \t]+)(.*)$/;
var HR_RE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
var ATX_RE = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/;
var FENCE_RE = /^( {0,3})(`{3,}|~{3,})[ \t]*([^`\s]*)[^`]*$/;
var QUOTE_RE = /^ {0,3}>/;
var TABLE_DELIM_RE = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/;
var PUNCT_RE = /[!-\/:-@\[-`{-~]/;
var ALNUM_RE = /[A-Za-z0-9\u00C0-\uFFFF]/;

function safeUrl(raw){
  var url = String(raw || "").trim();
  if (!/^(https?:\/\/|mailto:)/i.test(url)) return "";
  if (/[\u0000-\u001f\u007f\s]/.test(url)) return "";
  try {
    var parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:" && parsed.protocol !== "mailto:") return "";
    return parsed.href;
  } catch(e){ return ""; }
}

function makeLink(href, parent){
  var a = el("a");
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  parent.appendChild(a);
  return a;
}

function findBacktickClose(text, from, run){
  var k = from;
  while (k < text.length) {
    var at = text.indexOf("`", k);
    if (at < 0) return -1;
    var end = at;
    while (text[end] === "`") end++;
    if (end - at === run) return at;
    k = end;
  }
  return -1;
}

function matchBracket(text, open){
  var depth = 0;
  for (var k = open; k < text.length; k++) {
    var ch = text[k];
    if (ch === "\\") { k++; continue; }
    if (ch === "`") {
      var run = 1;
      while (text[k + run] === "`") run++;
      var close = findBacktickClose(text, k + run, run);
      if (close >= 0) { k = close + run - 1; continue; }
      k += run - 1;
      continue;
    }
    if (ch === "[") depth++;
    else if (ch === "]") { depth--; if (depth === 0) return k; }
  }
  return -1;
}

function matchDestination(text, open){
  var k = open + 1;
  while (text[k] === " " || text[k] === "\n") k++;
  var url = "";
  if (text[k] === "<") {
    var gt = text.indexOf(">", k);
    if (gt < 0) return null;
    url = text.slice(k + 1, gt);
    k = gt + 1;
  } else {
    var depth = 0, start = k;
    while (k < text.length) {
      var ch = text[k];
      if (ch === "\\") { k += 2; continue; }
      if (ch === "(") depth++;
      else if (ch === ")") { if (depth === 0) break; depth--; }
      else if (/\s/.test(ch)) break;
      k++;
    }
    url = text.slice(start, k);
  }
  while (text[k] === " " || text[k] === "\n") k++;
  if (text[k] === '"' || text[k] === "'") {
    var quote = text[k];
    var endQuote = text.indexOf(quote, k + 1);
    if (endQuote < 0) return null;
    k = endQuote + 1;
    while (text[k] === " " || text[k] === "\n") k++;
  }
  if (text[k] !== ")") return null;
  return { url: url.replace(/\\([!-\/:-@\[-`{-~])/g, "$1"), end: k + 1 };
}

function plainText(text){
  return text.replace(/\\([!-\/:-@\[-`{-~])/g, "$1").replace(/[*_~`]/g, "");
}

function tryEmphasis(text, i, parent, inLink){
  var delim = "";
  if (text.substr(i, 3) === "***") delim = "***";
  else if (text.substr(i, 2) === "**") delim = "**";
  else if (text.substr(i, 2) === "__") delim = "__";
  else if (text.substr(i, 2) === "~~") delim = "~~";
  else if (text[i] === "*" || text[i] === "_") delim = text[i];
  else return 0;

  var underscore = delim[0] === "_";
  var after = text[i + delim.length];
  if (!after || /\s/.test(after)) return 0;
  if (underscore && i > 0 && ALNUM_RE.test(text[i - 1])) return 0;

  var j = i + delim.length;
  while (j < text.length) {
    var at = text.indexOf(delim, j);
    if (at < 0) return 0;
    var before = text[at - 1];
    var next = text[at + delim.length];
    var escaped = before === "\\";
    var spaced = /\s/.test(before);
    var singleRun = delim.length === 1 && (next === delim || before === delim);
    var intraword = underscore && next && ALNUM_RE.test(next);
    if (at > i + delim.length && !escaped && !spaced && !singleRun && !intraword) {
      var inner = text.slice(i + delim.length, at);
      var node;
      if (delim === "***") {
        node = el("strong");
        var em = el("em");
        node.appendChild(em);
        inline(inner, em, inLink);
      } else {
        node = el(delim === "~~" ? "del" : (delim.length === 2 ? "strong" : "em"));
        inline(inner, node, inLink);
      }
      parent.appendChild(node);
      return at + delim.length - i;
    }
    j = at + 1;
  }
  return 0;
}

function inline(text, parent, inLink){
  var i = 0, buf = "";
  function flush(){
    if (buf) { parent.appendChild(document.createTextNode(buf)); buf = ""; }
  }
  while (i < text.length) {
    var c = text[i];

    if (c === "\\") {
      var nx = text[i + 1];
      if (nx === "\n") { flush(); parent.appendChild(el("br")); i += 2; continue; }
      if (nx && PUNCT_RE.test(nx)) { buf += nx; i += 2; continue; }
      buf += c; i++; continue;
    }

    if (c === "\n") {
      if (/ {2,}$/.test(buf)) { buf = buf.replace(/ +$/, ""); flush(); parent.appendChild(el("br")); }
      else buf = buf.replace(/ +$/, "") + " ";
      i++;
      continue;
    }

    if (c === "`") {
      var run = 1;
      while (text[i + run] === "`") run++;
      var close = findBacktickClose(text, i + run, run);
      if (close >= 0) {
        flush();
        var code = text.slice(i + run, close).replace(/\n/g, " ");
        if (code.length > 2 && code[0] === " " && code[code.length - 1] === " " && code.trim()) code = code.slice(1, -1);
        parent.appendChild(el("code", "qx-md-code", code));
        i = close + run;
      } else { buf += text.slice(i, i + run); i += run; }
      continue;
    }

    if (c === "!" && text[i + 1] === "[") {
      var bEnd = matchBracket(text, i + 1);
      var dest = bEnd > 0 && text[bEnd + 1] === "(" ? matchDestination(text, bEnd + 1) : null;
      if (dest) {
        flush();
        var alt = plainText(text.slice(i + 2, bEnd)).trim();
        parent.appendChild(el("span", "qx-md-img", alt ? "[ছবি: " + alt + "]" : "[ছবি]"));
        i = dest.end;
        continue;
      }
      buf += c; i++; continue;
    }

    if (c === "[") {
      var end = matchBracket(text, i);
      var target = end > 0 && text[end + 1] === "(" ? matchDestination(text, end + 1) : null;
      if (target) {
        flush();
        var href = inLink ? "" : safeUrl(target.url);
        var label = text.slice(i + 1, end);
        if (href) inline(label, makeLink(href, parent), true);
        else inline(label, parent, inLink);
        i = target.end;
        continue;
      }
      buf += c; i++; continue;
    }

    if (c === "<") {
      var auto = /^<((?:https?:\/\/|mailto:)[^\s<>]+)>/i.exec(text.slice(i, i + 2048));
      var autoHref = auto && !inLink ? safeUrl(auto[1]) : "";
      if (autoHref) {
        flush();
        makeLink(autoHref, parent).textContent = auto[1];
        i += auto[0].length;
        continue;
      }
      buf += c; i++; continue;
    }

    if ((c === "h" || c === "H") && !inLink && (i === 0 || !ALNUM_RE.test(text[i - 1]))) {
      var bare = /^https?:\/\/[^\s<]+/i.exec(text.slice(i, i + 2048));
      if (bare) {
        var shown = bare[0].replace(/[.,;:!?'")\]]+$/, "");
        var bareHref = safeUrl(shown);
        if (bareHref) {
          flush();
          makeLink(bareHref, parent).textContent = shown;
          i += shown.length;
          continue;
        }
      }
    }

    if (c === "*" || c === "_" || c === "~") {
      flush();
      var used = tryEmphasis(text, i, parent, inLink);
      if (used) { i += used; continue; }
    }

    buf += c;
    i++;
  }
  flush();
}

function indentOf(line){ return /^ */.exec(line)[0].length; }
function isBlank(line){ return /^\s*$/.test(line); }

function splitRow(line){
  var s = line.trim();
  if (s[0] === "|") s = s.slice(1);
  if (s.length && s[s.length - 1] === "|" && s[s.length - 2] !== "\\") s = s.slice(0, -1);
  var cells = [], cur = "";
  for (var k = 0; k < s.length; k++) {
    var ch = s[k];
    if (ch === "\\" && s[k + 1] === "|") { cur += "|"; k++; }
    else if (ch === "|") { cells.push(cur.trim()); cur = ""; }
    else cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

function isTableStart(line, next){
  if (next == null || line.indexOf("|") < 0 || !TABLE_DELIM_RE.test(next) || next.indexOf("-") < 0) return false;
  return splitRow(line).length === splitRow(next).length;
}

function isBlockStart(line, next){
  return FENCE_RE.test(line) || ATX_RE.test(line) || HR_RE.test(line) || QUOTE_RE.test(line) || LIST_RE.test(line) || isTableStart(line, next);
}

function parseTable(lines, i, parent){
  var head = splitRow(lines[i]);
  var aligns = splitRow(lines[i + 1]).map(function(cell){
    var left = cell[0] === ":", right = cell[cell.length - 1] === ":";
    return left && right ? "center" : (right ? "right" : (left ? "left" : ""));
  });
  var wrap = el("div", "qx-md-table");
  var table = el("table");
  var thead = el("thead"), headRow = el("tr");
  head.forEach(function(cell, idx){
    var th = el("th");
    th.setAttribute("dir", "auto");
    if (aligns[idx]) th.style.textAlign = aligns[idx];
    inline(cell, th, false);
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);
  var tbody = el("tbody");
  i += 2;
  while (i < lines.length && !isBlank(lines[i]) && !(isBlockStart(lines[i], lines[i + 1]) && lines[i].indexOf("|") < 0)) {
    var cells = splitRow(lines[i]);
    var tr = el("tr");
    for (var c = 0; c < head.length; c++) {
      var td = el("td");
      td.setAttribute("dir", "auto");
      if (aligns[c]) td.style.textAlign = aligns[c];
      inline(cells[c] || "", td, false);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
    i++;
  }
  table.appendChild(tbody);
  wrap.appendChild(table);
  parent.appendChild(wrap);
  return i;
}

function parseList(lines, start, parent){
  var first = LIST_RE.exec(lines[start]);
  var ordered = /^\d/.test(first[2]);
  var markerKind = ordered ? first[2].slice(-1) : first[2];
  var list = el(ordered ? "ol" : "ul");
  if (ordered) {
    var startNum = parseInt(first[2], 10);
    if (startNum !== 1) list.start = startNum;
  }
  var items = [];
  var loose = false;
  var i = start;

  while (i < lines.length) {
    var m = LIST_RE.exec(lines[i]);
    if (!m) break;
    var kind = /^\d/.test(m[2]) ? m[2].slice(-1) : m[2];
    if (/^\d/.test(m[2]) !== ordered || kind !== markerKind) break;

    var contentIndent = m[1].length + m[2].length + Math.min(m[3].length, 4);
    var itemLines = [m[4]];
    i++;

    while (i < lines.length) {
      var ln = lines[i];
      if (isBlank(ln)) {
        var j = i + 1;
        while (j < lines.length && isBlank(lines[j])) j++;
        if (j >= lines.length) { i = j; break; }
        if (indentOf(lines[j]) >= contentIndent) { itemLines.push(""); loose = true; i = j; continue; }
        var sibling = LIST_RE.exec(lines[j]);
        if (sibling && /^\d/.test(sibling[2]) === ordered) { loose = true; i = j; }
        break;
      }
      if (indentOf(ln) >= contentIndent) { itemLines.push(ln.slice(contentIndent)); i++; continue; }
      var prevLine = itemLines[itemLines.length - 1];
      if (!isBlank(prevLine) && !isBlockStart(ln, lines[i + 1])) { itemLines.push(ln.replace(/^\s+/, "")); i++; continue; }
      break;
    }
    items.push(itemLines);
  }

  items.forEach(function(itemLines){
    var li = el("li");
    li.setAttribute("dir", "auto");
    var task = /^\[([ xX])\][ \t]+/.exec(itemLines[0]);
    if (task) {
      itemLines[0] = itemLines[0].slice(task[0].length);
      li.appendChild(el("span", "qx-md-task", task[1] === " " ? "\u2610" : "\u2611"));
    }
    parseBlocks(itemLines, li);
    if (!loose) {
      Array.prototype.slice.call(li.children).forEach(function(child){
        if (child.tagName === "P") {
          while (child.firstChild) li.insertBefore(child.firstChild, child);
          child.remove();
        }
      });
    }
    list.appendChild(li);
  });
  parent.appendChild(list);
  return i;
}

function parseBlocks(lines, parent){
  var i = 0;
  while (i < lines.length) {
    var line = lines[i];
    if (isBlank(line)) { i++; continue; }

    var fence = FENCE_RE.exec(line);
    if (fence) {
      var ch = fence[2][0], len = fence[2].length, strip = fence[1].length;
      var code = [];
      i++;
      while (i < lines.length) {
        var closeMatch = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(lines[i]);
        if (closeMatch && closeMatch[1][0] === ch && closeMatch[1].length >= len) { i++; break; }
        code.push(strip ? lines[i].replace(new RegExp("^ {0," + strip + "}"), "") : lines[i]);
        i++;
      }
      var pre = el("pre");
      if (fence[3]) pre.setAttribute("data-lang", fence[3].slice(0, 24));
      pre.appendChild(el("code", "", code.join("\n")));
      parent.appendChild(pre);
      continue;
    }

    var atx = ATX_RE.exec(line);
    if (atx) {
      var h = el("h" + atx[1].length);
      h.setAttribute("dir", "auto");
      inline((atx[2] || "").trim(), h, false);
      parent.appendChild(h);
      i++;
      continue;
    }

    if (HR_RE.test(line)) { parent.appendChild(el("hr")); i++; continue; }

    if (QUOTE_RE.test(line)) {
      var quoted = [];
      while (i < lines.length) {
        if (QUOTE_RE.test(lines[i])) { quoted.push(lines[i].replace(/^ {0,3}> ?/, "")); i++; continue; }
        if (!isBlank(lines[i]) && quoted.length && !isBlank(quoted[quoted.length - 1]) && !isBlockStart(lines[i], lines[i + 1])) { quoted.push(lines[i]); i++; continue; }
        break;
      }
      var bq = el("blockquote");
      bq.setAttribute("dir", "auto");
      parseBlocks(quoted, bq);
      parent.appendChild(bq);
      continue;
    }

    if (isTableStart(line, lines[i + 1])) { i = parseTable(lines, i, parent); continue; }

    if (LIST_RE.test(line)) { i = parseList(lines, i, parent); continue; }

    var para = [line.replace(/^\s+/, "")];
    var headingLevel = 0;
    i++;
    while (i < lines.length) {
      var next = lines[i];
      if (isBlank(next)) break;
      var setext = /^ {0,3}(=+|-+)[ \t]*$/.exec(next);
      if (setext) { headingLevel = setext[1][0] === "=" ? 1 : 2; i++; break; }
      if (isBlockStart(next, lines[i + 1])) break;
      para.push(next.replace(/^\s+/, ""));
      i++;
    }
    var block = el(headingLevel ? "h" + headingLevel : "p");
    block.setAttribute("dir", "auto");
    inline(para.join("\n").replace(/[ \t]+$/, ""), block, false);
    parent.appendChild(block);
  }
}

function renderMarkdown(source){
  var lines = String(source).replace(/\r\n?/g, "\n").split("\n").map(function(line){
    return line.replace(/^\t+/, function(tabs){ return "    ".repeat(tabs.length); });
  });
  var root = el("div", "qx-md");
  parseBlocks(lines, root);
  return root;
}
/* [DOQX-MARKDOWN] end */

/* [DOQX-EDITOR] start */
/* Plain-text editor used by the TXT and Markdown viewers: own undo history,
   find and replace with live highlighting, word and character count,
   unsaved-changes flag. Saving to a file is not implemented yet. */
var MAX_MATCHES = 20000;
var MAX_MARKS = 2000;
var HISTORY_MAX_STEPS = 200;
var HISTORY_MAX_CHARS = 20 * 1024 * 1024;
var HISTORY_DELAY = 500;

function digits(n){ return typeof toBn === "function" ? toBn(n) : String(n); }

function countStats(text){
  var words = (text.match(/\S+/g) || []).length;
  var chars = text.length - (text.match(/[\uDC00-\uDFFF]/g) || []).length;
  return { words: words, chars: chars };
}

/* The browser's own undo breaks after programmatic changes (replace, formatting),
   so changes are kept as snapshots. Typing is grouped into one step per pause. */
function createHistory(textarea){
  var stack = [{ v: textarea.value, s: 0, e: 0 }];
  var idx = 0;
  var timer = 0;

  function trim(){
    var sum = 0;
    for (var k = 0; k < stack.length; k++) sum += stack[k].v.length;
    while ((stack.length > HISTORY_MAX_STEPS || sum > HISTORY_MAX_CHARS) && stack.length > 2) {
      sum -= stack[0].v.length;
      stack.shift();
      idx--;
    }
  }

  function commit(){
    if (timer) { clearTimeout(timer); timer = 0; }
    var value = textarea.value;
    if (stack[idx].v === value) {
      stack[idx].s = textarea.selectionStart;
      stack[idx].e = textarea.selectionEnd;
      return;
    }
    stack.length = idx + 1;
    stack.push({ v: value, s: textarea.selectionStart, e: textarea.selectionEnd });
    idx = stack.length - 1;
    trim();
  }

  function restore(state){
    textarea.value = state.v;
    textarea.setSelectionRange(state.s, state.e);
  }

  return {
    commit: commit,
    schedule: function(){ if (timer) clearTimeout(timer); timer = setTimeout(commit, HISTORY_DELAY); },
    undo: function(){ commit(); if (idx > 0) { idx--; restore(stack[idx]); return true; } return false; },
    redo: function(){ commit(); if (idx < stack.length - 1) { idx++; restore(stack[idx]); return true; } return false; },
    canUndo: function(){ return idx > 0 || stack[idx].v !== textarea.value; },
    canRedo: function(){ return idx < stack.length - 1 && stack[idx].v === textarea.value; }
  };
}

function createEditor(shell, opts){
  var markdown = !!opts.markdown;
  var savedText = opts.text;
  var query = "";
  var matches = [];
  var cur = -1;
  var caseSensitive = false;
  var findOpen = false;
  var note = "";
  var noteTimer = 0, statsTimer = 0, refreshTimer = 0, findTimer = 0;

  var pane = el("div", "qx-ed");

  /* find and replace bar */
  var findBar = el("div", "qx-ed-find");
  findBar.hidden = true;
  findBar.setAttribute("role", "search");
  var findInput = el("input", "qx-ed-field");
  findInput.type = "search";
  findInput.placeholder = "খুঁজুন…";
  findInput.setAttribute("aria-label", "যা খুঁজবেন");
  var replaceInput = el("input", "qx-ed-field");
  replaceInput.type = "text";
  replaceInput.placeholder = "বদলে যা বসবে…";
  replaceInput.setAttribute("aria-label", "বদলে যা বসবে");
  var counter = el("span", "qx-ed-count", "");
  counter.setAttribute("aria-live", "polite");
  var prevBtn = button("আগের ফলাফল", function(){ step(-1); }, { icon: "chevron_left" });
  var nextBtn = button("পরের ফলাফল", function(){ step(1); }, { icon: "chevron_right" });
  var caseBtn = button("বড়-ছোট হাতের অক্ষর মেলান", function(){
    caseSensitive = !caseSensitive;
    caseBtn.setAttribute("aria-pressed", caseSensitive ? "true" : "false");
    refreshFind(true);
  }, { text: "Aa" });
  caseBtn.setAttribute("aria-pressed", "false");
  var closeFindBtn = button("খোঁজা বন্ধ করুন", function(){ closeFind(); }, { icon: "close" });
  var replaceBtn = button("এটি বদলান", function(){ replaceOne(); }, { text: "বদলান" });
  var replaceAllBtn = button("সবগুলো বদলান", function(){ replaceAll(); }, { text: "সব বদলান" });
  var findRow = el("div", "qx-ed-row");
  [findInput, prevBtn, nextBtn, counter, caseBtn, closeFindBtn].forEach(function(node){ findRow.appendChild(node); });
  var replaceRow = el("div", "qx-ed-row");
  [replaceInput, replaceBtn, replaceAllBtn].forEach(function(node){ replaceRow.appendChild(node); });
  findBar.appendChild(findRow);
  findBar.appendChild(replaceRow);

  /* writing area: a highlight layer sits behind a transparent textarea */
  var box = el("div", "qx-ed-box");
  var mirror = el("div", "qx-ed-text qx-ed-mirror");
  mirror.setAttribute("aria-hidden", "true");
  var textarea = el("textarea", "qx-ed-text qx-ed-input");
  textarea.value = opts.text;
  textarea.setAttribute("dir", "auto");
  textarea.setAttribute("spellcheck", "false");
  textarea.setAttribute("autocomplete", "off");
  textarea.setAttribute("autocapitalize", "off");
  textarea.setAttribute("aria-label", "লেখা সম্পাদনা");
  if (markdown) textarea.classList.add("qx-ed-mono");
  mirror.classList.toggle("qx-ed-mono", markdown);
  box.appendChild(mirror);
  box.appendChild(textarea);

  /* status line */
  var status = el("div", "qx-ed-status");
  var statsEl = el("span", "", "");
  var dirtyEl = el("span", "qx-ed-dirty", "● সংরক্ষণ করা হয়নি");
  dirtyEl.hidden = true;
  status.appendChild(dirtyEl);

  pane.appendChild(findBar);
  pane.appendChild(box);
  pane.appendChild(status);

  var history = createHistory(textarea);

  /* toolbar (goes into the shell's second row) */
  var toolbar = el("div", "qx-ed-toolbar");
  // mark is a ligature icon name, or a letter where the icon font has no glyph
  function tool(label, name, onClick, mark, cls){
    var btn = button(label, onClick, { cls: cls });
    var sign = /^[a-z_]{2,}$/.test(mark) ? icon(mark) : el("span", "", mark);
    btn.appendChild(sign);
    btn.appendChild(el("span", "qx-ed-label", name));
    toolbar.appendChild(btn);
    return btn;
  }
  var undoBtn = tool("পূর্বাবস্থায় ফিরুন", "পূর্বাবস্থা", function(){ undo(); textarea.focus(); }, "undo");
  var redoBtn = tool("আবার করুন", "আবার করুন", function(){ redo(); textarea.focus(); }, "undo");
  redoBtn.firstChild.classList.add("qx-ed-flip");
  if (markdown) {
    toolbar.appendChild(el("span", "qx-doc-sep"));
    tool("শিরোনাম (চাপলে স্তর বদলায়)", "শিরোনাম", function(){ format("heading"); }, "H");
    tool("বোল্ড", "বোল্ড", function(){ format("bold"); }, "B", "qx-ed-b");
    tool("ইটালিক", "ইটালিক", function(){ format("italic"); }, "I", "qx-ed-i");
    tool("তালিকা", "তালিকা", function(){ format("list"); }, "format_list_bulleted");
    tool("লিংক", "লিংক", function(){ format("link"); }, "link");
    tool("কোড", "কোড", function(){ format("code"); }, "</>");
  }
  toolbar.appendChild(el("span", "qx-doc-sep"));
  var findBtn = tool("খুঁজুন ও বদলান", "খুঁজুন", function(){ if (findOpen) closeFind(); else openFind(false); }, "search");
  findBtn.setAttribute("aria-pressed", "false");

  /* ---- matching ---- */
  function computeMatches(){
    matches = [];
    query = findInput.value;
    if (!query) return;
    var hay = caseSensitive ? textarea.value : fold(textarea.value);
    var needle = caseSensitive ? query : fold(query);
    var at = hay.indexOf(needle);
    while (at >= 0 && matches.length < MAX_MATCHES) {
      matches.push(at);
      at = hay.indexOf(needle, at + needle.length);
    }
  }

  function firstAtOrAfter(pos){
    for (var k = 0; k < matches.length; k++) if (matches[k] >= pos) return k;
    return matches.length ? 0 : -1;
  }

  function paintMirror(){
    mirror.textContent = "";
    if (!findOpen || !query || !matches.length) return;
    var text = textarea.value;
    var frag = document.createDocumentFragment();
    var pos = 0;
    var limit = Math.min(matches.length, MAX_MARKS);
    for (var k = 0; k < limit; k++) {
      var start = matches[k];
      if (start > pos) frag.appendChild(document.createTextNode(text.slice(pos, start)));
      frag.appendChild(el("mark", "qx-ed-hit", text.slice(start, start + query.length)));
      pos = start + query.length;
    }
    frag.appendChild(document.createTextNode(text.slice(pos) + "\u200b"));
    mirror.appendChild(frag);
    mirror.scrollTop = textarea.scrollTop;
  }

  function updateCounter(){
    if (note) { counter.textContent = note; return; }
    if (!findInput.value) { counter.textContent = ""; return; }
    counter.textContent = matches.length
      ? digits(cur + 1) + " / " + digits(matches.length) + (matches.length >= MAX_MATCHES ? "+" : "")
      : "পাওয়া যায়নি";
  }

  function setNote(text){
    note = text;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(function(){ note = ""; updateCounter(); }, 3000);
    updateCounter();
  }

  function showCurrent(){
    updateCounter();
    if (cur < 0 || !matches.length) return;
    var start = matches[cur];
    textarea.setSelectionRange(start, start + query.length);
    var previous = mirror.querySelector(".qx-ed-hit-cur");
    if (previous) previous.classList.remove("qx-ed-hit-cur");
    var mark = cur < MAX_MARKS ? mirror.children[cur] : null;
    var height = textarea.clientHeight;
    if (mark) {
      mark.classList.add("qx-ed-hit-cur");
      var top = mark.offsetTop;
      if (top < textarea.scrollTop + 20 || top > textarea.scrollTop + height - 60) textarea.scrollTop = Math.max(0, top - height / 3);
    } else {
      textarea.scrollTop = Math.max(0, (start / Math.max(1, textarea.value.length)) * textarea.scrollHeight - height / 3);
    }
  }

  // select=true moves the selection to the current match; typing in the text never does that.
  function refreshFind(select){
    computeMatches();
    cur = matches.length ? firstAtOrAfter(textarea.selectionStart) : -1;
    paintMirror();
    if (select) showCurrent(); else updateCounter();
  }

  function step(dir){
    if (!findInput.value) { findInput.focus(); return; }
    if (!matches.length) { refreshFind(true); return; }
    cur = (cur + dir + matches.length) % matches.length;
    showCurrent();
  }

  function openFind(focusReplace){
    findOpen = true;
    findBar.hidden = false;
    findBtn.setAttribute("aria-pressed", "true");
    var selected = textarea.value.slice(textarea.selectionStart, textarea.selectionEnd);
    if (selected && selected.indexOf("\n") < 0 && selected.length < 200) findInput.value = selected;
    refreshFind(false);
    (focusReplace ? replaceInput : findInput).focus();
    if (!focusReplace) findInput.select();
  }

  function closeFind(){
    findOpen = false;
    findBar.hidden = true;
    findBtn.setAttribute("aria-pressed", "false");
    matches = [];
    cur = -1;
    mirror.textContent = "";
    textarea.focus();
  }

  /* ---- editing ---- */
  function updateStats(){
    var stats = countStats(textarea.value);
    statsEl.textContent = "শব্দ " + digits(stats.words) + " · অক্ষর " + digits(stats.chars);
  }

  function syncHistoryButtons(){
    undoBtn.disabled = !history.canUndo();
    redoBtn.disabled = !history.canRedo();
  }

  function afterChange(){
    var dirty = textarea.value !== savedText;
    shell.setDirty(dirty);
    dirtyEl.hidden = !dirty;
    syncHistoryButtons();
    clearTimeout(statsTimer);
    statsTimer = setTimeout(updateStats, 120);
    if (findOpen) {
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(function(){ refreshFind(false); }, 200);
    }
    if (opts.onChange) opts.onChange(textarea.value);
  }

  // Every programmatic change goes through here so it becomes one undo step.
  function edit(start, end, text, selStart, selEnd){
    history.commit();
    textarea.setRangeText(text, start, end, "end");
    if (selStart != null) textarea.setSelectionRange(selStart, selEnd == null ? selStart : selEnd);
    history.commit();
    afterChange();
  }

  function undo(){ if (history.undo()) afterChange(); }
  function redo(){ if (history.redo()) afterChange(); }

  function replaceOne(){
    if (!findInput.value) { findInput.focus(); return; }
    if (!matches.length || cur < 0) { refreshFind(true); return; }
    var start = matches[cur];
    var text = replaceInput.value;
    edit(start, start + query.length, text, start + text.length, start + text.length);
    refreshFind(true);
  }

  function replaceAll(){
    var needleRaw = findInput.value;
    if (!needleRaw) { findInput.focus(); return; }
    var text = textarea.value;
    var hay = caseSensitive ? text : fold(text);
    var needle = caseSensitive ? needleRaw : fold(needleRaw);
    var at = hay.indexOf(needle);
    if (at < 0) { setNote("পাওয়া যায়নি"); return; }
    var replacement = replaceInput.value;
    var parts = [], pos = 0, count = 0;
    while (at >= 0) {
      parts.push(text.slice(pos, at), replacement);
      pos = at + needle.length;
      count++;
      at = hay.indexOf(needle, pos);
    }
    parts.push(text.slice(pos));
    history.commit();
    textarea.value = parts.join("");
    textarea.setSelectionRange(0, 0);
    history.commit();
    afterChange();
    refreshFind(false);
    setNote(digits(count) + " টি বদলানো হয়েছে");
  }

  /* ---- Markdown formatting ---- */
  function wrapSelection(before, after, placeholder){
    var value = textarea.value;
    var s = textarea.selectionStart, e = textarea.selectionEnd;
    var selected = value.slice(s, e);
    var single = before.length === 1;
    var surrounded = s !== e && value.slice(s - before.length, s) === before && value.slice(e, e + after.length) === after
      && !(single && (value[s - 2] === before || value[e + 1] === before));
    if (surrounded) { edit(s - before.length, e + after.length, selected, s - before.length, s - before.length + selected.length); return; }
    var covered = selected.length > before.length + after.length && selected.indexOf(before) === 0 && selected.slice(-after.length) === after;
    if (covered) {
      var inner = selected.slice(before.length, selected.length - after.length);
      edit(s, e, inner, s, s + inner.length);
      return;
    }
    var text = selected || placeholder;
    edit(s, e, before + text + after, s + before.length, s + before.length + text.length);
  }

  function lineRange(){
    var value = textarea.value;
    var s = textarea.selectionStart, e = textarea.selectionEnd;
    var from = value.lastIndexOf("\n", s - 1) + 1;
    var endPos = e > s && value[e - 1] === "\n" ? e - 1 : e;
    var to = value.indexOf("\n", endPos);
    if (to < 0) to = value.length;
    return { from: from, to: to };
  }

  function cycleHeading(){
    var range = lineRange();
    var line = textarea.value.slice(range.from, textarea.value.indexOf("\n", range.from) < 0 ? textarea.value.length : textarea.value.indexOf("\n", range.from));
    var match = /^(#{1,6})[ \t]+/.exec(line);
    var level = match ? match[1].length : 0;
    var rest = match ? line.slice(match[0].length) : line;
    var next = level >= 3 ? 0 : level + 1;
    var changed = (next ? new Array(next + 1).join("#") + " " : "") + rest;
    edit(range.from, range.from + line.length, changed, range.from + changed.length, range.from + changed.length);
  }

  function toggleList(){
    var range = lineRange();
    var lines = textarea.value.slice(range.from, range.to).split("\n");
    var allListed = lines.every(function(line){ return !line.trim() || /^\s*[-*+]\s/.test(line); });
    var changed = lines.map(function(line){
      if (!line.trim()) return line;
      if (allListed) return line.replace(/^(\s*)[-*+]\s/, "$1");
      return /^\s*[-*+]\s/.test(line) ? line : "- " + line;
    }).join("\n");
    edit(range.from, range.to, changed, range.from, range.from + changed.length);
  }

  function insertLink(){
    var s = textarea.selectionStart, e = textarea.selectionEnd;
    var selected = textarea.value.slice(s, e);
    if (selected) {
      edit(s, e, "[" + selected + "](https://)", s + selected.length + 3, s + selected.length + 11);
    } else {
      var label = "লিংকের লেখা";
      edit(s, e, "[" + label + "](https://)", s + 1, s + 1 + label.length);
    }
  }

  function insertCodeBlock(){
    var value = textarea.value;
    var s = textarea.selectionStart, e = textarea.selectionEnd;
    var body = value.slice(s, e) || "কোড";
    var lead = s > 0 && value[s - 1] !== "\n" ? "\n" : "";
    var from = s + lead.length + 4;
    edit(s, e, lead + "```\n" + body + "\n```", from, from + body.length);
  }

  function format(kind){
    var selected = textarea.value.slice(textarea.selectionStart, textarea.selectionEnd);
    if (kind === "bold") wrapSelection("**", "**", "লেখা");
    else if (kind === "italic") wrapSelection("*", "*", "লেখা");
    else if (kind === "code") { if (selected.indexOf("\n") >= 0) insertCodeBlock(); else wrapSelection("`", "`", "কোড"); }
    else if (kind === "link") insertLink();
    else if (kind === "list") toggleList();
    else if (kind === "heading") cycleHeading();
    textarea.focus();
  }

  /* ---- events ---- */
  textarea.addEventListener("input", function(){ history.schedule(); afterChange(); });
  textarea.addEventListener("scroll", function(){
    mirror.scrollTop = textarea.scrollTop;
    mirror.scrollLeft = textarea.scrollLeft;
  }, { passive: true });
  textarea.addEventListener("beforeinput", function(e){
    if (e.inputType === "historyUndo") { e.preventDefault(); undo(); }
    else if (e.inputType === "historyRedo") { e.preventDefault(); redo(); }
  });

  findInput.addEventListener("input", function(){
    clearTimeout(findTimer);
    findTimer = setTimeout(function(){ refreshFind(true); }, 150);
  });
  findInput.addEventListener("keydown", function(e){
    if (e.key === "Enter") { e.preventDefault(); clearTimeout(findTimer); step(e.shiftKey ? -1 : 1); }
  });
  replaceInput.addEventListener("keydown", function(e){
    if (e.key === "Enter") { e.preventDefault(); replaceOne(); }
  });

  pane.addEventListener("keydown", function(e){
    if (!(e.ctrlKey || e.metaKey)) return;
    var key = e.key.toLowerCase();
    var inText = e.target === textarea;
    if (key === "f") { e.preventDefault(); openFind(false); }
    else if (key === "h") { e.preventDefault(); openFind(true); }
    else if (inText && key === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (inText && (key === "y" || (key === "z" && e.shiftKey))) { e.preventDefault(); redo(); }
    else if (inText && markdown && key === "b") { e.preventDefault(); format("bold"); }
    else if (inText && markdown && key === "i") { e.preventDefault(); format("italic"); }
  });

  updateStats();
  syncHistoryButtons();

  return {
    pane: pane,
    toolbar: toolbar,
    getValue: function(){ return textarea.value; },
    focus: function(){ textarea.focus(); },
    isFindOpen: function(){ return findOpen; },
    closeFind: closeFind,
    // Called by the Save phase after a successful write.
    markSaved: function(text){ savedText = text; afterChange(); }
  };
}
/* [DOQX-EDITOR] end */

/* [DOQX-LIBRARY] start */
/* Optional bridge to the app's Library (src/core/pwa.js). ctx.library is an adapter with:
     restore()                      -> { scrollTop, page }   saved reading position
     saveProgress(percent, extra)   -> remembers progress (extra: { scrollTop, total, page })
     bookmarks() / addBookmark(pos, label) / removeBookmark(id)
     notes() / addNote(pos, text, snippet) / removeNote(id)
   Without an adapter none of this appears. The viewer passes `api` with:
     getPos(), getLabel(), getSnippet(), goTo(pos), canGo(pos). */
function createLibraryTools(library, api){
  var panel = el("div", "qx-doc-panel");
  var notesPanel = el("div", "qx-doc-panel");
  var panelHost = el("div", "qx-doc-library-panels");
  panel.hidden = true;
  notesPanel.hidden = true;
  panelHost.appendChild(panel);
  panelHost.appendChild(notesPanel);
  panel.setAttribute("role", "region");
  panel.tabIndex = -1;
  var head = el("div", "qx-doc-panel-head");
  var title = el("strong", "", "");
  head.appendChild(title);
  var newNoteBtn = button("নোট যোগ করুন", function(){ startNote(); }, { text: "নোট যোগ করুন" });
  var closeBtn = button("বন্ধ করুন", function(){ close(); }, { text: "\u00D7" });
  var addMarkBtn = button("বুকমার্ক যোগ করুন", function(){ addMark(); }, { text: "বুকমার্ক যোগ করুন" });
  head.appendChild(addMarkBtn);
  head.appendChild(newNoteBtn);
  head.appendChild(closeBtn);

  var form = el("div", "qx-doc-panel-form");
  form.hidden = true;
  var quote = el("div", "qx-doc-note-snippet", "");
  var area = el("textarea", "qx-ed-field qx-doc-panel-area");
  area.rows = 3;
  area.placeholder = "নোট লিখুন…";
  area.setAttribute("aria-label", "নোট লিখুন");
  var formRow = el("div", "qx-ed-row");
  var saveBtn = button("নোট সংরক্ষণ করুন", function(){ saveNote(); }, { text: "সংরক্ষণ" });
  var cancelBtn = button("বাতিল", function(){ hideForm(); }, { text: "বাতিল" });
  formRow.appendChild(saveBtn);
  formRow.appendChild(cancelBtn);
  form.appendChild(quote);
  form.appendChild(area);
  form.appendChild(formRow);

  var list = el("div", "qx-doc-panel-list");
  panel.appendChild(head);
  panel.appendChild(form);
  panel.appendChild(list);

  var pending = null;
  var mode = "marks";

  function formatDate(stamp){
    try { return new Date(stamp).toLocaleDateString(); } catch(e){ return ""; }
  }

  function jump(pos){
    close();
    api.goTo(pos);
  }

  function render(){
    addMarkBtn.disabled = !!(library.hasBookmark && library.hasBookmark(api.getPos(), api.getLabel()));
    var activePanel = mode === "marks" ? panel : notesPanel;
    var hadFocus = activePanel.contains(document.activeElement);
    list.textContent = "";
    var marks = mode === "marks" ? (library.bookmarks() || []).slice().reverse() : [];
    var notes = mode === "notes" ? (library.notes() || []).slice().reverse() : [];
    if (!marks.length && !notes.length) {
      list.appendChild(el("p", "qx-doc-msg", mode === "marks" ? "এখনও কোনো বুকমার্ক নেই।" : "এখনও কোনো নোট নেই।"));
      return;
    }
    if (marks.length) {
      list.appendChild(el("div", "qx-doc-panel-title", "বুকমার্ক (" + marks.length + ")"));
      marks.forEach(function(mark){
        var row = el("div", "qx-doc-row qx-doc-mark");
        var go = button("এখানে যান", function(){ jump(mark.pos); }, { text: mark.label || "বুকমার্ক", cls: "qx-doc-grow" });
        go.appendChild(el("span", "qx-doc-date", formatDate(mark.at)));
        if (!api.canGo(mark.pos)) go.disabled = true;
        row.appendChild(go);
        row.appendChild(button("বুকমার্ক মুছুন", function(){ library.removeBookmark(mark.id); render(); }, { icon: "delete", text: "মুছুন" }));
        list.appendChild(row);
      });
    }
    if (notes.length) {
      list.appendChild(el("div", "qx-doc-panel-title", "নোট (" + notes.length + ")"));
      notes.forEach(function(note){
        var card = el("div", "qx-doc-note");
        if (note.snippet) card.appendChild(el("div", "qx-doc-note-snippet", "\u201C" + note.snippet + "\u201D"));
        card.appendChild(el("div", "qx-doc-note-text", note.text));
        var meta = el("div", "qx-doc-row");
        meta.appendChild(el("small", "qx-doc-grow", formatDate(note.at)));
        if (api.canGo(note.pos)) meta.appendChild(button("এখানে যান", function(){ jump(note.pos); }, { text: "যান" }));
        meta.appendChild(button("নোট মুছুন", function(){ library.removeNote(note.id); render(); }, { text: "মুছুন" }));
        card.appendChild(meta);
        list.appendChild(card);
      });
    }
    if (hadFocus && !activePanel.contains(document.activeElement)) activePanel.focus();
  }

  function opener(){ return mode === "marks" ? bookmarkBtn : panelBtn; }
  function toggle(next){
    if ((!panel.hidden || !notesPanel.hidden) && mode === next) { close(); return; }
    hideForm();
    mode = next;
    var activePanel = mode === "marks" ? panel : notesPanel;
    activePanel.appendChild(head);
    activePanel.appendChild(form);
    activePanel.appendChild(list);
    panel.hidden = mode !== "marks";
    notesPanel.hidden = mode !== "notes";
    title.textContent = mode === "marks" ? "বুকমার্ক" : "নোট";
    activePanel.setAttribute("aria-label", title.textContent);
    addMarkBtn.hidden = mode !== "marks";
    newNoteBtn.hidden = mode !== "notes";
    render();
  }
  function hideForm(){
    var hadFocus = form.contains(document.activeElement);
    form.hidden = true;
    pending = null;
    if (hadFocus) (activePanelHidden() ? opener() : newNoteBtn).focus();
  }
  function activePanelHidden(){ return panel.hidden && notesPanel.hidden; }
  function close(){
    var hadFocus = panel.contains(document.activeElement) || notesPanel.contains(document.activeElement);
    panel.hidden = true;
    notesPanel.hidden = true;
    hideForm();
    if (hadFocus) opener().focus();
  }

  // Position and selected text are read before the textarea takes the focus.
  function startNote(){
    pending = { pos: api.getPos(), snippet: api.getSnippet() };
    quote.textContent = pending.snippet ? "\u201C" + pending.snippet + "\u201D" : "";
    quote.hidden = !pending.snippet;
    area.value = "";
    form.hidden = false;
    area.focus();
  }

  function saveNote(){
    var text = area.value.trim();
    if (!text) { area.focus(); return; }
    Promise.resolve(library.addNote(pending ? pending.pos : api.getPos(), text, pending ? pending.snippet : "")).then(function(ok){
      if (ok === false) return;
      syncKeep();
      hideForm();
      render();
    });
  }

  function addMark(){
    Promise.resolve(library.addBookmark(api.getPos(), api.getLabel())).then(function(ok){
      if (ok === false) return;
      syncKeep();
      render();
    });
  }
  var bookmarkBtn = button("বুকমার্ক", function(){ toggle("marks"); }, { icon: "bookmark" });
  var panelBtn = button("নোট", function(){ toggle("notes"); }, { icon: "edit_note" });

  var keepBtn = null;
  function syncKeep(){ if (keepBtn && library.saved()) keepBtn.remove(); }
  if (library.keep && !library.saved()) {
    keepBtn = button("লাইব্রেরিতে রাখুন", function(){ library.keep(); syncKeep(); }, { text: "রাখুন" });
  }

  return {
    keepBtn: keepBtn,
    panel: panelHost,
    bookmarkBtn: bookmarkBtn,
    panelBtn: panelBtn,
    isOpen: function(){ return !panel.hidden || !notesPanel.hidden; },
    close: close
  };
}

/* In-page find for the read-only views (plain text and rendered Markdown). */
function clearDomMarks(root){
  root.querySelectorAll("mark.qx-doc-dom-hit").forEach(function(mark){
    var parent = mark.parentNode;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
}

function markDomMatches(root, query){
  clearDomMarks(root);
  var pattern = query ? findPattern(query) : null;
  var found = [];
  if (!pattern) return found;
  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  var nodes = [], node;
  while ((node = walker.nextNode())) nodes.push(node);
  for (var n = 0; n < nodes.length && found.length < MAX_MARKS * 2; n++) {
    var text = nodes[n].nodeValue;
    var hits = Array.from(text.matchAll(pattern));
    if (!hits.length) continue;
    var frag = document.createDocumentFragment();
    var pos = 0;
    hits.forEach(function(hit){
      if (hit.index > pos) frag.appendChild(document.createTextNode(text.slice(pos, hit.index)));
      var mark = el("mark", "qx-doc-dom-hit", hit[0]);
      frag.appendChild(mark);
      found.push(mark);
      pos = hit.index + hit[0].length;
    });
    if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    nodes[n].parentNode.replaceChild(frag, nodes[n]);
  }
  return found;
}

function readFontSize(){
  try {
    var saved = parseInt(localStorage.getItem("qx_doc_font_size"), 10);
    if (saved >= 12 && saved <= 32) return saved;
  } catch(e){}
  return 0;
}

function saveFontSize(size){
  try { localStorage.setItem("qx_doc_font_size", String(size)); } catch(e){}
}

function selectedTextWithin(root){
  var selection = window.getSelection ? window.getSelection() : null;
  var text = selection ? selection.toString().trim() : "";
  if (!text || !selection.anchorNode || !root.contains(selection.anchorNode)) return "";
  return text.slice(0, 200);
}
/* [DOQX-LIBRARY] end */

/* [DOQX-TEXT-VIEWER] start */
function fillLines(box, text){
  var lines = String(text).split("\n");
  // Very large files stay as one node, so they still open quickly.
  if (lines.length > 20000) { box.textContent = text; return; }
  box.textContent = "";
  lines.forEach(function(line){
    var row = el("div", "", line);
    if (!line) row.appendChild(el("br"));
    box.appendChild(row);
  });
}

function openText(ctx, isMarkdown){
  var shell = createShell(ctx.file.name || (isMarkdown ? "Markdown ফাইল" : "টেক্সট ফাইল"));
  shell.handle = ctx.handle || null;
  var library = ctx.library || null;
  showMessage(shell, "লোড হচ্ছে…", false);

  if (ctx.file.size > MAX_TEXT_BYTES) {
    showMessage(shell, "ফাইলটি অনেক বড় (১০ MB-এর বেশি), তাই খোলা যাচ্ছে না।", true);
    addFullscreenButton(shell);
    return Promise.resolve();
  }

  return ctx.file.arrayBuffer().then(function(buffer){
    if (!shell.overlay.isConnected) return;
    var text = decodeText(buffer);
    var editor = null;
    var rendered = null, renderedFor = null;
    var mode = "view";
    var restored = false, ready = !library, saveTimer = 0;
    var fontSize = readFontSize();

    var wrap = el("div", "qx-doc-textwrap");
    wrap.tabIndex = 0;
    if (fontSize) wrap.style.fontSize = fontSize + "px";
    var plain = el("pre", "qx-doc-text");
    plain.setAttribute("dir", "auto");

    function content(){ return isMarkdown ? rendered : plain; }

    /* find inside the read-only view */
    var findBar = el("div", "qx-doc-search");
    findBar.hidden = true;
    findBar.setAttribute("role", "search");
    var findInput = el("input", "qx-doc-searchinput");
    findInput.type = "search";
    findInput.placeholder = "এই লেখায় খুঁজুন…";
    findInput.setAttribute("aria-label", "এই লেখায় খুঁজুন");
    var findInfo = el("span", "qx-doc-searchinfo", "");
    findInfo.setAttribute("aria-live", "polite");
    var hits = [], hitIndex = -1, findTimer = 0;

    function showHit(){
      prevFind.disabled = hitIndex <= 0;
      nextFind.disabled = !hits.length;
      hits.forEach(function(mark){ mark.classList.remove("qx-doc-dom-hit-cur"); });
      if (hitIndex < 0) { findInfo.textContent = findInput.value ? "পাওয়া যায়নি" : ""; return; }
      hits[hitIndex].classList.add("qx-doc-dom-hit-cur");
      hits[hitIndex].scrollIntoView({ block: "center" });
      findInfo.textContent = digits(hitIndex + 1) + " / " + digits(hits.length) + (hits.length >= MAX_MARKS * 2 ? "+" : "");
    }
    function runFind(){
      var root = content();
      if (!root) return;
      hits = markDomMatches(root, findInput.value.trim());
      hitIndex = hits.length ? 0 : -1;
      showHit();
    }
    function stepFind(dir){
      if (!hits.length) { runFind(); return; }
      hitIndex = (hitIndex + dir + hits.length) % hits.length;
      showHit();
    }
    function closeFind(){
      findBar.hidden = true;
      if (content()) clearDomMarks(content());
      hits = []; hitIndex = -1; findInfo.textContent = "";
      prevFind.disabled = nextFind.disabled = true;
      findBtn.setAttribute("aria-pressed", "false");
      wrap.focus();
    }
    findInput.addEventListener("input", function(){
      clearTimeout(findTimer);
      findTimer = setTimeout(runFind, 200);
    });
    findInput.addEventListener("keydown", function(e){
      if (e.key === "Enter") { e.preventDefault(); clearTimeout(findTimer); if (hits.length) stepFind(e.shiftKey ? -1 : 1); else runFind(); }
    });
    var prevFind = button("আগের ফলাফল", function(){ stepFind(-1); }, { icon: "keyboard_arrow_up" });
    var nextFind = button("পরের ফলাফল", function(){ stepFind(1); }, { icon: "keyboard_arrow_down" });
    prevFind.disabled = nextFind.disabled = true;
    findBar.appendChild(findInput);
    findBar.appendChild(findInfo);
    findBar.appendChild(prevFind);
    findBar.appendChild(nextFind);

    /* view tools (second row, read-only view) */
    var findBtn = button("এই লেখায় খুঁজুন", function(){
      if (findBar.hidden) { findBar.hidden = false; findBtn.setAttribute("aria-pressed", "true"); findInput.focus(); findInput.select(); }
      else closeFind();
    }, { icon: "search" });
    findBtn.setAttribute("aria-pressed", "false");
    function changeFont(delta){
      var current = fontSize || parseInt(getComputedStyle(wrap).fontSize, 10) || 16;
      fontSize = clamp(current + delta, 12, 32);
      wrap.style.fontSize = fontSize + "px";
      saveFontSize(fontSize);
      window.qxPaginate(content());
    }
    var fontDown = button("ফন্ট ছোট করুন", function(){ changeFont(-2); }, { text: "A\u2212" });
    var fontUp = button("ফন্ট বড় করুন", function(){ changeFont(2); }, { text: "A+" });
    var layout = readerLayout(shell, function(){
      return editor ? new File([editor.getValue()], ctx.file.name, { type: ctx.file.type || "text/plain" }) : ctx.file;
    });

    var libTools = null;
    if (library) {
      libTools = createLibraryTools(library, {
        getPos: function(){ return Math.round(wrap.scrollTop); },
        getLabel: function(){
          var max = wrap.scrollHeight - wrap.clientHeight;
          return "অবস্থান " + (max > 0 ? Math.round(wrap.scrollTop / max * 100) : 0) + "%";
        },
        getSnippet: function(){ return selectedTextWithin(wrap); },
        goTo: function(pos){ wrap.scrollTop = pos; },
        canGo: function(pos){ return typeof pos === "number" && pos >= 0; }
      });
      wrap.addEventListener("scroll", function(){
        if (!ready || saveTimer || mode !== "view") return;
        saveTimer = setTimeout(function(){
          saveTimer = 0;
          var max = wrap.scrollHeight - wrap.clientHeight;
          library.saveProgress(max > 0 ? Math.round(wrap.scrollTop / max * 100) : 0, { scrollTop: wrap.scrollTop, total: text.length });
        }, 400);
      }, { passive: true });
      shell.onClose(function(){ clearTimeout(saveTimer); });
    }

    /* mode switch */
    var viewBtn = button("সেভ করুন", function(){
      var value = editor ? editor.getValue() : text;
      if (!shell.isDirty()) { showMode("view"); return; }
      viewBtn.disabled = true;
      askSave(shell, ctx.file.name).then(function(choice){
        return choice ? saveTextFile(shell, ctx.file, value, choice, library) : "";
      }).then(function(message){
        viewBtn.disabled = false;
        if (!message) return;
        editor.markSaved(value);
        if (typeof window.showToast === "function") window.showToast(message);
        showMode("view");
      });
    }, { icon: "save", text: "সেভ", cls: "qx-doc-save" });
    var sizeName = el("span", "qx-doc-menu-name", "লেখার আকার");
    sizeName.insertBefore(icon("format_size"), sizeName.firstChild);
    var editBtn = button("সম্পাদনা করুন", function(){ showMode("edit"); }, { text: "সম্পাদনা" });
    editBtn.textContent = ""; menuItem(editBtn, "সম্পাদনা"); editBtn.appendChild(icon("edit_note"));
    if (shell.fullscreenButton) { shell.fullscreenButton.textContent = ""; menuItem(shell.fullscreenButton, "পূর্ণ পর্দা"); shell.fullscreenButton.appendChild(icon("fullscreen")); }
    shell.tools.appendChild(findBtn);
    shell.tools.appendChild(viewBtn);
    shell.tools.appendChild(layout.moreBtn);

    function showMode(next){
      var editing = next === "edit";
      if (libTools) libTools.close();
      if (!findBar.hidden && content()) closeFind();
      mode = next;
      shell.body.textContent = "";
      shell.dialog.classList.remove("qx-doc-immersive");
      findBtn.style.display = editing ? "none" : "";
      viewBtn.style.display = editing ? "" : "none";
      layout.menu(editing ? [[shell.fullscreenButton]] : [[sizeName, fontDown, fontUp], [editBtn], [shell.fullscreenButton]]);
      layout.foot(editing ? null : libTools, !editing);
      if (editing) {
        if (!editor) editor = createEditor(shell, { text: text, markdown: isMarkdown });
        shell.sub.textContent = "";
        shell.sub.appendChild(editor.toolbar);
        shell.sub.hidden = false;
        shell.body.appendChild(editor.pane);
        editor.focus();
      } else {
        if (editor) text = editor.getValue();
        wrap.textContent = "";
        if (isMarkdown) {
          if (renderedFor !== text) { rendered = renderMarkdown(text); renderedFor = text; }
          wrap.appendChild(rendered);
        } else {
          fillLines(plain, text);
          wrap.appendChild(plain);
        }
        shell.sub.textContent = "";
        shell.sub.hidden = true;
        shell.body.appendChild(findBar);
        shell.body.appendChild(wrap);
        window.qxPaginate(content());
        if (libTools) shell.body.appendChild(libTools.panel);
        if (isMarkdown) layout.toc(Array.prototype.map.call(wrap.querySelectorAll("h1,h2,h3,h4"), function(h){
          return { label: h.textContent, level: Number(h.tagName[1]) - 1, go: function(){ h.scrollIntoView({ block: "start" }); } };
        }));
        if (!restored) {
          restored = true;
          var saved = library ? library.restore() : null;
          if (saved && saved.scrollTop > 0) setTimeout(function(){ wrap.scrollTop = saved.scrollTop; ready = true; }, 80);
          else ready = true;
        }
      }
      viewBtn.setAttribute("aria-pressed", editing ? "false" : "true");
      editBtn.setAttribute("aria-pressed", editing ? "true" : "false");
    }

    shell.escape = function(){
      if (libTools && libTools.isOpen()) { libTools.close(); return true; }
      if (mode === "view" && !findBar.hidden) { closeFind(); return true; }
      if (editor && editor.isFindOpen()) { editor.closeFind(); return true; }
      return false;
    };
    shell.focusEditor = function(){ if (editor) editor.focus(); };

    showMode("view");
    wrap.focus();
  }).catch(function(err){
    console.warn("doqx text open failed:", err);
    if (shell.overlay.isConnected) showMessage(shell, "ফাইলটি পড়া যায়নি।", true);
  });
}
/* [DOQX-TEXT-VIEWER] end */

/* [DOQX-PDF-VIEWER] start */
var pdfPackPromise = null;

function loadPdfLib(){
  if (!pdfPackPromise) {
    var base = new URL(PDFJS_DIR, document.baseURI);
    pdfPackPromise = import(new URL("pdf.min.mjs", base).href).then(function(lib){
      lib.GlobalWorkerOptions.workerSrc = new URL("pdf.worker.min.mjs", base).href;
      return { lib: lib, base: base };
    }).catch(function(err){
      pdfPackPromise = null;
      throw err;
    });
  }
  return pdfPackPromise;
}

function askPassword(shell, wrong, submit){
  shell.body.textContent = "";
  var box = el("form", "qx-doc-pw");
  box.addEventListener("submit", function(e){ e.preventDefault(); });
  box.appendChild(el("p", "qx-doc-msg" + (wrong ? " qx-doc-err" : ""), wrong ? "পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।" : "এই PDF পাসওয়ার্ড দিয়ে সুরক্ষিত।"));
  var input = el("input", "qx-doc-pwinput");
  input.type = "password";
  input.autocomplete = "off";
  input.setAttribute("aria-label", "PDF পাসওয়ার্ড");
  var go = button("খুলুন", function(){ if (input.value) submit(input.value); }, { text: "খুলুন" });
  input.addEventListener("keydown", function(e){
    if (e.key === "Enter") { e.preventDefault(); if (input.value) submit(input.value); }
  });
  box.appendChild(input);
  box.appendChild(go);
  shell.body.appendChild(box);
  input.focus();
}

function openPdf(ctx){
  return loadPdfLib().then(function(pack){ buildPdfViewer(ctx, pack); });
}

function buildPdfViewer(ctx, pack){
  var lib = pack.lib;
  var shell = createShell(ctx.file.name || "PDF ফাইল");
  shell.handle = ctx.handle || null;
  showMessage(shell, "লোড হচ্ছে…", false);

  var alive = true;
  var loadingTask = null;
  var pdf = null;
  var teardown = null;
  shell.onClose(function(){
    alive = false;
    if (teardown) teardown();
    try { if (loadingTask) loadingTask.destroy(); } catch(e){}
  });

  ctx.file.arrayBuffer().then(function(buffer){
    if (!alive) return null;
    loadingTask = lib.getDocument({
      data: new Uint8Array(buffer),
      wasmUrl: new URL("wasm/", pack.base).href,
      enableXfa: false
    });
    loadingTask.onPassword = function(update, reason){
      if (!alive) return;
      askPassword(shell, reason === lib.PasswordResponses.INCORRECT_PASSWORD, update);
    };
    return loadingTask.promise;
  }).then(function(doc){
    if (!alive || !doc) return null;
    pdf = doc;
    return doc.getPage(1).then(function(firstPage){
      if (!alive) return;
      teardown = startPdfUi(shell, lib, doc, firstPage, ctx.library || null, ctx.file);
    });
  }).catch(function(err){
    console.warn("doqx pdf open failed:", err);
    if (!alive) return;
    var invalid = err && (err.name === "InvalidPDFException" || err.name === "FormatError");
    showMessage(shell, invalid ? "এটি সঠিক PDF ফাইল নয় বা ফাইলটি নষ্ট।" : "PDF খোলা যায়নি।", true);
    addFullscreenButton(shell);
  });
}

/* PDF highlighter. Marks are kept per file (name and size) as page fractions, so they survive zoom and reopening. */
var HL_KEY = "qxDocHighlights";
var HL_COLORS = [["#ffd500", "হলুদ"], ["#4ade80", "সবুজ"], ["#60a5fa", "নীল"], ["#f472b6", "গোলাপি"]];

function createHighlighter(shell, scroller, pages, file){
  var id = file.name + "|" + file.size;
  var all = {};
  try { all = JSON.parse(localStorage.getItem(HL_KEY)) || {}; } catch(e){}
  var marks = all[id] || [];
  var picked = [];
  var timer = 0;

  function save(){
    try {
      all = JSON.parse(localStorage.getItem(HL_KEY)) || {};
      if (marks.length) all[id] = marks; else delete all[id];
      localStorage.setItem(HL_KEY, JSON.stringify(all));
    } catch(e){
      if (typeof window.showToast === "function") window.showToast("হাইলাইট সেভ করা গেল না");
    }
  }

  function paint(p){
    p.wrap.querySelectorAll(".qx-doc-hl").forEach(function(node){ node.remove(); });
    marks.forEach(function(m){
      if (m.page !== p.num) return;
      m.rects.forEach(function(r){
        var box = el("div", "qx-doc-hl");
        box.style.cssText = "left:" + r[0] * 100 + "%;top:" + r[1] * 100 + "%;width:" + r[2] * 100 + "%;height:" + r[3] * 100 + "%;background:" + m.color;
        p.wrap.appendChild(box);
      });
    });
  }

  // Rectangles of the selected text, page by page.
  function selectedParts(){
    var sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return [];
    var range = sel.getRangeAt(0);
    var root = range.commonAncestorContainer;
    if (!scroller.contains(root)) return [];
    var nodes = [];
    if (root.nodeType === 3) nodes.push(root);
    else {
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) if (range.intersectsNode(walker.currentNode)) nodes.push(walker.currentNode);
    }
    var byPage = {};
    nodes.forEach(function(node){
      var wrap = node.parentElement.closest(".qx-doc-page");
      if (!wrap) return;
      var part = document.createRange();
      part.selectNodeContents(node);
      if (node === range.startContainer) part.setStart(node, range.startOffset);
      if (node === range.endContainer) part.setEnd(node, range.endOffset);
      var frame = wrap.getBoundingClientRect();
      Array.prototype.forEach.call(part.getClientRects(), function(r){
        if (r.width < 1 || r.height < 1) return;
        var num = Number(wrap.getAttribute("data-page"));
        (byPage[num] = byPage[num] || []).push([(r.left - frame.left) / frame.width, (r.top - frame.top) / frame.height, r.width / frame.width, r.height / frame.height]);
      });
    });
    return Object.keys(byPage).map(function(num){ return { page: Number(num), rects: byPage[num] }; });
  }

  function overlaps(mark){
    return picked.some(function(part){
      return part.page === mark.page && part.rects.some(function(a){
        return mark.rects.some(function(b){
          return a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] + a[3] / 2 > b[1] && a[1] + a[3] / 2 < b[1] + b[3];
        });
      });
    });
  }

  function finish(){
    var changed = {};
    picked.forEach(function(part){ changed[part.page] = true; });
    save();
    pages.forEach(function(p){ if (changed[p.num]) paint(p); });
    picked = [];
    bar.hidden = true;
    var sel = window.getSelection();
    if (sel) sel.removeAllRanges();
  }

  // A new colour replaces the old mark under the selection.
  function add(color){
    if (!picked.length) return;
    marks = marks.filter(function(m){ return !overlaps(m); });
    picked.forEach(function(part){ marks.push({ page: part.page, color: color, rects: part.rects }); });
    finish();
  }

  var bar = el("div", "qx-doc-hlbar");
  bar.hidden = true;
  bar.setAttribute("role", "toolbar");
  bar.setAttribute("aria-label", "হাইলাইট");
  HL_COLORS.forEach(function(item){
    var dot = el("button", "qx-doc-swatch");
    dot.type = "button";
    dot.style.background = item[0];
    dot.setAttribute("aria-label", item[1] + " রঙে হাইলাইট");
    dot.addEventListener("click", function(){ add(item[0]); });
    bar.appendChild(dot);
  });
  var custom = el("input", "qx-doc-swatch");
  custom.type = "color";
  custom.value = "#fb923c";
  custom.setAttribute("aria-label", "অন্য রঙ বাছুন");
  custom.addEventListener("change", function(){ add(custom.value); });
  bar.appendChild(custom);
  var removeBtn = button("হাইলাইট মুছুন", function(){
    marks = marks.filter(function(m){ return !overlaps(m); });
    finish();
  }, { icon: "delete" });
  bar.appendChild(removeBtn);
  // Pressing the bar must not drop the text selection.
  bar.addEventListener("pointerdown", function(e){ if (e.target !== custom) e.preventDefault(); });
  bar.addEventListener("click", function(e){ e.stopPropagation(); });
  shell.body.appendChild(bar);

  function onSelect(){
    clearTimeout(timer);
    timer = setTimeout(function(){
      var parts = selectedParts();
      // The colour window clears the selection, so keep what was picked while it is open.
      if (!parts.length && document.activeElement === custom) return;
      picked = parts;
      bar.hidden = !picked.length;
      removeBtn.hidden = !marks.some(overlaps);
    }, 250);
  }
  document.addEventListener("selectionchange", onSelect);

  return {
    paint: paint,
    destroy: function(){ clearTimeout(timer); document.removeEventListener("selectionchange", onSelect); }
  };
}

function startPdfUi(shell, lib, doc, firstPage, library, file){
  var numPages = doc.numPages;
  var base = firstPage.getViewport({ scale: 1 });
  var zoom = 1;
  var fit = 1;
  var scale = 1;
  var pages = [];
  var pageTexts = [];
  var matches = [];
  var matchIndex = -1;
  var searchToken = 0;
  var searchTimer = 0;
  var pendingMatch = -1;
  var scrollQueued = false;
  var lastWidth = 0;
  var current = 1;
  var ready = !library;
  var saveTimer = 0;
  var restore = library ? library.restore() : null;
  var libTools = null;
  var VIEW_KEY = "qxDocPdfView";
  var across = false;
  try { across = localStorage.getItem(VIEW_KEY) === "h"; } catch(e){}
  var lastHeight = 0;

  shell.body.textContent = "";
  shell.body.classList.add("qx-doc-pdf");

  /* search bar */
  var searchBar = el("div", "qx-doc-search");
  searchBar.hidden = true;
  searchBar.setAttribute("role", "search");
  var searchInput = el("input", "qx-doc-searchinput");
  searchInput.type = "search";
  searchInput.placeholder = "PDF-এ খুঁজুন…";
  searchInput.setAttribute("aria-label", "PDF-এ খুঁজুন");
  var searchInfo = el("span", "qx-doc-searchinfo", "");
  searchInfo.setAttribute("aria-live", "polite");
  var prevHit = button("আগের ফলাফল", function(){ stepMatch(-1); }, { icon: "keyboard_arrow_up" });
  var nextHit = button("পরের ফলাফল", function(){ stepMatch(1); }, { icon: "keyboard_arrow_down" });
  searchBar.appendChild(searchInput);
  prevHit.disabled = nextHit.disabled = true;
  searchBar.appendChild(searchInfo);
  searchBar.appendChild(prevHit);
  searchBar.appendChild(nextHit);
  shell.body.appendChild(searchBar);

  /* scroll area */
  var scroller = el("div", "qx-doc-scroll");
  scroller.tabIndex = 0;
  var box = el("div", "qx-doc-pages");
  scroller.appendChild(box);
  shell.body.appendChild(scroller);

  /* page and zoom controls */
  var prevPage = button("আগের পৃষ্ঠা", function(){ goToPage(current - 1); }, { icon: "chevron_left" });
  var nextPage = button("পরের পৃষ্ঠা", function(){ goToPage(current + 1); }, { icon: "chevron_right" });
  var pageInput = el("input", "qx-doc-pageinput");
  pageInput.type = "text";
  pageInput.inputMode = "numeric";
  pageInput.setAttribute("aria-label", "পৃষ্ঠা নম্বর");
  var pageCount = el("span", "qx-doc-pagecount", "/ " + numPages);
  var zoomOut = button("ছোট করুন", function(){ setZoom(zoom / ZOOM_STEP); }, { text: "\u2212" });
  var zoomLabel = button("ফিট উইডথে ফিরুন", function(){ setZoom(1); }, { text: "100%" });
  var zoomIn = button("বড় করুন", function(){ setZoom(zoom * ZOOM_STEP); }, { text: "+" });
  var layout = readerLayout(shell, function(){ return file; });
  shell.info.textContent = "পাতা " + bnNum(current) + " / " + bnNum(numPages);
  if (library) {
    libTools = createLibraryTools(library, {
      getPos: function(){ return current; },
      getLabel: function(){ return "পৃষ্ঠা " + current; },
      getSnippet: function(){ return selectedTextWithin(scroller); },
      goTo: function(pos){ goToPage(pos); },
      canGo: function(pos){ return typeof pos === "number" && pos > 0 && pos <= numPages; }
    });
    shell.body.appendChild(libTools.panel);
  }
  shell.sub.hidden = true;

  var searchBtn = button("খুঁজুন", function(){ toggleSearch(searchBar.hidden); }, { icon: "search" });
  searchBtn.setAttribute("aria-pressed", "false");
  var copyBtn = button("লেখা কপি করুন", function(){ copyCurrent(); }, { icon: "content_copy" });
  shell.tools.appendChild(searchBtn);
  menuItem(copyBtn, "লেখা কপি করুন");
  if (shell.fullscreenButton) { shell.fullscreenButton.textContent = ""; menuItem(shell.fullscreenButton, "পূর্ণ পর্দা"); shell.fullscreenButton.appendChild(icon("fullscreen")); }
  var viewDown = button("উপর-নিচে পড়ুন", function(){ setView(false); }, { text: "উপর-নিচে" });
  var viewSide = button("পাশে swipe করে পড়ুন", function(){ setView(true); }, { text: "পাশে" });
  layout.menu([[prevPage, pageInput, pageCount, nextPage], [zoomOut, zoomLabel, zoomIn], [el("span", "qx-doc-menu-name", "পড়ার ধরন"), viewDown, viewSide], [shell.fullscreenButton]]);
  shell.tools.appendChild(layout.moreBtn);

  layout.foot(libTools, true);
  doc.getOutline().then(function(outline){
    var items = [];
    (function walk(list, level){
      (list || []).forEach(function(entry){
        if (entry.dest) items.push({ label: entry.title, level: level, go: function(){
          Promise.resolve(typeof entry.dest === "string" ? doc.getDestination(entry.dest) : entry.dest)
            .then(function(dest){ return doc.getPageIndex(dest[0]); })
            .then(function(index){ goToPage(index + 1); })
            .catch(function(e){ console.warn("doqx outline jump failed:", e); });
        } });
        walk(entry.items, level + 1);
      });
    })(outline, 0);
    if (items.length) layout.toc(items);
  }).catch(function(e){ console.warn("doqx outline failed:", e); });

  /* page model */
  for (var n = 1; n <= numPages; n++) {
    var wrap = el("div", "qx-doc-page");
    wrap.setAttribute("data-page", String(n));
    box.appendChild(wrap);
    pages.push({ num: n, wrap: wrap, pw: base.width, ph: base.height, token: 0, rendered: false, rendering: false, renderTask: null, textLayer: null, canvas: null, marked: [] });
  }

  function computeFit(){
    var avail = Math.max(120, scroller.clientWidth - PAGE_PAD * 2);
    fit = Math.max(0.1, Math.min(avail, FIT_MAX_WIDTH) / base.width);
    // One whole page per screen when reading sideways.
    if (across) fit = Math.max(0.1, Math.min(fit, (scroller.clientHeight - 24) / base.height));
    scale = fit * zoom;
  }

  function sizePage(p){
    p.wrap.style.width = Math.floor(p.pw * scale) + "px";
    p.wrap.style.height = Math.floor(p.ph * scale) + "px";
    p.wrap.style.setProperty("--total-scale-factor", String(scale));
    p.wrap.style.marginInline = across ? Math.max(PAGE_PAD, (scroller.clientWidth - Math.floor(p.pw * scale)) / 2) + "px" : "";
  }

  function layoutAll(){
    scroller.classList.toggle("qx-doc-h", across);
    scroller.classList.toggle("qx-doc-zoomed", zoom > 1);
    // Keeps the app's back swipe away while pages are swiped sideways.
    scroller.toggleAttribute("data-no-swipe", across);
    viewDown.setAttribute("aria-pressed", String(!across));
    viewSide.setAttribute("aria-pressed", String(across));
    computeFit();
    pages.forEach(sizePage);
    zoomLabel.firstChild.textContent = Math.round(zoom * 100) + "%";
    zoomOut.disabled = zoom <= ZOOM_MIN + 0.001;
    zoomIn.disabled = zoom >= ZOOM_MAX - 0.001;
  }

  function releasePage(p){
    p.token++;
    p.rendering = false;
    p.rendered = false;
    if (p.renderTask) { try { p.renderTask.cancel(); } catch(e){} p.renderTask = null; }
    if (p.textLayer) { try { p.textLayer.cancel(); } catch(e){} p.textLayer = null; }
    if (p.canvas) { p.canvas.width = 0; p.canvas.height = 0; p.canvas = null; }
    p.marked = [];
    p.wrap.textContent = "";
  }

  function renderPage(p){
    if (p.rendered || p.rendering) return;
    p.rendering = true;
    var token = ++p.token;
    doc.getPage(p.num).then(function(page){
      if (token !== p.token) return null;
      var natural = page.getViewport({ scale: 1 });
      if (Math.abs(natural.width - p.pw) > 0.5 || Math.abs(natural.height - p.ph) > 0.5) {
        p.pw = natural.width;
        p.ph = natural.height;
        sizePage(p);
      }
      var viewport = page.getViewport({ scale: scale });
      var ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      if (viewport.width * viewport.height * ratio * ratio > MAX_CANVAS_PIXELS) {
        ratio = Math.sqrt(MAX_CANVAS_PIXELS / (viewport.width * viewport.height));
      }
      var canvas = el("canvas", "qx-doc-canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width * ratio));
      canvas.height = Math.max(1, Math.floor(viewport.height * ratio));
      canvas.style.width = Math.floor(viewport.width) + "px";
      canvas.style.height = Math.floor(viewport.height) + "px";
      var params = { canvasContext: canvas.getContext("2d"), canvas: canvas, viewport: viewport };
      if (ratio !== 1) params.transform = [ratio, 0, 0, ratio, 0, 0];
      var task = page.render(params);
      p.renderTask = task;
      p.canvas = canvas;
      p.wrap.appendChild(canvas);
      highlighter.paint(p);
      return task.promise.then(function(){
        if (token !== p.token) return;
        p.renderTask = null;
        var textDiv = el("div", "textLayer");
        p.wrap.appendChild(textDiv);
        var layer = new lib.TextLayer({ textContentSource: page.streamTextContent(), container: textDiv, viewport: viewport });
        p.textLayer = layer;
        return layer.render().then(function(){
          if (token !== p.token) return;
          p.rendered = true;
          p.rendering = false;
          applyHighlights(p);
          revealPendingMatch(p);
        });
      });
    }).catch(function(err){
      if (token !== p.token) return;
      p.rendering = false;
      if (err && err.name === "RenderingCancelledException") return;
      console.warn("doqx page render failed:", p.num, err);
    });
  }

  var observer = null;
  function observePages(){
    if (observer) observer.disconnect();
    observer = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        var p = pages[Number(entry.target.getAttribute("data-page")) - 1];
        if (entry.isIntersecting) renderPage(p); else releasePage(p);
      });
    }, { root: scroller, rootMargin: across ? "0px 150%" : "150% 0px" });
    pages.forEach(function(p){ observer.observe(p.wrap); });
  }

  function pageAt(y){
    var lo = 0, hi = pages.length - 1;
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      if ((across ? pages[mid].wrap.offsetLeft : pages[mid].wrap.offsetTop) <= y) lo = mid; else hi = mid - 1;
    }
    return lo + 1;
  }

  function updateCurrent(){
    scrollQueued = false;
    current = pageAt(across ? scroller.scrollLeft + scroller.clientWidth * 0.5 : scroller.scrollTop + scroller.clientHeight * 0.3);
    if (document.activeElement !== pageInput) pageInput.value = String(current);
    shell.info.textContent = "পাতা " + bnNum(current) + " / " + bnNum(numPages);
    prevPage.disabled = current <= 1;
    nextPage.disabled = current >= numPages;
    scheduleSave();
  }

  function scheduleSave(){
    if (!library || !ready || saveTimer) return;
    saveTimer = setTimeout(function(){
      saveTimer = 0;
      library.saveProgress(Math.round(current / numPages * 100), { page: current });
    }, 500);
  }

  function onScroll(){
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateCurrent);
  }

  function goToPage(num){
    num = clamp(Math.round(num) || 1, 1, numPages);
    var target = pages[num - 1].wrap;
    if (across) {
      scroller.scrollTop = 0;
      scroller.scrollLeft = target.offsetLeft - Math.max(PAGE_PAD, (scroller.clientWidth - target.offsetWidth) / 2);
    } else scroller.scrollTop = target.offsetTop - 8;
    updateCurrent();
  }

  function setZoom(value){
    var next = clamp(value, ZOOM_MIN, ZOOM_MAX);
    if (Math.abs(next - zoom) < 0.001) return;
    zoom = next;
    relayout();
  }

  // Vertical view keeps the scroll position, sideways view keeps the page.
  function relayout(){
    var page = current;
    var anchor = (scroller.scrollTop + scroller.clientHeight / 2) / Math.max(1, scroller.scrollHeight);
    pages.forEach(releasePage);
    layoutAll();
    if (across) goToPage(page);
    else scroller.scrollTop = anchor * scroller.scrollHeight - scroller.clientHeight / 2;
    observePages();
    updateCurrent();
  }

  function setView(side){
    if (side === across) return;
    var page = current;
    across = side;
    try { localStorage.setItem(VIEW_KEY, side ? "h" : "v"); } catch(e){}
    relayout();
    scroller.scrollLeft = 0;
    goToPage(page);
  }

  /* text search */
  function getPageText(num){
    if (pageTexts[num]) return Promise.resolve(pageTexts[num]);
    return doc.getPage(num).then(function(page){ return page.getTextContent(); }).then(function(content){
      var strings = content.items.filter(function(item){ return typeof item.str === "string"; }).map(function(item){ return item.str; });
      var eol = content.items.filter(function(item){ return typeof item.str === "string"; }).map(function(item){ return !!item.hasEOL; });
      pageTexts[num] = { strings: strings, eol: eol };
      return pageTexts[num];
    });
  }

  function clearMarks(p){
    var layer = p.textLayer;
    if (!layer || !p.marked.length) { p.marked = []; return; }
    var divs = layer.textDivs, strs = layer.textContentItemsStr;
    p.marked.forEach(function(k){ if (divs[k]) divs[k].textContent = strs[k]; });
    p.marked = [];
  }

  function applyHighlights(p){
    clearMarks(p);
    var layer = p.textLayer, data = pageTexts[p.num];
    if (!layer || !data || !matches.length) return;
    var strs = layer.textContentItemsStr, divs = layer.textDivs;
    if (strs.length !== data.strings.length) return;

    var starts = [], total = 0;
    strs.forEach(function(s){ starts.push(total); total += s.length; });

    var byItem = {};
    matches.forEach(function(m, idx){
      if (m.page !== p.num) return;
      for (var k = 0; k < strs.length; k++) {
        var from = starts[k], to = from + strs[k].length;
        if (to <= m.start) continue;
        if (from >= m.end) break;
        (byItem[k] = byItem[k] || []).push({ a: Math.max(m.start, from) - from, b: Math.min(m.end, to) - from, idx: idx });
      }
    });

    Object.keys(byItem).forEach(function(key){
      var k = Number(key), str = strs[k], div = divs[k];
      if (!div) return;
      div.textContent = "";
      var pos = 0;
      byItem[k].sort(function(x, y){ return x.a - y.a; }).forEach(function(part){
        if (part.a > pos) div.appendChild(document.createTextNode(str.slice(pos, part.a)));
        var mark = el("mark", "qx-doc-hit" + (part.idx === matchIndex ? " qx-doc-hit-cur" : ""), str.slice(part.a, part.b));
        mark.setAttribute("data-m", String(part.idx));
        div.appendChild(mark);
        pos = part.b;
      });
      if (pos < str.length) div.appendChild(document.createTextNode(str.slice(pos)));
      p.marked.push(k);
    });
  }

  function paintCurrentMark(){
    scroller.querySelectorAll(".qx-doc-hit-cur").forEach(function(node){ node.classList.remove("qx-doc-hit-cur"); });
    var node = scroller.querySelector('mark[data-m="' + matchIndex + '"]');
    if (node) {
      node.classList.add("qx-doc-hit-cur");
      node.scrollIntoView({ block: "center", inline: "center" });
      return true;
    }
    return false;
  }

  function revealPendingMatch(p){
    if (pendingMatch < 0 || matches[pendingMatch] === undefined || matches[pendingMatch].page !== p.num) return;
    if (matchIndex === pendingMatch && paintCurrentMark()) pendingMatch = -1;
  }

  function showMatchInfo(text){
    searchInfo.textContent = text;
    prevHit.disabled = matchIndex <= 0;
    nextHit.disabled = !matches.length;
  }

  function gotoMatch(idx){
    if (!matches.length) return;
    matchIndex = (idx + matches.length) % matches.length;
    pendingMatch = matchIndex;
    showMatchInfo((matchIndex + 1) + " / " + matches.length);
    var m = matches[matchIndex];
    var p = pages[m.page - 1];
    if (p.rendered && paintCurrentMark()) { pendingMatch = -1; return; }
    goToPage(m.page);
  }

  function stepMatch(dir){
    if (!matches.length) { runSearch(searchInput.value, true); return; }
    gotoMatch(matchIndex + dir);
  }

  function runSearch(query, jump){
    var token = ++searchToken;
    clearTimeout(searchTimer);
    pages.forEach(clearMarks);
    matches = [];
    matchIndex = -1;
    pendingMatch = -1;
    var needle = query.trim();
    if (!needle) { showMatchInfo(""); return; }
    showMatchInfo("খোঁজা হচ্ছে…");

    var chain = Promise.resolve();
    var found = [];
    pages.forEach(function(p){
      chain = chain.then(function(){
        if (token !== searchToken) return null;
        return getPageText(p.num).then(function(data){
          if (token !== searchToken) return;
          Array.from(data.strings.join("").matchAll(findPattern(needle))).forEach(function(hit){
            found.push({ page: p.num, start: hit.index, end: hit.index + hit[0].length });
          });
        });
      });
    });
    chain.then(function(){
      if (token !== searchToken) return;
      matches = found;
      if (!matches.length) { showMatchInfo("পাওয়া যায়নি"); return; }
      matchIndex = 0;
      var startAt = 0;
      for (var k = 0; k < matches.length; k++) { if (matches[k].page >= current) { startAt = k; break; } }
      pages.forEach(function(p){ if (p.rendered) applyHighlights(p); });
      gotoMatch(jump === false ? 0 : startAt);
    }).catch(function(err){ console.warn("doqx search failed:", err); showMatchInfo("খোঁজা যায়নি"); });
  }

  function toggleSearch(show){
    searchBar.hidden = !show;
    searchBtn.setAttribute("aria-pressed", show ? "true" : "false");
    if (show) { searchInput.focus(); searchInput.select(); }
    else {
      searchToken++;
      matches = [];
      matchIndex = -1;
      pages.forEach(clearMarks);
      showMatchInfo("");
      scroller.focus();
    }
  }

  searchInput.addEventListener("input", function(){
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function(){ runSearch(searchInput.value, true); }, SEARCH_DELAY);
  });
  searchInput.addEventListener("keydown", function(e){
    if (e.key === "Enter") { e.preventDefault(); clearTimeout(searchTimer); if (matches.length) stepMatch(e.shiftKey ? -1 : 1); else runSearch(searchInput.value, true); }
  });

  shell.escape = function(){
    if (libTools && libTools.isOpen()) { libTools.close(); return true; }
    if (!searchBar.hidden) { toggleSearch(false); return true; }
    return false;
  };
  shell.dialog.addEventListener("keydown", function(e){
    if ((e.ctrlKey || e.metaKey) && (e.key === "f" || e.key === "F")) { e.preventDefault(); toggleSearch(true); }
  });

  /* copy: the selected text if there is one, otherwise the current page */
  function copyCurrent(){
    var selection = window.getSelection ? window.getSelection() : null;
    var selected = selection ? selection.toString() : "";
    var ready;
    if (selected && selection.anchorNode && scroller.contains(selection.anchorNode)) ready = Promise.resolve(selected);
    else ready = getPageText(current).then(function(data){
      return data.strings.map(function(s, k){ return s + (data.eol[k] ? "\n" : ""); }).join("");
    });
    ready.then(function(text){ return copyText(text); }).then(function(){ flashButton(copyBtn); }).catch(function(){});
  }

  pageInput.addEventListener("keydown", function(e){
    if (e.key === "Enter") { e.preventDefault(); goToPage(parseInt(pageInput.value, 10)); scroller.focus(); }
  });
  pageInput.addEventListener("blur", function(){ pageInput.value = String(current); });
  scroller.addEventListener("scroll", onScroll, { passive: true });

  var resizeObserver = null;
  if (window.ResizeObserver) {
    resizeObserver = new ResizeObserver(function(){
      var width = scroller.clientWidth, height = scroller.clientHeight;
      if (!width || (Math.abs(width - lastWidth) < 2 && (!across || Math.abs(height - lastHeight) < 2))) return;
      lastWidth = width;
      lastHeight = height;
      relayout();
    });
  }

  lastWidth = scroller.clientWidth;
  lastHeight = scroller.clientHeight;
  var highlighter = createHighlighter(shell, scroller, pages, file);
  layoutAll();
  observePages();
  updateCurrent();
  if (restore && restore.page > 1) goToPage(restore.page);
  setTimeout(function(){ ready = true; scheduleSave(); }, 400);
  if (resizeObserver) resizeObserver.observe(scroller);
  scroller.focus();

  return function teardown(){
    clearTimeout(searchTimer);
    clearTimeout(saveTimer);
    if (library && ready) library.saveProgress(Math.round(current / numPages * 100), { page: current });
    searchToken++;
    highlighter.destroy();
    if (observer) observer.disconnect();
    if (resizeObserver) resizeObserver.disconnect();
    pages.forEach(releasePage);
    try { doc.destroy(); } catch(e){}
  };
}
/* [DOQX-PDF-VIEWER] end */

/* [DOQX-ENTRY] start */
window.QXDoc = {
  version: DOQX_VERSION,
  kinds: ["pdf", "txt", "md"],
  share: shareFile,
  hasUnsaved: function(){ return !!(currentShell && currentShell.isDirty()); },
  open: function(ctx){
    if (!ctx || !ctx.file) return Promise.reject(new Error("QXDoc.open: file missing"));
    if (ctx.kind === "pdf") return openPdf(ctx);
    if (ctx.kind === "txt") return openText(ctx, false);
    if (ctx.kind === "md") return openText(ctx, true);
    return Promise.reject(new Error("QXDoc.open: unsupported kind " + ctx.kind));
  }
};
/* [DOQX-ENTRY] end */

})();
