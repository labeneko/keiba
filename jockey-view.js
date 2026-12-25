'use strict';
const riderNumber=value=>Number.isFinite(value)?value.toFixed(2):'—';
function riderHistoryText(h){
  const history=h.riderHistory;if(!history)return '過去の騎乗比較は未確認です。';
  const previous=history.previous;
  const change=history.comparison==='same'?`前走から継続${previous?.date?'（'+esc(previous.date)+'）':''}。`:history.comparison==='changed'?`騎手変更：${esc(previous?.name)}${previous?.date?'（'+esc(previous.date)+'）':''} → ${esc(h.jockey)}。`:'比較できる過去走がありません。';
  const p=history.partnership;
  return `${change}${p?` 資料の過去最大4走で、この馬に${p.rides}回騎乗・${p.wins}勝・3着以内${p.top3}回。`:''} ${(history.comparison==='no_history'||!p?.rides)?'記録がないことは、今回が初騎乗であることを意味しません。':''}${history.scope?`<span class="rider-scope">確認範囲：${esc(history.scope)}</span>`:''}`;
}
function renderRiderContext(h){
  const c=h.riderContext;
  if(!c)return '';
  return `<section class="rider-context"><div class="rider-context-heading"><h4>予想時の騎手・起用評価</h4><span>${esc(c.headline)}</span></div><p>保存済みの予想で適用した補正は、勝ち切り ${riderNumber(c.winFactor)}倍、2・3着 ${riderNumber(c.placeFactor)}倍です。</p><p>作成時の根拠は下部の「再評価データを保存（JSON）」で参照できます。</p></section>`;
}
function renderJockeyDetail(h,r){
  const person=rollingPerson('jockey',h.jockey,r);
  const condition=rollingRaceCondition(r);
  return `<section class="rider-analysis"><div class="rider-heading"><h4>${esc(h.jockey)}${leadingRankHTML('jockey',h.jockey,r)} <span>騎手成績</span></h4><span>斤量 ${h.weight}kg</span></div><p class="rider-history">${riderHistoryText(h)}</p>${rollingConditionTable('jockey',person,condition,r)}<p class="rider-note">${esc(rollingPeriod(r))}。成績には騎乗馬の能力や依頼の影響も含まれます。</p></section>`;
}
function riderCoverageText(){
  const riders=new Set(DATA.races.filter(r=>!r.overseas).flatMap(r=>r.runners.map(h=>leadingNameKey(h.jockey))));
  return ROLLING_STATS?`出走騎手${riders.size}名の52週成績。${rollingPeriod()}。`:'52週の騎手成績は未確認です。';
}
function renderJockeyTable(){
  const names=new Map(DATA.races.filter(r=>!r.overseas).flatMap(r=>r.runners.map(h=>[leadingNameKey(h.jockey),h.jockey.replace(/^[★☆▲△◇]\s*/, '')])));
  const sorted=[...names.values()].sort((a,b)=>(rollingPerson('jockey',a)?.rank??Infinity)-(rollingPerson('jockey',b)?.rank??Infinity)||a.localeCompare(b,'ja'));
  const rows=sorted.map(name=>rollingTableRow(`${esc(name)}${leadingRankHTML('jockey',name)}`,rollingPerson('jockey',name)?.total,'jockey'));
  return `<h3>出走騎手${sorted.length}名の52週成績</h3><p>${esc(rollingPeriod())}。平地・障害合算。</p>${rollingResultsTable('騎手','jockey',rows,'rider-table')}<div class="source-links">${rollingSourceLinks()}</div>`;
}
function jockeyMethodHTML(){
  return '<p><strong>騎手成績</strong> 集計表の率は52週間の実績です。過去の騎乗馬や依頼の影響も含みます。保存済みの予想で使った騎手・起用の評価は、開催版ごとの再評価データに記録しています。</p>';
}
