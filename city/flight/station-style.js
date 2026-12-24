// Keep station-tour.js usable as native ESM as well as the lazy bundle.
export default `/* Included with the visitor deck, never with the island or launch pad. */
.scene.flight-active:has(.station-tour) #city-study-controls{display:none}
.scene.flight-active:has(.station-tour) #world{object-fit:fill}
.station-tour{
  position:absolute;inset:0;z-index:3;overflow:hidden;pointer-events:none;
  container:deck / size;color:#f5fcff;outline:0;font:600 14px/1.38 system-ui,sans-serif;
  --panel:rgba(6,25,42,.9);--edge:#afd3ef55;--accent:#93f5e9;--gap:14px;
  --pad:max(var(--gap),env(safe-area-inset-bottom))
}
.station-tour[data-room=microgravity]{--accent:#ffd08a}
.station-tour [hidden]{display:none!important}
.station-tour :is(div,button,span,section){box-sizing:border-box}
.station-pan{
  position:absolute;inset:0;cursor:grab;pointer-events:auto;touch-action:none;
  background:linear-gradient(180deg,#00132748,transparent 12%,transparent 78%,#03132294);
}
.station-pan:active{cursor:grabbing}
.station-door{
  position:absolute;transform:translate(-50%,-50%);pointer-events:none;
  background:#30200be6;border:1px solid #efbb68;color:#ffe4aa;
  font-size:14px;line-height:1.35;padding:5px 9px;border-radius:7px;
  white-space:nowrap;max-width:calc(100% - 6px)
}
.station-door::after{content:'';position:absolute;top:100%;left:50%;height:16px;border-left:2px solid #ffbe61}
.station-tour .st-button{
  position:relative;cursor:pointer;pointer-events:auto;color:white;
  min-height:44px;min-width:44px;padding:7px 13px;line-height:1.24;
  border:1px solid var(--edge);border-radius:10px;background:var(--panel);
  box-shadow:0 2px 6px #03111e33;font:inherit;white-space:nowrap;
  touch-action:manipulation;user-select:none;-webkit-touch-callout:none
}
.station-tour .st-button:focus-visible{outline:3px solid #ffe083;outline-offset:-4px}
@media(hover:hover){.station-tour .st-button:hover{color:var(--accent);border-color:currentColor}}
.station-tour .st-button:is([data-held],:active){color:#082236;background:var(--accent)}
.station-tour .station-exit{position:absolute;top:12px;left:96px}

.station-foot{
  position:absolute;bottom:var(--pad);left:var(--gap);right:var(--gap);
  display:flex;align-items:end;justify-content:space-between;gap:12px
}
.station-place{
  align-self:end;position:relative;max-width:100%;display:grid;gap:3px;
  padding:10px 12px 10px 15px;background:var(--panel);
  border-left:3px solid var(--accent);border-radius:0 11px 11px 0
}
.station-place strong{font:730 16px/1.4 system-ui;color:var(--accent);letter-spacing:.05em}
.station-guide{color:#f1f8ff;font-size:14px;line-height:1.44}
.station-help{color:#c3d8e7;font-size:12px;font-weight:500}
.station-navigation{display:grid;gap:9px;justify-items:end}
.station-room-actions{display:flex;gap:6px}
.station-tour .station-action{color:#0a273d;background:var(--accent);font-weight:740;border-color:transparent}
.station-tour .station-action:hover{color:#001723;box-shadow:inset 0 0 0 2px #fff}
.station-movement{display:grid;grid-template-columns:repeat(6,48px);gap:5px}
.station-tour .station-movement .st-button{padding:0;font-size:20px;touch-action:none}
.station-tour .station-movement .st-button:nth-last-child(-n+2){border-color:#8ac3d69e}
.station-tour .station-quiet{
  position:absolute;right:124px;top:12px;
  padding:0;display:grid;place-items:center;background:#061a2ae0
}
.station-tour .station-quiet svg{width:23px;height:23px}
.station-tour .station-quiet[aria-pressed=true]{opacity:.82}
.station-tour[data-quiet] .station-pan{background:none}
.station-tour .station-card{
  pointer-events:auto;position:absolute;right:var(--gap);bottom:var(--pad);
  max-height:calc(100% - 70px - var(--pad));width:min(400px,100% - var(--gap)*2);
  background:#0b2035fa;border:1px solid #65839f;border-radius:14px;
  display:flex;flex-direction:column;box-shadow:0 5px 30px #0005;overflow:hidden;user-select:text
}
.station-card-head{
  flex:none;display:flex;align-items:center;justify-content:space-between;
  padding:6px 10px;gap:8px;background:#0a1f33;z-index:1
}
.station-card-head strong{color:var(--accent);font-size:15px;letter-spacing:.04em}
.station-sensor{
  position:absolute;transform:translateX(-50%);pointer-events:none;
  white-space:nowrap;font-size:clamp(11px,3.3cqw,14px);font-variant-numeric:tabular-nums;
  background:#061a2af2;color:#cafff8;padding:4px 9px;border-radius:8px
}
.station-card-body{display:flex;flex-direction:column;flex:1;min-height:0;padding:2px 6px 6px}
.station-tour .ki-station-exp{padding:10px;font-size:14px}
.station-tour .ki-station-exp h3{font-size:16px}
.station-tour .ki-station-exp input{scroll-margin-bottom:10px}
.station-fallback{
  position:absolute;inset:66px 10px 9px;align-content:center;text-align:center;
  padding:10px;max-width:450px;margin:auto;pointer-events:auto;overflow:auto
}
.station-fallback p{color:#e2f3fc;font-size:15px;line-height:1.65}
.station-fallback strong{font-size:18px;color:var(--accent)}
.station-fallback button{margin:3px}
@container deck (max-width:730px){
  .station-foot{flex-direction:column;gap:7px;align-items:center}
  .station-navigation{gap:6px;justify-items:center;width:100%}
  .station-place{
    align-self:center;text-align:center;width:max-content;max-width:100%;gap:1px;
    padding:5px 9px;border-left:0;border-radius:10px
  }
  .station-place strong{font-size:14px}
  .station-guide,.station-tour .st-button{font-size:13px}
  .station-movement{width:min(336px,100%);grid-template-columns:repeat(6,1fr);gap:4px}
  .station-tour .station-card{max-height:min(70%,100% - 60px - var(--pad));right:50%;transform:translateX(50%)}
}
@container deck (max-width:640px){
  .station-tour .st-button{border-radius:8px;padding-inline:10px}
}
@container deck (max-width:365px){
  .station-foot{left:4px;right:4px}
  .station-movement{gap:3px}
  .station-tour .station-exit{padding-inline:7px}
  .station-guide{font-size:12px}
}
@container deck (max-height:480px){
  .station-help{display:none}
  .station-tour .station-place{position:absolute;bottom:calc(100% + 4px);left:0;max-width:95%;padding:4px 8px}
  .station-place strong,.station-guide{font-size:12px}
  .station-foot{display:block;left:7px;right:7px;bottom:max(6px,env(safe-area-inset-bottom))}
  .station-navigation{display:flex;align-items:end;justify-content:space-between;flex-wrap:wrap-reverse}
  .station-movement{order:-1;width:285px;grid-template-columns:repeat(6,1fr);gap:4px}
  .station-tour .station-card{width:min(372px,100% - 18px);max-height:calc(100% - 65px);right:7px;transform:none;bottom:5px}
  .station-tour .st-button{padding-inline:8px;font-size:13px}
}
/* Keep the centre clear of the direction boards. */
@media(max-width:640px){
  .station-tour .station-exit{left:76px;top:7px}
  .station-tour .station-quiet{top:7px;right:98px}
}
@media(max-width:355px){
  .station-tour .station-exit{left:65px}
  .station-tour .station-quiet{right:92px}
}
@container deck (max-width:353px) or ((max-width:610px) and (max-height:480px)){
  .station-tour .station-exit span{display:none}
}
@container deck (max-width:490px) and (max-height:480px){
  .station-navigation{flex-direction:column-reverse;align-items:center;gap:4px}
}
/* Keep the working equipment in the viewport above or beside the controls. */
.station-tour[data-position] .station-card{
  --side:0;right:50%;transform:translateX(50%);width:min(600px,100% - 14px);
  height:min(62%,540px);max-height:calc(100% - 61px - var(--pad));bottom:var(--pad)
}
@container deck (min-width:470px) and (min-aspect-ratio:1/1), (min-width:900px){
  .station-tour[data-position] .station-card{
    --side:1;right:var(--gap);transform:none;width:min(400px,44%);height:calc(100% - 68px - var(--pad));max-height:100%
  }
}
@container deck (max-width:730px), (max-height:600px){
  .station-tour[data-position] .ki-station-exp{padding:8px;font-size:13px}
  .station-tour[data-position] .station-card-head{padding:4px 8px}
  .station-tour[data-position] .ki-station-exp .kse-control{gap:1px 6px}
  .station-tour .station-card-body{padding:0}
}
@container deck (max-height:600px) and (max-aspect-ratio:1/1){
  .station-tour[data-position] .station-card{height:68%}
}
@container deck (max-height:385px){
  .station-tour[data-position] .station-card{width:min(375px,54%)}
  .station-tour[data-position] .ki-station-exp{font-size:12px;padding:2px 6px}
  .station-tour[data-position] .station-card-head{padding:1px 6px}
  .station-tour .kse-work :is(.kse-verdict,.kse-result){margin-top:2px;padding-block:2px}
  .station-tour .kse-work:has(.kse-verdict:not([hidden])) .kse-result{display:none}
}
@media(max-width:740px),(max-height:480px){
  .station-tour{--gap:8px}
}
`;
