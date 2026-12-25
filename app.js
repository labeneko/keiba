'use strict';
let DATA,COURSE_DATA,ROLLING_STATS,OVERSEAS_DATA,EDITIONS=[],currentEdition,currentVenue='東京',selectedId,currentSort='probability',editionLoad=0;
const EDITION_CACHE=new Map();
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=p=>p==null?'—':(100*p).toFixed(1)+'%';
const odds=n=>Number.isFinite(n)?n.toFixed(1):'—';
const placeOdds=h=>h.scratched?'—':`${odds(h.forecastPlaceOdds?.low)}〜${odds(h.forecastPlaceOdds?.high)}`;
const ordinaryMinimum=h=>!h.scratched&&[h.forecastWinOdds,h.forecastPlaceOdds?.low,h.forecastPlaceOdds?.high].some(n=>n===1);
const key=r=>r.venue+'-'+r.number;
function withdrawalKind(h){return h.status==='除外'?'除外':'取消';}
function withdrawalFull(h){return withdrawalKind(h)==='除外'?'競走除外':'出走取消';}
function withdrawalKinds(r){return [...new Set(r.runners.filter(h=>h.scratched).map(withdrawalKind))].join('・');}
const sexAge=h=>['牡','牝','せん'].includes(h.sex)&&Number.isInteger(h.age)?`${h.sex}${h.age}歳`:'性齢未確認';
const byOdds=(a,b)=>Number(!!a.scratched)-Number(!!b.scratched)||(a.forecastWinOdds??Infinity)-(b.forecastWinOdds??Infinity)||b.winProbability-a.winProbability||a.number-b.number;
const past=r=>new Date(r.overseas?r.analysisCreatedAt:DATA.preparedAt)>=new Date(DATA.date+'T'+r.time+':00+09:00');
const raceStart=r=>Date.parse(DATA.date+'T'+r.time+':00+09:00');
const started=r=>Date.now()>=raceStart(r);
const jstDate=(now=Date.now())=>new Date(now+9*60*60*1000).toISOString().slice(0,10);
const dayShort=date=>/^\d{4}-\d{2}-\d{2}$/.test(String(date))?`${Number(date.slice(5,7))}/${Number(date.slice(8,10))}`:String(date||'未確認');
const dayLong=date=>new Date(date+'T00:00:00+09:00').toLocaleDateString('ja-JP',{timeZone:'Asia/Tokyo',year:'numeric',month:'long',day:'numeric',weekday:'long'});
function hashRace(){try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}}
function defaultEdition(editions,now=Date.now()){
  const ordered=[...editions].sort((a,b)=>a.date.localeCompare(b.date));
  return ordered.find(e=>Date.parse(e.lastStartAt||e.date+'T23:59:59+09:00')>now)||ordered[ordered.length-1];
}
function requestedEdition(editions,now=Date.now()){
  const date=new URL(location.href).searchParams.get('date'),explicit=editions.find(e=>e.date===date);
  if(explicit)return explicit;
  if(!date&&/^(東京|京都|福島)-\d{1,2}$/.test(hashRace())){
    const legacy=editions.find(e=>e.date==='2026-11-14');if(legacy)return legacy;
  }
  return defaultEdition(editions,now);
}
function editionURL(date,race=''){
  const url=new URL(location.href);url.searchParams.set('date',date);url.hash=race?encodeURIComponent(race):'';return url.pathname+url.search+url.hash;
}
function assetURL(path,revision){const url=new URL(path,location.href);url.searchParams.set('v',revision);return url.href;}
function editionAsset(field){return currentEdition?.[field]||({dataPath:'data.json',auditPath:'input-audit.json',coursePath:'course-data.json'}[field]);}
function publicationDisclosure(){return DATA.date==='2026-11-14'
  ? '初版は市場オッズを使用していたため撤回し、許可した事実項目だけで再構築した版です。初版の市場情報・点数・買い目・展開文は再構築に流用していません。主担当に初版の閲覧記憶が残ることまでは取り消せません。'
  : (DATA.stableModel?'出馬表・過去の競走成績・騎手成績・厩舎と騎手の起用実績から評価しています。':'出馬表・過去の競走成績・騎手成績から評価しています。')+'現在と過去の市場オッズ・人気・投票額は分析入力に使用していません。';}
