'use strict';
const stableName=h=>typeof h.trainer==='string'?h.trainer:h.trainer?.name||h.stableContext?.trainer?.name||'厩舎未確認';
const stableAffiliation=h=>h.trainerAffiliation||h.trainer?.affiliation||h.stableContext?.trainer?.affiliation||'';
const stableLabel=h=>stableName(h)+(stableAffiliation(h)?'（'+stableAffiliation(h)+'）':'');
const hasStable=h=>!!(h.trainer||h.stableContext);
let PAIR_RESULTS=null;
async function loadPairResults(){
 try{
  const response=await fetch(assetURL('pair-results.json','20261227-52week-1'));
  if(!response.ok)throw new Error('pair results');
  const data=await response.json();
  if(data.schemaVersion!==1||data.periodDays!==364||!data.editions)throw new Error('pair results schema');
  PAIR_RESULTS=data.editions;
 }catch{PAIR_RESULTS=null;}
}
const pairEdition=r=>r?.overseas?rollingStatsFor(r):PAIR_RESULTS?.[DATA.date];
const supplementalPairTrainer=(h,r)=>pairEdition()?.supplementalTrainers?.[key(r)+'-'+h.number];
function trainerForRunner(h,r){
 const name=hasStable(h)?stableName(h):supplementalPairTrainer(h,r);
 return name==='厩舎未確認'?null:name;
}
function pairSupplementalTrainerHTML(h,r){
 if(hasStable(h))return '';
 const trainer=supplementalPairTrainer(h,r);
 return trainer?`<span class="trainer">厩舎 ${esc(trainer)}${leadingRankHTML('trainer',trainer)}${leadingFinishRatesHTML('trainer',trainer)}</span>`:'';
}
function rollingPairCounts(h,r){
 const trainer=trainerForRunner(h,r);
 const counts=pairEdition(r)?.byTrainer?.[leadingNameKey(trainer)]?.[leadingNameKey(h.jockey)];
 if(!Array.isArray(counts)||counts.length!==4||!counts.every(n=>Number.isSafeInteger(n)&&n>=0)||counts[1]+counts[2]+counts[3]>counts[0])return null;
 const [starts,wins,seconds,thirds]=counts;
 return {starts,wins,seconds,thirds};
}
function pairScope(h,r){
 const trainer=trainerForRunner(h,r);
 return pairEdition(r)?.pairScopes?.[leadingNameKey(trainer)]?.[leadingNameKey(h.jockey)]||'香港';
}
function pairFinishRatesHTML(h,r){
 if(!trainerForRunner(h,r))return '';
 const stats=rollingPairCounts(h,r);
 const window=r?.overseas?pairScope(h,r)+'52週':'直近52週';
 const label=stats?.starts?`コンビ（${window}・${stats.starts}走）`:`コンビ（${window}）`;
 let rates;
 if(!stats)rates='<span class="pair-finish-rates">成績未確認</span>';
 else if(stats.starts===0)rates='<span class="pair-finish-rates">期間内の出走なし</span>';
 else{
  const title=`1着${stats.wins}回 · 2着${stats.seconds}回 · 3着${stats.thirds}回`;
  rates=`<span class="pair-finish-rates" title="${esc(title)}">${rollingRateSpans(stats)}</span>`;
 }
 return `<span class="pair-results"><span class="pair-results-label">${esc(label)}</span>${rates}</span>`;
}
function pairResultsNoteHTML(r){
 const edition=pairEdition(r);
 if(!edition)return '<p class="leading-note pair-results-note">52週間のコンビ成績は未確認です。</p>';
 if(r?.overseas)return `<p class="leading-note pair-results-note">${esc(edition.pairScopeText||'コンビ欄は香港競馬で同じ騎手と厩舎で出走した成績です。')}</p>`;
 const day=edition.latestDay;
 const progress=edition.coverageStatus==='partialLatestDay'&&day
  ? ` 騎手・厩舎・コンビとも、${esc(day.date)}は${esc(day.confirmedResults)}/${esc(day.scheduledResults)}レースの確定結果を反映（${esc(day.checkedAt.slice(11,16))} JST時点）。`
  : '';
 return `<p class="leading-note pair-results-note">コンビ欄は同じ騎手と厩舎で出走した成績です（${esc(edition.start)}〜${esc(edition.end)}、平地・障害合算）。${progress}</p>`;
}
function renderStableDetail(h,r){
 const trainer=trainerForRunner(h,r);
 if(!trainer)return '';
 const name=hasStable(h)?stableLabel(h):trainer;
 const person=rollingPerson('trainer',trainer,r),condition=rollingRaceCondition(r),pair=rollingPairCounts(h,r);
 const pairCoverage=r.overseas?pairScope(h,r):'';
 const pairRows=[rollingTableRow(r.overseas?pairCoverage+' 全体':'全体（平地・障害合算）',pair,'trainer')];
 const stats=rollingStatsFor(r);
 const combo=stats?.pairConditions?.[leadingNameKey(trainer)]?.[leadingNameKey(h.jockey)];
 if(pair&&stats?.pairConditions&&(!r.overseas||combo)){
  const byDiscipline=combo?.byDiscipline??{};
  pairRows.push(rollingTableRow(condition.disciplineLabel,byDiscipline[condition.discipline]??zeroRollingCounts,'trainer'));
  if(condition.discipline==='flat'&&(!r.overseas||combo?.bySurfaceDistance)){
   const [from,to,label]=rollingDistanceBand(r.distance);
   const distances=combo?.bySurfaceDistance??{};
   const slice=rollingDistanceSlice({bySurfaceDistance:distances},condition.surface,from,to);
   pairRows.push(rollingTableRow(`${condition.surfaceLabel} ${label}`,slice,'trainer'));
  }
 }
 const pairTable=rollingResultsTable('条件','trainer',pairRows);
 const booking=DATA.statisticsWindow?.kind==='rolling52Weeks'?h.stableContext?.intent?.observedSignals:null;
 const leaders=booking?.mostUsedJockeys??[];
 const bookingScope=booking?.scope||condition.disciplineLabel;
 const bookingComparison=booking?.scope?'同じ集計範囲':'同種別';
 const bookingText=leaders.length?`<p class="stable-limit">${esc(bookingScope)}の52週で最多起用 ${esc(leaders.join('・'))}（各${booking.mostUsedStarts}走）。今回の騎手は${bookingComparison}で${booking.pairStarts}走${booking.usageRank?`、厩舎内の起用数${booking.usageRank}位`:''}。</p>`:'';
 const pairHeading=r.overseas?'今回の騎手との'+pairCoverage+'52週成績':'今回の騎手との52週間の成績';
 return `<section class="stable-analysis"><div class="stable-heading"><h4>${esc(name)}${leadingRankHTML('trainer',trainer,r)} <span>厩舎成績</span></h4></div>${rollingConditionTable('trainer',person,condition,r)}<div class="stable-conditions"><h5>${esc(pairHeading)}</h5>${pairTable}</div>${bookingText}<p class="stable-limit">${esc(rollingPeriod(r))}。管理馬・騎手・競走条件を含む実績です。</p></section>`;
}
function straightPositionLabel(h){const s=h.straightForecast;if(h.scratched)return withdrawalKind(h);return s?.pendingReason||!s||s.position==='不明'?'配置保留':s.position+'・'+s.lane;}
function straightBrief(h){
 const s=h.straightForecast;if(!s)return '位置の根拠は未確認';if(h.scratched)return withdrawalFull(h)+'のため配置しません';if(s.pendingReason)return s.pendingReason;
 const parts=[s.historyTrend?'近走の最終コーナー：'+s.historyTrend+'寄り':null,Number.isInteger(s.sameJockeyRuns)?'今回騎手との実走：'+s.sameJockeyRuns+'走'+(s.inferredJockeyIdentity?'（略記からの推定を含む）':''):null];
 return parts.filter(Boolean).join(' ／ ');
}
function straightHistoryTable(s){
 const runs=Array.isArray(s.horseHistory)?s.horseHistory:[];
 if(!runs.length)return `<p>${esc(s.historyBasis||'比較できる実戦の通過順はありません。')}</p>`;
 return `<div class="table-wrap straight-history"><table><thead><tr><th scope="col">日付・条件</th><th scope="col">通過順</th><th scope="col">騎手</th></tr></thead><tbody>${runs.map(x=>`<tr><td>${esc(x.date)}<small>${esc(x.venue)} ${esc(x.distance)}m${esc(x.surface)} · ${esc(x.fieldSize)}頭</small></td><td>${esc((x.corners||[]).join('→'))}</td><td>${esc(x.jockey||'未確認')}${x.sameJockey?'<small>'+(x.jockeyIdentityInferred?'今回と同じ騎手（略記から推定）':'今回と同じ騎手')+'</small>':''}</td></tr>`).join('')}</tbody></table></div>`;
}
function straightEvidenceBody(h,r){
 const s=h.straightForecast;if(!s)return '';
 return `<p class="position-scenario">${esc(s.scenario)}</p><div class="position-evidence-block"><h5>近走の通過順</h5>${straightHistoryTable(s)}</div><dl class="position-reasons"><div><dt>今回の騎手との照合</dt><dd>${riderHistoryText(h)}</dd></div><div><dt>騎手と厩舎の52週成績</dt><dd>${pairFinishRatesHTML(h,r)||'成績未確認'}</dd></div><div><dt>内外の根拠</dt><dd>${esc(s.laneBasis)}</dd></div><div><dt>展開が変わる場合</dt><dd>${esc(s.alternative)}</dd></div></dl>`;
}
function renderStraightRoster(r){
 if(!r.runners.some(h=>h.straightForecast))return '';
 return `<section class="position-evidence"><div class="position-heading"><h3>全頭の直線入口予測と根拠</h3><span>馬番順 · 開くと近走と起用の根拠</span></div><p class="position-note">通過順、今回の騎手との実走、同条件の騎手成績、厩舎の起用実績を照合しています。内外は進路の仮説です。</p><div class="position-list">${[...r.runners].sort((a,b)=>a.number-b.number).map(h=>`<details class="position-card" data-horse-number="${h.number}"><summary><span class="position-horse"><b>${h.number}</b><strong>${esc(h.name)}</strong> <small>${esc(sexAge(h))}</small></span><span class="position-location">${esc(straightPositionLabel(h))}<small>確信度 ${esc(h.straightForecast?.confidence||'保留')}</small></span><span class="position-brief">${esc(straightBrief(h))}</span></summary><div class="position-body">${straightEvidenceBody(h,r)}</div></details>`).join('')}</div></section>`;
}
function renderHorseStraight(h,r){
 const s=h.straightForecast;if(!s)return '';
 return `<section class="horse-straight"><div class="position-heading"><h4>直線入口 ${esc(straightPositionLabel(h))}</h4><span>確信度 ${esc(s.confidence||'保留')}</span></div><p>${esc(straightBrief(h))}</p><details><summary>位置取り・進路の根拠と別展開</summary>${straightEvidenceBody(h,r)}</details></section>`;
}
function stableMethodHTML(){
 return '<p><strong>厩舎と騎手</strong> コンビ成績は出走時に記録された厩舎と騎手の組み合わせで集計しています。保存済みの予想で使った厩舎・起用の評価は、開催版ごとの再評価データに記録しています。</p>';
}
function straightMethodHTML(){
 return '<p><strong>直線入口の推定</strong> 過去の通過順・今回のコース形状・枠順・想定する隊列から、位置と進路の見立てを作成しています。</p>';
}
function stableCoverageText(){
 const trainers=new Set(DATA.races.filter(r=>!r.overseas).flatMap(r=>r.runners.map(h=>trainerForRunner(h,r))).filter(Boolean).map(leadingNameKey));
 return ROLLING_STATS?`出走予定馬を担当する厩舎${trainers.size}名の52週成績。${rollingPeriod()}。`:'52週の厩舎成績は未確認です。';
}
