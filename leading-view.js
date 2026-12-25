'use strict';
const leadingNameKey=name=>String(name??'').normalize('NFKC').replace(/[\s★☆▲△◇]/g,'');
const zeroRollingCounts=Object.freeze({starts:0,wins:0,seconds:0,thirds:0});
const rollingStatsFor=r=>r?.overseas?OVERSEAS_DATA?.statistics:ROLLING_STATS;
const rollingPeriod=r=>{
  const stats=rollingStatsFor(r);
  return stats?`${stats.start}〜${stats.end}`:'';
};

async function loadRollingStats(date){
  try{
    const response=await fetch(assetURL(`rolling-52w/${date}.json`,'20261207-1'));
    if(!response.ok)return null;
    const data=await response.json();
    return data.schemaVersion===1&&data.periodDays===364&&data.date===date&&data.jockeys&&data.trainers?data:null;
  }catch{return null;}
}
function rollingPerson(kind,name,r){
  const stats=rollingStatsFor(r);
  const group=kind==='jockey'?stats?.jockeys:stats?.trainers;
  return group?.[leadingNameKey(name)];
}
function rollingSlice(person,field,key){
  const group=person?.[field];
  return group?group[key]??zeroRollingCounts:null;
}
function rollingRate(starts,count){
  if(!Number.isSafeInteger(starts)||starts<=0||!Number.isSafeInteger(count)||count<0||count>starts)return '—';
  const n=BigInt(starts),tenths=(2000n*BigInt(count)+n)/(2n*n);
  return `${tenths/10n}.${tenths%10n}%`;
}
function rollingRates(stats){
  const {starts,wins,seconds,thirds}=stats??{};
  return [wins,wins+seconds,wins+seconds+thirds].map(n=>rollingRate(starts,n));
}
function rollingRateSpans(stats){
  const [win,top2,top3]=rollingRates(stats);
  return `<span>勝率 ${win}</span> <span>連対率 ${top2}</span> <span>3着内率 ${top3}</span>`;
}
function rollingStartsText(stats,kind){
  return Number.isSafeInteger(stats?.starts)?`${stats.starts.toLocaleString('ja-JP')}${kind==='jockey'?'鞍':'走'}`:'未確認';
}
function leadingRankHTML(kind,name,r){
  const person=rollingPerson(kind,name,r),rank=person?.rank;
  const ranked=Number.isInteger(rank)&&rank>0;
  const status=ranked?'ranked':person?.total?.starts===0?'no-starts':'unknown';
  const tier=!ranked?'missing':rank<=3?'top3':rank<=10?'top10':rank<=50?'standard':rank<=100?'rank51to100':'rank101plus';
  const jurisdiction=r?.overseas?(person?.scope||rollingStatsFor(r)?.label||'香港'):'JRA';
  const window=person?.windowLabel||'52週';
  const prefix=r?.overseas?jurisdiction+' ':'';
  const text=ranked?`${prefix}${window}${rank}位`:status==='no-starts'?`${prefix}期間内出走なし`:`${prefix}${window}順位未確認`;
  const label=r?.overseas
    ?`${name}。${jurisdiction}の${kind==='jockey'?'騎手':'調教師'}成績。${text}。${rollingPeriod(r)}`
    :`${name}。直近52週間のJRA${kind==='jockey'?'騎手':'調教師'}順位。${text}。${rollingPeriod()}`;
  return `<span class="leading-rank${ranked?'':' leading-rank-missing'}" data-kind="${kind}" data-status="${status}" data-tier="${tier}" title="${esc(label)}" aria-label="${esc(label)}">${esc(text)}</span>`;
}
function leadingFinishRatesHTML(kind,name,r){
  const person=rollingPerson(kind,name,r),stats=person?.total;
  const starts=rollingStartsText(stats,kind);
  const prefix=r?.overseas?(person?.scope||rollingStatsFor(r)?.label||'香港')+' ':'';
  const count=`<span class="individual-window-starts" data-kind="${kind}">${esc(prefix+(person?.windowLabel||'52週'))} ${starts}</span>`;
  if(!stats||stats.starts===0)return count;
  const title=`1着${stats.wins}回 · 2着${stats.seconds}回 · 3着${stats.thirds}回`;
  return `${count}<span class="leading-finish-rates" title="${esc(title)}">${rollingRateSpans(stats)}</span>`;
}
function rollingSourceLinks(r){
  if(r?.overseas){
    return (rollingStatsFor(r)?.sources||[]).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(' ');
  }
  if(!ROLLING_STATS)return '';
  const years=new Set([ROLLING_STATS.start.slice(0,4),ROLLING_STATS.end.slice(0,4)]);
  return [...years].map(year=>`<a href="https://www.jra.go.jp/datafile/seiseki/report/${esc(year)}.html" target="_blank" rel="noopener">JRA ${esc(year)}年競走成績</a>`).join(' ');
}
function leadingContextHTML(r){
  if(r?.overseas){
    const stats=rollingStatsFor(r);
    if(!stats)return '<p class="leading-note">騎手・厩舎の集計は未確認です。</p>';
    return `<p class="leading-note">${esc(stats.scopeText)} ${rollingSourceLinks(r)}</p>`;
  }
  if(!ROLLING_STATS)return '<p class="leading-note">直近52週間の騎手・厩舎成績を読み込めませんでした。</p>';
  return `<p class="leading-note">順位・出走数・勝率・連対率・3着内率は、開催日前日までの直近52週間（${esc(rollingPeriod())}）のJRA成績です。順位は平地・障害を合わせた出走者を対象に、${esc(ROLLING_STATS.rankingLabel)}。 ${rollingSourceLinks()}</p>
    <div class="leading-legend" role="group" aria-label="52週順位の色分け">
      <span>52週順位の色</span>
      <span class="leading-rank" data-kind="legend" data-tier="top3">1〜3位</span>
      <span class="leading-rank" data-kind="legend" data-tier="top10">4〜10位</span>
      <span class="leading-legend-base"><span class="leading-rank" data-kind="jockey" data-tier="standard">騎手</span><span class="leading-rank" data-kind="trainer" data-tier="standard">厩舎</span>11〜50位</span>
      <span class="leading-rank" data-kind="legend" data-tier="rank51to100">51〜100位</span>
      <span class="leading-rank" data-kind="legend" data-tier="rank101plus">101位以下</span>
      <span class="leading-rank leading-rank-missing" data-kind="legend" data-tier="missing">出走なし・未確認</span>
    </div>`;
}

