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
/* A native disclosure keeps its keyboard focus when the two readings
   replace the controls. Its summary shares the card header with Close. */
.station-tour .kse-guided>details{border:0;margin:0;min-height:0}
.station-tour .kse-guided>details>summary{
  position:absolute;top:6px;right:102px;z-index:2;display:grid;place-items:center;
  padding:0 9px;border:1px solid #50718b;border-radius:8px;background:#18344b;color:var(--lamp);font-weight:650
}
.station-tour .kse-guided>details>summary::-webkit-details-marker{display:none}
.station-tour .kse-guided>details[open]~*,
.station-tour .kse-guided>details[open]>summary span:first-child,
.station-tour .kse-guided>details:not([open])>summary span:last-child{display:none}
.station-tour .kse-guided>details[open]{flex:1;overflow:auto;overscroll-behavior:contain}
.station-tour .kse-readings article strong{display:block;text-wrap:balance;word-break:keep-all}
@container deck (max-width:730px), (max-height:600px){
  .station-tour .kse-guided>details>summary{top:3px;right:94px}
}
/* The active variable and its live value share a line. On narrow decks
   the question, prediction and result must fit before the history below. */
@container deck (max-width:730px) and (max-aspect-ratio:1/1){
  .station-tour .kse-guided .kse-controls{gap:3px 6px;margin-block:4px}
  .station-tour .kse-guided .kse-row{margin-block:4px}
  .station-tour .kse-guided .kse-choice{grid-column:1/-1}
  .station-tour .kse-guided .kse-controls:has(.kse-control:not([data-rest])){
    grid-template-columns:44px minmax(0,1fr) auto 44px;
  }
  .station-tour .kse-guided .kse-controls:has(.kse-control:not([data-rest])) .kse-switch{grid-column:1/3}
  .station-tour .kse-guided .kse-control{display:contents}
  .station-tour .kse-guided .kse-control output{grid-column:3/-1;align-self:center}
  .station-tour .kse-guided .kse-control input{grid-column:2/4}
  .station-tour .kse-guided .kse-control label{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
}
@container deck (max-height:600px) and (max-aspect-ratio:1/1){
  :root[data-island-simple] .station-tour[data-position] .station-card{height:71%}
  .station-tour[data-position] .station-card-head{padding-block:2px}
  .station-tour[data-position] .ki-station-exp{padding-block:2px 6px}
  .station-tour .kse-guided h3{font-size:14px;line-height:1.35}
  .station-tour .kse-guided :is(.kse-result,.kse-verdict){padding-block:3px;margin-top:3px}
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
/* The existing map is the way into the board. No additional HUD row. */
.station-tour .station-place.trail-panel .trail-map{
  width:48px;height:44px;top:calc(50% - 11px);left:10px;border:0
}
.station-tour .station-place.trail-panel{min-height:76px;padding-left:71px}
.station-tour .deck-open{
  position:absolute;left:6px;top:50%;transform:translateY(-50%);width:56px;height:68px;
  display:flex;align-items:end;justify-content:center;padding:0 0 3px;
  background:transparent;font-size:12px;letter-spacing:.03em;border-color:#7deedc85
}
.station-tour .deck-open:hover{background:#52a4b620}
.station-tour .deck-open:active{background:#52a4b64d}
.station-tour [data-end] .deck-open{height:46px;align-items:center;padding:0}
.station-tour .deck-brief{
  --edge:#40637b;--gold:#ffda86;--sea:#8df3de;
  position:fixed;inset:0;margin:auto;box-sizing:border-box;padding:0;
  pointer-events:auto;color:#ecf8ff;background:#091c2d;
  width:min(660px,100dvw - 22px);max-width:none;max-height:calc(100dvh - 18px);
  border:1px solid var(--edge);border-radius:16px;overflow:auto;
  font:550 14px/1.42 system-ui,sans-serif;box-shadow:0 15px 65px #020b17b3
}
.deck-brief::backdrop{background:#04172592}
.deck-brief header{display:flex;align-items:center;gap:12px;background:#17384d;padding:6px 10px 6px 15px}
.deck-brief header strong{font-size:17px;letter-spacing:.06em}
.deck-brief header span{color:var(--sea);font-variant-numeric:tabular-nums}
.deck-brief button{
  min-height:44px;min-width:44px;background:#102e44;color:#ecf8ff;font:inherit;
  border:1px solid var(--edge);border-radius:9px;cursor:pointer;touch-action:manipulation
}
.deck-brief header button{margin-left:auto;padding:0 12px}
.deck-brief :is(button,input):focus-visible{outline:2px solid #fff0a5;outline-offset:-3px}
.deck-brief .db-body{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,1fr);gap:14px;padding:12px}
.deck-brief .db-stops{align-self:center;display:grid;grid-template-columns:34% minmax(0,1fr);align-items:center;gap:4px}
#viewer .deck-brief .db-stops canvas{
  display:block;position:static;inset:auto;transform:none;margin:0;pointer-events:none;
  border:0;width:100%;height:auto;max-height:240px;object-fit:contain
}
.deck-brief .db-list{display:grid;gap:5px}
.deck-brief .db-list button{display:flex;align-items:center;gap:6px;padding:4px 8px;font-size:14px}
.deck-brief .db-list button span{display:grid;place-items:center;width:21px;height:21px;background:#a3c5db;color:#071e2a;border-radius:50%;font-size:13px}
.deck-brief .db-list button strong{white-space:nowrap}
.deck-brief .db-list small{margin-left:auto;font-weight:500;color:#b6cede;font-size:12px;white-space:nowrap}
.deck-brief .db-list button[data-done] span{background:var(--sea)}
.deck-brief .db-list button[data-done] small{color:var(--sea)}
.deck-brief .db-list button[aria-pressed=true]{border-color:var(--gold);background:#42372a;color:var(--gold)}
.deck-brief .db-list button[aria-pressed=true] span{background:var(--gold)}
.deck-brief .db-info{display:flex;flex-direction:column;gap:7px;justify-content:center;min-width:0}
.deck-brief .db-where{color:var(--gold);font-size:15px}
.deck-brief p{margin:0}
.deck-brief .db-rule{color:#e8f7fd}
.deck-brief .db-log{
  flex:auto;display:flex;flex-direction:column;justify-content:safe center;
  max-height:152px;overflow:auto;background:#122c40;border:1px solid #26455c;
  border-radius:8px;color:#cfe6f3;padding:7px 10px;font-size:13px;overscroll-behavior:contain
}
.deck-brief .db-log b{color:var(--sea);margin-right:3px}
.deck-brief .db-log p+p{margin-top:6px;padding-top:6px;border-top:1px dashed var(--edge)}
.deck-brief input{
  box-sizing:border-box;min-height:44px;width:100%;padding:3px 9px;background:#0a2336;
  color:white;font:500 16px system-ui;border:1px solid var(--edge);border-radius:8px
}
.deck-brief input::placeholder{font-size:13px;color:#afc9da}
.deck-brief .db-go{background:var(--sea);border-color:transparent;color:#0a2633;font-weight:760}
@media(max-width:559px) and (min-height:451px){
  .deck-brief .db-body{grid-template-columns:1fr;gap:9px;padding:9px}
  .deck-brief .db-stops{grid-template-columns:minmax(75px,35%) minmax(0,1fr)}
  .deck-brief .db-info{gap:5px}
  .deck-brief .db-log{max-height:clamp(59px,100dvh - 496px,142px)}
}
@media(max-width:365px),(max-height:450px){
  .station-tour .deck-brief{width:min(660px,100dvw - 12px);max-height:calc(100dvh - 10px);font-size:13px}
  .deck-brief header{padding:2px 6px 2px 10px;gap:7px}
  .deck-brief header strong{font-size:15px}
  .deck-brief .db-body{gap:7px;padding:6px}
  .deck-brief .db-list{gap:3px}
  .deck-brief .db-list button{font-size:13px;padding:3px 5px;gap:5px}
  .deck-brief .db-info{gap:4px}
  .deck-brief .db-where{font-size:14px}
  .deck-brief .db-log{max-height:clamp(65px,100dvh - 222px,142px);padding:4px 7px;line-height:1.35}
  .deck-brief .db-log p+p{margin-top:3px;padding-top:3px}
  .deck-brief[data-point=air] .db-log,.deck-brief[data-point=observation] .db-log{
    max-height:clamp(62px,100dvh - 244px,142px)
  }
}
/* Two readings can add three lines. Keep the memo and the boarding
   action side by side instead of pushing the last button below the dialog. */
@media (max-width:365px) and (min-height:451px){
  .deck-brief .db-info{display:grid;grid-template-columns:minmax(0,1fr) auto}
  .deck-brief :is(.db-where,.db-rule,.db-log){grid-column:1/-1}
  .deck-brief input::placeholder{font-size:13px}
  .deck-brief .db-go{padding-inline:10px}
}
@media(max-width:519px) and (max-height:450px){
  .deck-brief .db-body{grid-template-columns:1fr}
}
`;