function forecastSnapshotText(){
  const lines=DATA.factSnapshot?.match(/[^。]+。?/g)||[];
  return lines.filter(line=>!line.includes('年間')&&!/^(騎手・厩舎は|騎手は|直近は|前回の昼時点の集計)/.test(line)).join('')||'各開催版の出典・資料の範囲をご確認ください。';
}
async function loadOverseasEdition(entry){
  if(!entry.overseasPath)return null;
  try{
    const response=await fetch(assetURL(entry.overseasPath,entry.overseasRevision||entry.date));
    if(!response.ok)return null;
    const extra=await response.json();
    return extra.date===entry.date&&extra.schemaVersion===1&&extra.races?.length&&extra.courseData?extra:null;
  }catch{return null;}
}
function addOverseasRaces(data,course,extra){
  if(!extra)return {data,course};
  return {
    data:{...data,races:[...data.races,...extra.races]},
    course:{...course,venues:{...course.venues,...extra.courseData.venues},races:[...course.races,...extra.courseData.races]},
  };
}
function raceSourcesText(r){
  if(r.overseas)return `${asJST(r.analysisCreatedAt)} JSTに出馬表と計算を確認。${r.sourceNote||''}`;
  return `馬の基礎評価：${asJST(DATA.originalEvaluationAt)} JST。騎手資料改訂：${asJST(DATA.riderRevisedAt)} JST。総合評価改訂：${asJST(DATA.contextRevisedAt)} JST。評価確定：${asJST(DATA.preparedAt)} JST。オッズ計算：${asJST(DATA.oddsForecastAt)} JST。現在・過去のオッズと人気は新しい分析入力から除外。`;
}
function renderEditionHeader(){
  const date=DATA.date,count=DATA.races.length,horses=DATA.races.reduce((n,r)=>n+r.fieldSize,0),venues=[...new Set(DATA.races.map(r=>r.venue))];
  $('#editionDate').textContent=dayLong(date);$('#editionVenues').textContent=venues.join('・');
  const racing=OVERSEAS_DATA?'中央競馬・香港国際競走':'中央競馬';
  $('#editionHeading').textContent=(date===jstDate()?'今日':`${Number(date.slice(5,7))}月${Number(date.slice(8,10))}日`)+'の'+racing+'、';
  $('#editionRaceCount').textContent=count;$('#editionHorseCount').textContent=horses.toLocaleString();
  $('#dateStamp').innerHTML=`${Number(date.slice(5,7))}<span> / </span>${Number(date.slice(8,10))}<small>${new Date(date+'T00:00:00+09:00').toLocaleDateString('en-US',{timeZone:'Asia/Tokyo',weekday:'long'}).toUpperCase()}</small>`;
  $('#editionTime').textContent=asJST(DATA.oddsForecastAt)+' JST '+(DATA.stableModel?'馬・騎手・厩舎・起用を評価':'馬・騎手・起用を評価');
  $('#editionSnapshot').textContent=forecastSnapshotText();
  if(OVERSEAS_DATA){
    $('#editionTime').textContent=`中央 ${asJST(DATA.oddsForecastAt)} JST ／ 香港 ${asJST(OVERSEAS_DATA.preparedAt)} JST`;
    $('#editionSnapshot').textContent+=` 香港国際競走は${asJST(OVERSEAS_DATA.preparedAt)} JST時点の分析です。`;
  }
  $('#analysisNotice').textContent=publicationDisclosure()+' 予想オッズはモデル確率から仮定した投票比率による計算値で、実売オッズの予測精度は未検証です。';
  $('#methodProvenance').textContent=publicationDisclosure();
  $('#methodContextHeading').textContent=DATA.stableModel?'馬・騎手・厩舎・起用を合わせて評価':'馬・騎手・起用を合わせて評価';
  $('#methodInputScope').textContent=DATA.stableModel?'出馬表の馬名・性齢・騎手・斤量・厩舎、過去最大4走の競走成績と通過順、公開時点の騎手・厩舎実績を照合。現在と過去の市場オッズ・人気・投票額は入力から除外しています。':'元の出馬表から、当日の条件、馬番、馬名、騎手、斤量、過去最大4走の競走成績を抽出。現在と過去のオッズ・人気、前回の評価・指名・展開文を入力から除きました。';
  const searchLabel=(DATA.stableModel||pairEdition()?.supplementalTrainers)?'馬名・騎手・厩舎・レース名を検索':'馬名・騎手・レース名を検索';$('#search').setAttribute('placeholder',searchLabel);$('#search').setAttribute('aria-label',searchLabel);
  $('#footerEdition').textContent='RACE NOTES / '+date.replaceAll('-','.');
  $('#calendarLink').href=DATA.calendarUrl||`https://own.jra.jp/keiba/calendar${date.slice(0,4)}/${date.slice(0,4)}/${date.slice(5,7)}/${date.slice(5,7)+date.slice(8,10)}.html`;
  $('#editionSelect').value=date;
  $('#methodVersion').textContent='INDEPENDENT ODDS FORECAST / VERSION '+(DATA.version.match(/v(\d+)$/)?.[1]||'—');
  document.title=`全${count}レースの予想オッズ｜${date.replaceAll('-','.')} レースノート`;
  document.querySelector('meta[name="description"]')?.setAttribute('content',`${dayLong(date)}の${racing}${count}レース・全${horses}頭の単勝と複勝予想オッズ。市場オッズ・人気を入力に使わず、騎手の起用と今回条件を評価。20％控除済み。`);
  for(const button of document.querySelectorAll('[data-venue]')){
    const venue=button.dataset.venue,n=venue==='all'?count:DATA.races.filter(r=>r.venue===venue).length;
    button.querySelector('small').textContent=n;button.hidden=n===0;
  }
}
async function loadEdition(entry){
  if(!entry)throw new Error('edition');const request=++editionLoad;
  $('#editionSelect').value=entry.date;$('#editionSelect').disabled=true;$('#editionError').hidden=true;
  try{
    let content=EDITION_CACHE.get(entry.date);
    if(!content){
      const revision=entry.revision||entry.date;
      const [dataResponse,courseResponse,rollingStats,extra]=await Promise.all([
        fetch(assetURL(entry.dataPath,revision)),fetch(assetURL(entry.coursePath,revision)),
        loadRollingStats(entry.date),loadOverseasEdition(entry),
      ]);
      if(!dataResponse.ok||!courseResponse.ok)throw new Error('data');
      const [data,course]=await Promise.all([dataResponse.json(),courseResponse.json()]);
      if(!['independent-odds-v6','independent-odds-v7'].includes(data.version)||data.date!==entry.date||course.date!==entry.date)throw new Error('edition mismatch');
      content={...addOverseasRaces(data,course,extra),rollingStats,extra};
      if(extra||!entry.overseasPath)EDITION_CACHE.set(entry.date,content);
    }
    if(request!==editionLoad)return false;
    DATA=content.data;COURSE_DATA=content.course;ROLLING_STATS=content.rollingStats;OVERSEAS_DATA=content.extra;currentEdition=entry;
    if(entry.overseasPath&&!OVERSEAS_DATA){
      $('#editionError').textContent='香港国際競走のデータを読み込めませんでした。ページを再読み込みすると再試行します。';
      $('#editionError').hidden=false;
    }
    const initial=initialRace();selectedId=key(initial);currentVenue=initial.venue;$('#search').value='';
    renderEditionHeader();renderMethod();update();return true;
  }catch(error){
    if(request===editionLoad){$('#editionError').textContent=`${dayShort(entry.date)}のデータを読み込めませんでした。ページを再読み込みしてください。`;$('#editionError').hidden=false;if(DATA)$('#editionSelect').value=DATA.date;}
    return false;
  }finally{if(request===editionLoad)$('#editionSelect').disabled=false;}
}
function defaultRace(races,now=Date.now()){
  const ordered=[...races].sort((a,b)=>raceStart(a)-raceStart(b));
  return ordered.find(r=>raceStart(r)>now)||ordered[ordered.length-1];
}
function initialRace(){
  return DATA.races.find(r=>key(r)===hashRace())||defaultRace(DATA.races);
}
function renderScheduleStatus(){
  const races=DATA.races.filter(r=>currentVenue==='all'||r.venue===currentVenue);
  const now=Date.now(),next=defaultRace(races,now);
  $('#scheduleStatus').textContent=next&&raceStart(next)>now
    ? `次の発走予定：${next.venue} ${next.number}R · ${next.time}（日本時間）`
    : `${currentVenue==='all'?'掲載日':currentVenue}の発走予定時刻はすべて経過しています。`;
}
const asJST=s=>new Date(s).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const cleanName=n=>String(n??'').normalize('NFKC').replace(/\s/g,'');
const labels={ability:'能力',time:'時計',suitability:'条件',pace:'展開'};
const horseWeightPct=k=>((DATA.horseModel?.weights?.[k]??0)*100).toLocaleString('ja-JP',{maximumFractionDigits:2})+'%';
function label(r){return `<span class="race-status ${past(r)?'past':''}">${past(r)?'改訂評価は発走後':'改訂評価は発走前'}</span>`;}
function renderNav(){const races=DATA.races.filter(r=>r.venue===currentVenue);$('#venueName').textContent=currentVenue;$('#raceList').innerHTML=races.map(r=>`<button class="race-button ${past(r)?'past':''}" data-race="${key(r)}" aria-current="${key(r)===selectedId}"><span class="rn">${r.number}<small>R</small></span><span><span class="time">${r.time}${past(r)?' · 参考':''}</span><span class="title">${esc(r.name)}</span><span class="sub">${esc(r.course)} ${r.distance.toLocaleString()}m · ${r.fieldSize}頭</span></span></button>`).join('');}
function renderStraight(r){const map=typeof renderCourseMap==='function'?renderCourseMap({...r,date:DATA.date},COURSE_DATA):'<p class="tiny-note">実コース図を読み込めませんでした。直線の見立ては下記をご覧ください。</p>';return `<div class="straight">${map}<p class="straight-text">${esc(r.straightAnalysis)}</p>${renderStraightRoster(r)}</div>`;}
function renderRunnerRows(r){const list=[...r.runners].sort(currentSort==='number'?(a,b)=>a.number-b.number:currentSort==='place'?(a,b)=>Number(!!a.scratched)-Number(!!b.scratched)||(a.forecastPlaceOdds?.low??Infinity)-(b.forecastPlaceOdds?.low??Infinity)||(a.forecastPlaceOdds?.high??Infinity)-(b.forecastPlaceOdds?.high??Infinity)||byOdds(a,b):byOdds);return list.map(h=>`<tr><td>${h.number}</td><td><span class="horse-name">${esc(h.name)}${h.scratched?'（'+withdrawalKind(h)+'）':''}</span> <span class="horse-sex-age">${esc(sexAge(h))}</span><span class="jockey">${esc(h.jockey)}${leadingRankHTML('jockey',h.jockey,r)} · ${h.weight}kg${r.overseas?' · ゲート'+esc(h.draw):''} · ${esc(h.style??'不明')}${leadingFinishRatesHTML('jockey',h.jockey,r)}</span>${hasStable(h)?`<span class="trainer">厩舎 ${esc(stableLabel(h))}${leadingRankHTML('trainer',stableName(h),r)}${leadingFinishRatesHTML('trainer',stableName(h),r)}</span>`:''}${pairSupplementalTrainerHTML(h,r)}${pairFinishRatesHTML(h,r)}<span class="rider-verdict-mobile">${esc(h.riderContext?.headline||'資料確認中')}</span></td><td class="forecast">${odds(h.forecastWinOdds)}<small>倍</small></td><td class="forecast place-forecast">${placeOdds(h)}<small>倍</small></td><td>${h.scratched?'—':pct(h.winProbability)}</td><td>${h.scratched?'—':pct(h.placeProbability)}</td><td class="rider-verdict">${esc(h.riderContext?.headline||'資料確認中')}</td></tr>`).join('');}
function forecastDetail(h){if(h.scratched)return `<div class="forecast-detail"><strong>${withdrawalFull(h)}</strong><p>予想オッズ・投票比率・全頭確率の計算から除外しています。</p></div>`;const f=h.forecastPlaceOdds;const partners=ns=>ns?.length?ns.map(n=>n+'番').join('・'):'—';return `<div class="forecast-detail"><div class="horse-odds"><span>予想単勝 <strong>${odds(h.forecastWinOdds)}<small>倍</small></strong></span><span>予想複勝（下限〜上限） <strong>${placeOdds(h)}<small>倍</small></strong></span></div>${ordinaryMinimum(h)?'<p class="tiny-note">1.0倍は通常払戻の計算値。プラス10上乗せは対象外です。</p>':''}<p>モデル勝率 ${pct(h.winProbability)} ／ モデル複勝確率 ${pct(h.placeProbability)}。仮定した投票比率は単勝 ${pct(h.assumedWinShare)} ／ 複勝 ${pct(h.assumedPlaceShare)} で、モデル確率から配分しています。</p><p>複勝圏内の相手を全${f.combinations.toLocaleString()}組総当たりで計算。下限 ${odds(f.low)}倍の相手：${partners(f.lowWith)} ／ 上限 ${odds(f.high)}倍の相手：${partners(f.highWith)}。同じ倍率となる組み合わせはほかにもあり得ます。</p></div>`;}
function scoreBlock(h){return `<div class="score-reasons">${Object.keys(labels).map(k=>`<p><span class="label">${labels[k]}</span>${esc(h.scoreReasons?.[k]||'確認できた資料の範囲で評価。')}</p>`).join('')}</div><details class="horse-base-detail"><summary>馬の基礎評価・数値の内訳</summary><p class="tiny-note">近走の比較を計算へ写すための基礎値です。騎手・起用は今回の条件と近走の騎手を別に照合し、勝ち切りと2・3着で補正します。</p><div class="score-grid">${Object.keys(labels).map(k=>`<div><span>${labels[k]} <small>基礎内 ${horseWeightPct(k)}</small></span><strong>${h.scores[k].toFixed(1)}</strong><div class="score-bar"><i style="width:${(h.scores[k]*10).toFixed(2)}%"></i></div></div>`).join('')}</div><p class="tiny-note">各項目10点満点。馬の基礎値 ${Number.isFinite(h.horseBaseScore)?h.horseBaseScore.toFixed(2):'—'}。同じ近走から得た時計・着差などは互いに関連するため、独立した効果の合計ではありません。</p></details>`;}
function horseDetail(h,r,index){const tags=[h.style,h.lane&&h.lane!=='不明'?h.lane+'想定':null].filter(Boolean).join(' / ');return `<details class="horse-analysis" ${index<3?'open':''}><summary><span><span class="num">${h.number}</span><strong>${esc(h.name)}${h.scratched?"（"+withdrawalKind(h)+"）":""}</strong> <span class="horse-sex-age">${esc(sexAge(h))}</span><span class="tags">${esc(tags)}</span></span></summary><div class="content">${forecastDetail(h)}<p>${esc(h.assessment)}</p>${renderRiderContext(h)}${renderStableDetail(h,r)}${renderHorseStraight(h,r)}${scoreBlock(h)}${renderJockeyDetail(h,r)}<p><span class="label">近走・血統の根拠</span>${esc(h.evidence||'実戦の近走資料なし。')}</p><p class="risk"><span class="label">留意点</span>${esc(h.risks||'当日の馬体重、馬場傾向、パドックは未反映。')}</p></div></details>`;}
function renderDetail(){const r=DATA.races.find(x=>key(x)===selectedId);if(!r)return;const sorted=[...r.runners].sort(byOdds);$('#detail').innerHTML=`<div class="race-heading"><div><p class="eyebrow">${r.venue} ${r.number}R · ${r.time} 発走 ${label(r)}</p><h2>${esc(r.name)}</h2><div class="race-meta"><span>${esc(r.course)} ${r.distance.toLocaleString()}m</span><span>${r.fieldSize}頭${r.runners.length>r.fieldSize?`（${withdrawalKinds(r)}${r.runners.length-r.fieldSize}頭を除く）`:""}</span><span>取得時の馬場：${esc(r.going||'未確認')}</span><span>能力評価の確信度：${esc(r.confidence||'低')}</span></div></div><div class="race-number">${String(r.number).padStart(2,'0')}<small>R</small></div></div><div class="section-label"><h3>全${r.fieldSize}頭の予想オッズ${r.runners.length>r.fieldSize?"・"+withdrawalKinds(r)+"馬併記":""}</h3><label class="table-options">並び順 <select id="sort"><option value="probability" ${currentSort==='probability'?'selected':''}>予想単勝</option><option value="place" ${currentSort==='place'?'selected':''}>予想複勝の下限</option><option value="number" ${currentSort==='number'?'selected':''}>馬番</option></select></label></div><p class="odds-assumption"><strong>単勝・複勝とも控除率20％（払戻率80％）を反映済み。</strong>モデル確率から投票比率を仮定し、JRAの払戻式で計算。実際の投票総額・投票比率は未取得で、実売オッズを再現する精度は検証していません。</p>${leadingContextHTML(r)}${pairResultsNoteHTML(r)}<div class="table-wrap"><table class="runner-table"><thead><tr><th scope="col">馬番</th><th scope="col">馬名・性齢 / 騎手・斤量・厩舎</th><th scope="col">予想単勝<br>倍</th><th scope="col">予想複勝<br>下限〜上限・倍</th><th scope="col">モデル勝率</th><th scope="col">モデル複勝確率</th><th scope="col">騎手・起用の評価</th></tr></thead><tbody>${renderRunnerRows(r)}</tbody></table></div><p class="tiny-note">複勝は${r.placeSlots}着以内。同時に複勝圏へ入る相手を全組み合わせ計算した最小〜最大値です。統計的な予測区間ではありません。出走予定馬のモデル勝率合計100%、複勝確率合計${r.placeSlots*100}%。丸めにより表示合計はわずかに異なります。</p>${r.runners.some(ordinaryMinimum)?'<p class="tiny-note">1.0倍は通常払戻の計算値。プラス10上乗せは対象外です。</p>':''}<div class="section-label"><h3>展開の見立て <span class="pace-badge">${esc(r.pace)}</span></h3><span>通過位置からの推定</span></div><div class="flow-box"><p class="overview-text">${esc(r.paceAnalysis)}</p></div>${renderStraight(r)}${r.alternativeScenario?`<p class="alternative"><strong>展開が変わる場合</strong> ${esc(r.alternativeScenario)}</p>`:''}<div class="section-label"><h3>各馬の総合評価と根拠</h3><span>馬名の行で開閉</span></div>${sorted.map((h,i)=>horseDetail(h,r,i)).join('')}<div class="caveats"><strong>このレースの留意点</strong><ul>${(r.caveats||[]).map(s=>`<li>${esc(s)}</li>`).join('')}${past(r)?'<li>騎手・起用を含めた改訂評価の確定は発走時刻後です。今回のレース結果を入力にしていませんが、発走前に公表した評価の実績には含められません。</li>':''}${r.overseas?'':'<li>'+esc(forecastSnapshotText())+'</li>'}</ul></div><div class="sources"><strong>出典・資料の範囲</strong><p>${esc(raceSourcesText(r))}</p><div class="source-links">${r.sourceUrls.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)} ↗</a>`).join('')}<a href="https://www.jra.go.jp/faq/pop03/1_17.html" target="_blank" rel="noopener">JRA 払戻金の計算方法 ↗</a></div></div>`;$('#sort').addEventListener('change',e=>{currentSort=e.target.value;$('.runner-table tbody').innerHTML=renderRunnerRows(r);});}
function renderOverview(query=''){const q=cleanName(query).toLowerCase();$('#overview').innerHTML='<div class="overview-grid">'+[...new Set(DATA.races.map(r=>r.venue))].map(v=>{const races=DATA.races.filter(r=>r.venue===v&&(!q||cleanName([r.name,r.venue+r.number+'R',...r.runners.map(h=>h.name+' '+h.jockey+' '+(trainerForRunner(h,r)??''))].join(' ')).toLowerCase().includes(q)));return `<div class="overview-col"><h2>${v} <small>${races.length}レース</small></h2>${races.map(r=>`<button class="overview-card" data-race="${key(r)}"><div class="o-head"><span>${r.number}R · ${r.time}</span><span>${past(r)?'改訂評価は発走後':started(r)?'発走時刻経過':'発走前'}</span></div><h3>${esc(r.name)}${r.debut?' · 参考推定':''}</h3><p class="o-order">予想単勝順・上位3頭</p>${r.runners.filter(h=>!h.scratched).sort(byOdds).slice(0,3).map(h=>`<p class="o-runner"><strong>${h.number} ${esc(h.name)} <span class="horse-sex-age">${esc(sexAge(h))}</span></strong><span class="o-odds">単 ${odds(h.forecastWinOdds)}倍 / 複 ${placeOdds(h)}倍</span></p>`).join('')}<span class="o-all">全${r.fieldSize}頭の予想オッズ${r.runners.length>r.fieldSize?"・"+withdrawalKinds(r)+"馬併記":""}を見る →</span></button>`).join('')}${!races.length?'<p class="empty">該当レースはありません。</p>':''}</div>`;}).join('')+'</div>';}
function update(){renderScheduleStatus();const overview=currentVenue==='all'||$('#search').value.trim();$('#workspace').hidden=!!overview;$('#overview').hidden=!overview;document.querySelectorAll('[data-venue]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.venue===currentVenue));if(overview)renderOverview($('#search').value.trim());else{renderNav();renderDetail();}}
function navigate(id,scroll=false){const r=DATA.races.find(x=>key(x)===id);if(!r)return;selectedId=id;currentVenue=r.venue;$('#search').value='';history.replaceState(null,'',editionURL(DATA.date,id));update();if(scroll&&innerWidth<=740)$('#detail').scrollIntoView({behavior:'smooth',block:'start'});}
function renderMethod(){
  $('#modelDetails').innerHTML=`<p><strong>馬の基礎評価：</strong>B = （能力×40 + 時計×25 + 条件適性×20 + 展開×10）÷95。近走のレース水準・時計・着差・斤量・位置取りを比較した各馬の評価を出発点にします。原則0.5点刻みで、資料がない項目は5点です。</p><p><strong>馬・騎手・起用を合わせた評価：</strong>作成時に確認した騎手の成績を、平地と障害、芝とダート、距離帯、競馬場で分けて評価しました。さらに近走の騎手、継続／乗替、同馬での実績、今回必要な位置取りを合わせ、勝ち切りと2・3着への残りやすさを別に補正しました。騎手に一律の比率を割り当てる方式は使用していません。</p><p><strong>起用から読み取ること：</strong>騎手の観測成績には技能だけでなく、依頼される馬の質や陣営の期待が表れている可能性があります。この関連も評価材料にします。ただし、誰が第一候補だったか、依頼を断ったか、その理由は確認できません。同じレースの別馬に前走騎手が乗る場合も、確認できた配置と選択経緯の推測を分けます。</p><p><strong>勝率と複勝確率：</strong>馬の基礎値を exp(B / T) で強さへ換算し、騎手・起用の勝ち切り補正を掛けて1着確率を正規化します。Tは通常1.35、2歳未勝利1.50、障害1.75、新馬2.00。2・3着は別の補正を掛けた強さを使い、先に入着した馬を除いて順に配分します。全順序を列挙し、発売開始時8頭以上なら3着以内、5〜7頭なら2着以内を合算します。</p>${DATA.statisticsWindow?.kind==='rolling52Weeks'?'<p><strong>直近52週の成績</strong> 開催日前日までの52週から騎手・厩舎・コンビを評価し、このうち最新28日の成績を近況の補正に使います。平地と障害を分け、騎手は芝・ダート、距離帯、会場の成績を照合します。コンビ補正には同条件の実績を使い、対象馬自身の走りを除いています。</p>':'<p><strong>52週成績の読み方</strong> 出走数・順位・着順別の率は、各開催日前日までの52週間を集計した表示用の統計です。予想オッズは各開催版の作成時に確定した値です。</p>'}${jockeyMethodHTML()}${stableMethodHTML()}${straightMethodHTML()}<p><strong>投票比率の仮定：</strong>単勝投票比率 sᵢ はモデル勝率 pᵢ、複勝投票比率はモデル複勝確率 qᵢ ÷ 全頭の q の合計です。能力と投票の関係を学習・校正したモデルではありません。実際の投票額・投票比率、現在・過去の市場オッズ・人気は入力していません。</p><p><strong>予想オッズの計算：</strong>同着なし、控除率20％（払戻率80％）として、的中馬集合 W と頭数 k に対し、馬 i の倍率を 0.8 × {sᵢ + (1 − Σⱼ∈W sⱼ) ÷ k} ÷ sᵢ で計算し、0.1倍未満を切り捨てます。単勝は k = 1。複勝は相手を全組み合わせ列挙し、最小値と最大値を掲載します。<a href="https://www.jra.go.jp/kouza/plus10/" target="_blank" rel="noopener">JRAプラス10の公式説明 ↗</a></p><p><strong>数値の意味：</strong>予想オッズは仮定した投票比率による計算値です。複勝の幅は同時に入着する相手による変動幅で、予測誤差の信頼区間ではありません。将来の投票比率の変化、同着、掲載後の取消、特別払戻率、JRAプラス10は対象外です。通常の最低払戻を1.0倍とし、投票総額に依存するプラス10の上乗せは仮定していません。実売オッズの予測精度は未検証です。</p><p><strong>分離と検証：</strong>${esc(publicationDisclosure())}</p><p class="source-links"><a href="${esc(editionAsset('dataPath'))}" download="jra-independent-${DATA.date.replaceAll('-','')}.json">再評価データを保存（JSON）</a><a href="${esc(editionAsset('auditPath'))}" target="_blank">使用した項目と入力ハッシュ</a><a href="${esc(editionAsset('coursePath'))}" target="_blank">コース寸法・使用コース・出典</a></p>`;
  $('#weightDescription').textContent='馬のレース水準・時計・斤量・脚質・展開を基礎に、今回の騎手の条件別実績、起用と乗替、過去の騎手との違いを合わせて評価します。根拠は各馬に記載しています。';
  if(OVERSEAS_DATA){
    const link=esc(currentEdition.overseasPath);
    $('#modelDetails').innerHTML+=`<p><strong>香港国際競走</strong> ${esc(OVERSEAS_DATA.methodNote)} <a href="${link}" download="hong-kong-20261213.json">香港国際競走の出馬表・予想・集計を保存（JSON）</a></p>`;
  }
  $('#jockeyTable').innerHTML=renderJockeyTable();$('#riderCoverage').textContent=riderCoverageText();
  $('#stableCoverage').textContent=stableCoverageText();$('#stableCoverage').hidden=!ROLLING_STATS;
  if(DATA.stableModel)$('#weightDescription').textContent='馬の近走と今回条件を基礎に、騎手の条件別成績・継続や乗替、厩舎と騎手の組み合わせ、直近の起用傾向を総合して評価します。直線入口は近走の通過順と今回の相手関係も照合します。';
}
async function init(){
  try{
    const [response]=await Promise.all([fetch('editions.json',{cache:'no-store'}),loadPairResults()]);if(!response.ok)throw new Error('editions');
    const manifest=await response.json();EDITIONS=manifest.editions;
    if(!Array.isArray(EDITIONS)||!EDITIONS.length||EDITIONS.some(e=>!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||!e.dataPath||!e.auditPath||!e.coursePath))throw new Error('manifest');
    EDITIONS.sort((a,b)=>a.date.localeCompare(b.date));
    $('#editionSelect').innerHTML=EDITIONS.map(e=>`<option value="${esc(e.date)}">${esc(dayLong(e.date))}</option>`).join('');
    await loadEdition(requestedEdition(EDITIONS));
    $('#editionSelect').addEventListener('change',async event=>{
      const entry=EDITIONS.find(e=>e.date===event.target.value);if(!entry)return;
      history.pushState(null,'',editionURL(entry.date));await loadEdition(entry);
    });
    document.addEventListener('click',e=>{const b=e.target.closest('[data-race]');if(DATA&&b)navigate(b.dataset.race,true);});
    document.querySelectorAll('[data-venue]').forEach(b=>b.addEventListener('click',()=>{
      if(!DATA)return;currentVenue=b.dataset.venue;$('#search').value='';
      if(currentVenue!=='all')selectedId=key(defaultRace(DATA.races.filter(r=>r.venue===currentVenue)));
      history.replaceState(null,'',editionURL(DATA.date));update();
    }));
    $('#search').addEventListener('input',()=>{if(DATA)update();});
    window.addEventListener('popstate',()=>loadEdition(requestedEdition(EDITIONS)));
  }catch(error){$('#detail').innerHTML='<p class="empty">開催日のデータを読み込めませんでした。ページを再読み込みしてください。</p>';}
}
init();