const rollingVenueIds={'札幌':'sapporo','函館':'hakodate','福島':'fukushima','新潟':'niigata','東京':'tokyo','中山':'nakayama','中京':'chukyo','京都':'kyoto','阪神':'hanshin','小倉':'kokura','シャティン':'shatin'};
function rollingRaceCondition(r){
  const jump=String(r.course).includes('障害');
  const surface=jump?'jump':String(r.course).includes('ダート')?'dirt':'turf';
  return {discipline:jump?'jump':'flat',disciplineLabel:jump?'障害':'平地',surface,surfaceLabel:{jump:'障害',dirt:'ダート',turf:'芝'}[surface],venue:rollingVenueIds[r.venue]};
}
function rollingTableRow(label,stats,kind){
  const rates=rollingRates(stats);
  const finishes=stats?`${stats.wins}–${stats.seconds}–${stats.thirds}`:'—';
  return `<tr><th scope="row">${label}</th><td>${rollingStartsText(stats,kind)}</td><td>${finishes}</td>${rates.map(rate=>`<td>${rate}</td>`).join('')}</tr>`;
}
function rollingResultsTable(label,kind,rows,className=''){
  return `<div class="table-wrap"><table class="${className}"><thead><tr><th scope="col">${label}</th><th scope="col">${kind==='jockey'?'騎乗':'出走'}</th><th scope="col">1–2–3着</th><th scope="col">勝率</th><th scope="col">連対率</th><th scope="col">3着内率</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
}
function rollingDistanceBand(distance){
  if(distance<=1400)return [0,1400,'1400m以下'];
  if(distance<=1800)return [1500,1800,'1500〜1800m'];
  if(distance<=2200)return [1900,2200,'1900〜2200m'];
  return [2300,Infinity,'2300m以上'];
}
function rollingDistanceSlice(person,surface,from,to){
  if(!person?.bySurfaceDistance)return null;
  const total={...zeroRollingCounts};
  for(const [distance,counts] of Object.entries(person.bySurfaceDistance[surface]??{})){
    if(+distance>=from&&+distance<=to)for(const name of Object.keys(total))total[name]+=counts[name];
  }
  return total;
}
function rollingConditionTable(kind,person,condition,r){
  const {discipline,disciplineLabel,surface,surfaceLabel,venue}=condition;
  if(r.overseas){
    const scope=person?.scope||rollingStatsFor(r)?.label||'香港';
    const rows=[[scope+' 全体',person?.total]];
    if(person?.scope!=='JRA'&&person?.byVenueDiscipline){
      rows.push([r.venue,person.byVenueDiscipline[venue]?.flat??zeroRollingCounts]);
      if(person.courseDistance)rows.push([r.venue+' '+r.distance+'m（'+person.courseDistanceLabel+'）',person.courseDistance[r.distance]??zeroRollingCounts]);
    }
    return `<div class="${kind==='jockey'?'rider':'stable'}-conditions"><h5>${esc(person?.windowLabel||'52週')}の成績</h5>${rollingResultsTable('集計範囲',kind,rows.map(([label,stats])=>rollingTableRow(esc(label),stats,kind)))}</div>`;
  }
  const here=person?.byVenueDiscipline?person.byVenueDiscipline[venue]?.[discipline]??zeroRollingCounts:null;
  const rows=[['全体（平地・障害合算）',person?.total], [disciplineLabel,rollingSlice(person,'byDiscipline',discipline)], [`${r.venue}（${disciplineLabel}）`,here]];
  if(discipline==='flat'){
    const [from,to,label]=rollingDistanceBand(r.distance);
    rows.push([surfaceLabel,rollingSlice(person,'bySurface',surface)], [`${surfaceLabel} ${label}`,rollingDistanceSlice(person,surface,from,to)], [`${surfaceLabel} ${r.distance}m`,rollingDistanceSlice(person,surface,r.distance,r.distance)]);
  }
  return `<div class="${kind==='jockey'?'rider':'stable'}-conditions"><h5>直近52週間の条件別成績</h5>${rollingResultsTable('条件',kind,rows.map(([label,stats])=>rollingTableRow(esc(label),stats,kind)))}</div>`;
}
