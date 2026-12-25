(function(){
"use strict";
const COURSE_FACTS = {"東京":{"id":"tokyo","direction":"left","directionLabel":"左回り","turfRail":"B","railOffsetM":3,"babaUrl":"https://www.jra.go.jp/keiba/baba/index.html","dimensions":{"turf":{"straightM":525.9,"lapM":2101.9,"widthM":[28,38],"totalRiseM":2.7},"dirt":{"straightM":501.6,"lapM":1899,"widthM":[25,25],"totalRiseM":2.5},"jump":{"straightM":null,"lapM":1674.7,"widthM":[25,25],"totalRiseM":3.4,"finishSurface":"turf"}},"slope":"芝直線は残り460〜300mで上り（高低差2m）。ダート直線の上りは高低差2.4m。","imageSize":[568,386],"geometry":{"turf":{"path":"M399 279 C470 279 520 232 530 178 C543 116 489 59 422 58 L142 58 C68 58 26 114 26 184 C26 242 58 282 112 282 L399 279 Z","finish":[399,279],"straightEntry":[112,282],"straightPath":"M112 282 L399 279"},"dirt":{"path":"M399 262 C458 262 481 218 481 171 C481 119 441 77 391 77 L142 77 C77 77 43 123 43 186 C43 232 71 263 114 263 L399 262 Z","finish":[399,262],"straightEntry":[114,263],"straightPath":"M114 263 L399 262"},"jump":{"path":"M399 243 C443 243 459 203 459 168 C459 125 433 96 390 96 L142 93 C90 92 60 134 60 186 C60 220 80 247 112 247 L399 243 Z","finish":null,"straightEntry":null,"straightPath":null}},"chutes":[{"surface":"turf","path":"M538 238 L538 159 L476 112","distanceM":2000},{"surface":"turf","path":"M534 156 L471 113","distanceM":1800},{"surface":"dirt","path":"M485 86 L442 79","distanceM":1600}],"jumpNote":"障害3110mは芝で決勝。専用障害コースの形状のみ確認。最終周の芝コースへの接続点・実測直線長はこの調査では未確認。平地の525.9mを障害の直線距離として表示しない。","sourceUrl":"https://www.jra.go.jp/facilities/race/tokyo/course/","mapImageUrl":"https://www.jra.go.jp/facilities/race/tokyo/course/img/pic_course_heimenzu.gif","mapImageLocal":"tokyo-official-map.png","railDate":"2026-11-14","babaWeeklyAsOf":"2026-11-14T08:00:00+09:00","straightDirection":"left-to-right","insideOnStraight":"top","outsideOnStraight":"bottom","geometryMethod":"JRA公式平面図を目視参照した手描きの概形。元画像と同じ座標系。縮尺・曲率・コース幅・柵移動量は正確な測量を表さない。","markerMethod":"各馬の前後・内外は予測を概略位置に変換するための表示座標。実測位置・着順・馬間距離ではない。"},"京都":{"id":"kyoto","direction":"right","directionLabel":"右回り","turfRail":"B","railOffsetM":{"straight":4,"curve":3},"babaUrl":"https://www.jra.go.jp/keiba/baba/index2.html","dimensions":{"turf-inner":{"straightM":323.4,"lapM":1802.2,"widthM":[24,35],"totalRiseM":3.1},"turf-outer":{"straightM":398.7,"lapM":1913.6,"widthM":[21,35],"totalRiseM":4.3},"dirt":{"straightM":329.1,"lapM":1607.6,"widthM":[25,25],"totalRiseM":3.0}},"slope":"向正面から3コーナーへ上り、4コーナーへ下る。最後の直線は平坦。","imageSize":[571,306],"geometry":{"turf-outer":{"path":"M280 205 L231 205 C187 205 163 177 163 138 C163 101 187 78 225 70 L456 23 C504 13 533 37 538 88 C546 138 530 181 491 205 L280 205 Z","finish":[280,205],"straightEntry":[491,205],"straightPath":"M491 205 L280 205"},"turf-inner":{"path":"M280 205 L231 205 C187 205 163 177 163 138 C163 101 187 78 225 70 L431 30 C485 20 512 63 515 111 C518 161 490 202 434 205 L280 205 Z","finish":[280,205],"straightEntry":[434,205],"straightPath":"M434 205 L280 205"},"dirt":{"path":"M280 195 L234 195 C195 195 176 172 176 140 C176 108 192 90 229 82 L431 42 C480 33 501 71 504 114 C508 158 484 193 439 195 L280 195 Z","finish":[280,195],"straightEntry":[439,195],"straightPath":"M439 195 L280 195"}},"chutes":[{"surface":"turf","path":"M22 103 L225 70","distanceM":1800},{"surface":"turf","path":"M113 88 L225 70","distanceM":1600},{"surface":"dirt","path":"M145 99 L229 82","distanceM":1400}],"routeNote":"内外回りは3コーナーで分岐し4コーナーで合流。今回4・8R1800m、11R1600m、12R1400mは外回り、5・10R2000mは内回り（既存出馬表のcourse欄に基づく）。距離だけで1400/1600/2000の内外を判定しない。","sourceUrl":"https://www.jra.go.jp/facilities/race/kyoto/course/","mapImageUrl":"https://www.jra.go.jp/facilities/race/kyoto/course/img/pic_course_heimenzu.gif","mapImageLocal":"kyoto-official-map.png","railDate":"2026-11-14","babaWeeklyAsOf":"2026-11-14T08:00:00+09:00","straightDirection":"right-to-left","insideOnStraight":"top","outsideOnStraight":"bottom","geometryMethod":"JRA公式平面図を目視参照した手描きの概形。元画像と同じ座標系。縮尺・曲率・コース幅・柵移動量は正確な測量を表さない。","markerMethod":"各馬の前後・内外は予測を概略位置に変換するための表示座標。実測位置・着順・馬間距離ではない。"},"福島":{"id":"fukushima","direction":"right","directionLabel":"右回り","turfRail":"A","railOffsetM":0,"babaUrl":"https://www.jra.go.jp/keiba/baba/index3.html","dimensions":{"turf":{"straightM":292.0,"lapM":1600,"widthM":[25,27],"totalRiseM":1.9},"dirt":{"straightM":295.7,"lapM":1444.6,"widthM":[20,25],"totalRiseM":2.1}},"slope":"芝は4コーナーから残り170m付近まで下り、残り170〜50m付近で高低差1.2mの上り。3・4コーナーはスパイラルカーブ。","imageSize":[571,355],"geometry":{"turf":{"path":"M207 274 L139 274 C67 274 30 229 30 169 C30 99 81 50 151 50 L387 50 C466 50 531 104 531 168 C531 232 489 274 421 274 L207 274 Z","finish":[207,274],"straightEntry":[421,274],"straightPath":"M421 274 L207 274"},"dirt":{"path":"M207 256 L141 256 C78 256 48 222 48 169 C48 112 87 76 146 76 L358 76 C382 76 374 64 391 71 C465 83 512 116 512 168 C512 221 480 256 419 256 L207 256 Z","finish":[207,256],"straightEntry":[419,256],"straightPath":"M419 256 L207 256"}},"chutes":[{"surface":"turf","path":"M25 50 L151 50","distanceM":1200},{"surface":"dirt","path":"M31 77 L146 76","distanceM":1150},{"surface":"turf","path":"M548 274 L421 274","distanceM":2000}],"sourceUrl":"https://www.jra.go.jp/facilities/race/fukushima/course/","mapImageUrl":"https://www.jra.go.jp/facilities/race/fukushima/course/img/pic_course_heimenzu.gif?version=202407","mapImageLocal":"fukushima-official-map.png","railDate":"2026-11-14","babaWeeklyAsOf":"2026-11-14T08:00:00+09:00","straightDirection":"right-to-left","insideOnStraight":"top","outsideOnStraight":"bottom","geometryMethod":"JRA公式平面図を目視参照した手描きの概形。元画像と同じ座標系。縮尺・曲率・コース幅・柵移動量は正確な測量を表さない。","markerMethod":"各馬の前後・内外は予測を概略位置に変換するための表示座標。実測位置・着順・馬間距離ではない。"}};
const XML = s => String(s ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ROUTES = {
 'tokyo:turf':[[27,177],[25,244],[65,282],[112,282],[162,281.5]],
 'tokyo:dirt':[[43,176],[42,233],[74,263],[114,263],[164,263]],
 'kyoto:turf-outer':[[539,100],[542,153],[525,205],[491,205],[425,205]],
 'kyoto:turf-inner':[[514,109],[517,166],[488,204],[434,205],[368,205]],
 'kyoto:dirt':[[503,110],[509,160],[483,195],[439,195],[373,195]],
 'fukushima:turf':[[530,163],[535,224],[485,274],[421,274],[350,274]],
 'fukushima:dirt':[[512,165],[515,216],[473,256],[419,256],[350,256]]
};
function curvePoints(control) {
 const [a,b,c,d,e]=control, pts=[];
 for(let i=0;i<=60;i++){const t=i/60,u=1-t;pts.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]);}
 let sum=0; const ss=[0]; for(let i=1;i<pts.length;i++){sum+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);ss.push(sum)}
 const entry=sum; pts.push(e);ss.push(sum+Math.hypot(e[0]-d[0],e[1]-d[1]));
 return {pts,ss,entry};
}
function pointAt(p,s) {
 s=Math.max(.1,Math.min(p.ss.at(-1)-.1,s));let i=1;while(p.ss[i]<s)i++;
 const a=p.pts[i-1],b=p.pts[i],t=(s-p.ss[i-1])/(p.ss[i]-p.ss[i-1]);const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 return {x:a[0]+t*(b[0]-a[0]),y:a[1]+t*(b[1]-a[1]),dx:(b[0]-a[0])/len,dy:(b[1]-a[1])/len};
}
function offsetPath(p,offset,sign) {
 // Measure spacing on each curved row, since inner rows are shorter than the centre line.
 const pts=p.ss.map(s=>{const at=pointAt(p,s);return [at.x+sign*at.dy*offset,at.y-sign*at.dx*offset]});
 const ss=[0];for(let i=1;i<pts.length;i++)ss.push(ss[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
 return {pts,ss,entry:ss[ss.length-2]};
}
function routeKey(r){return /障害/.test(r.course)?'jump':/ダート/.test(r.course)?'dirt':['京都','中山','阪神'].includes(r.venue)?(/外/.test(r.course)?'turf-outer':'turf-inner'):'turf'}
function sexAge(h){return ['牡','牝','せん'].includes(h.sex)&&Number.isInteger(h.age)?`${h.sex}${h.age}歳`:'性齢未確認'}
function withdrawalKind(h){return h.status==='除外'?'除外':'取消';}
function markerTitle(h){return `${h.number} ${h.name}（${sexAge(h)}）：${h.position}・${h.lane}を仮定`;}
function jumpFinishSurface(r,f){if(r.obstacleFinishSurface)return r.obstacleFinishSurface;const terminal=String(r.course||'').match(/(?:→|⇒)\s*(芝|ダート|ダ)\s*$/);if(terminal)return terminal[1]==='芝'?'turf':'dirt';if(/障害.*芝/.test(r.course))return 'turf';if(/障害.*ダ/.test(r.course))return 'dirt';return f.dimensions.jump?.finishSurface||null;}
function factNarrative(f,key,r){
 if(key==='jump'){const finish=jumpFinishSurface(r,f);return `障害${r.distance}m${finish?'は'+(finish==='turf'?'芝':'ダート')+'で決勝':'の決勝走路は未確認'}。専用障害コースと平地コースは別の走路です。最終周の合流点と障害競走の実測直線長は未確認のため、直線入口への馬番配置は行いません。`;}
 const d=f.dimensions[key];
 if(f.factNarratives?.[key])return f.factNarratives[key]+(/2周/.test(r.course)?' この3600mは内回り2周で、位置図は最終周の直線入口です。':'');
 if(f.id==='tokyo')return `左回り・${key==='dirt'?'ダート':'芝'+f.turfRail+'コース'}。直線${d.straightM}mと直線の上り坂を通る形。${key==='dirt'?'直線の上りは高低差2.4m。':'残り460〜300mで約2m上る。'}`;
 if(f.id==='kyoto')return `右回り・${key==='dirt'?'ダート':key==='turf-inner'?'芝内回り'+f.turfRail+'コース':'芝外回り'+f.turfRail+'コース'}。3コーナーから4コーナーへ下り、平坦な直線${d.straightM}mへ。${key==='turf-inner'?'外回りより直線が75.3m短い設定です。':key==='turf-outer'?'内回りとは3・4コーナーの経路が異なります。':''}`;
 return `右回り・${key==='dirt'?'ダート':'芝'+f.turfRail+'コース'}、直線${d.straightM.toFixed(1)}m。3・4コーナーはスパイラルカーブ。${key==='dirt'?'全体の高低差2.1m。':'残り170〜50m付近で約1.2m上ります。'}`;
}
function inferenceNarrative(f,key,known,r){
 if(r.debut)return '新馬戦は実戦の通過順がなく、今回の資料から直線入口の隊列を置く根拠が足りません。コース形状だけを表示します。';
 if(key==='jump')return '障害の飛越と最終周の走路接続が位置取りに影響します。平地と同じコーナー通過モデルは適用せず、下記の展開文章を参考にしてください。';
 if(!known.length)return '通過順・脚質から位置を置く材料が不足しているため、馬番の配置は保留しています。';
 const nums=arr=>arr.map(h=>h.number).join('・');
 const outer=known.filter(h=>h.lane==='外'),rear=known.filter(h=>h.position==='後方'),front=known.filter(h=>h.position==='先頭'||h.position==='前方');
 let text=f.inferenceNarratives?.[key]||f.inferenceNarratives?.default||(f.id==='tokyo'?'長い直線を残すので、後方組も直線に入ってから進出する想定です。ただし上り坂で伸び続ける必要があります。':f.id==='kyoto'?(key==='turf-outer'?'外回りの下りで勢いを付け、内回りより長い直線で追う形を想定します。':'下りから短めの直線へ向くため、後方組は4コーナーから動く必要がある想定です。'):'直線が短いため、後方組は曲線区間から位置を上げる必要がある想定です。ゴール前の上りも残ります。');
 if(outer.length)text+=` 外を回る仮定の${nums(outer)}番は、進路を取りやすい一方でコーナーの距離損を見込みます。`;
 if(front.length && rear.length)text+=` ${nums(front)}番の前方組に対し、${nums(rear)}番は後方から追う配置です。`;
 return text;
}
function overview(f,key,id,r,selected){
 const jump=key==='jump';const active=jump?'jump':key;const course=f.geometry[active];
 let layers='';for(const [k,g]of Object.entries(f.geometry)){
  if(k==='jump'&&!jump)continue;
  const color=k==='jump'?'#c4d2e2':k==='dirt'?'#e5c69e':'#c9d9bf';
  layers+=`<path d="${g.path}" fill="none" stroke="${color}" stroke-width="${k==='dirt'?12:17}" stroke-linejoin="round"/>`;
 }
 const selectedTrack=course?`<path d="${course.path}" fill="none" stroke="#2b665c" stroke-width="4.5"/>`:'';
 const straight=!jump?`<path d="${course.straightPath}" fill="none" stroke="#df794e" stroke-width="7" stroke-linecap="round"/><circle cx="${course.straightEntry[0]}" cy="${course.straightEntry[1]}" r="6" fill="#fff" stroke="#b85431" stroke-width="2"/>`:'';
 const finish=jump?(f.geometry[f.jumpFinishGeometryKey||jumpFinishSurface(r,f)]?.finish):course.finish;
 const fx=finish?.[0],fy=finish?.[1];
 const finishMark=finish?`<path d="M${fx} ${fy-11}V${fy+13}" stroke="#26362e" stroke-width="2"/><text x="${fx}" y="${fy+30}" text-anchor="middle" font-size="13" fill="#26362e">${jump?(jumpFinishSurface(r,f)==='turf'?'芝':'ダート')+'決勝地点':'ゴール'}</text>`:'';
 const start=r.overseas?selected?.start:null;
 const starter=Array.isArray(start)&&start.length===2&&start.every(Number.isFinite)
  ?`<circle cx="${start[0]}" cy="${start[1]}" r="5" fill="#713c72" stroke="#fff" stroke-width="2"><title>${r.distance}m発走地点</title></circle><text x="${start[0]}" y="${start[1]-11}" text-anchor="middle" font-size="12" fill="#643560">発走</text>`:'';
 const arrow=f.directionArrow||(f.direction==='left'?'M350 59 H284':'M265 45 L329 33');
 const mainHeight=f.overviewHeight||(f.id==='tokyo'?326:f.id==='kyoto'?250:318),label=f.labelPosition||[290,145];
 return `<svg class="cm-overview" viewBox="0 0 ${f.imageSize[0]} ${mainHeight}" role="img" aria-labelledby="${id}-maptitle"><title id="${id}-maptitle">${XML(f.id)} ${XML(key)} JRA公式コース図を参照した概形</title><defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#2b665c"/></marker></defs>${layers}${f.chutes.map(c=>`<path d="${c.path}" fill="none" stroke="${c.surface==='dirt'?'#e5c69e':'#c9d9bf'}" stroke-width="10"/>`).join('')}${selectedTrack}${straight}${finishMark}${starter}<path d="${arrow}" fill="none" stroke="#2b665c" stroke-width="3" marker-end="url(#${id}-arrow)"/><text x="${label[0]}" y="${label[1]}" text-anchor="middle" font-size="20" fill="#2b665c" font-weight="700">${f.directionLabel}</text><text x="${label[0]}" y="${label[1]+21}" text-anchor="middle" font-size="11" fill="#566d61">公式図を参照した概形・縮尺模式</text>${!jump?`<text x="${course.straightEntry[0]}" y="${course.straightEntry[1]+30}" text-anchor="middle" font-size="11" fill="#a64d2c">直線入口</text>`:''}</svg>`;
}
function zoom(f,key,known,id){
 const control=f.routeControls?.[key]||ROUTES[f.id+':'+key];if(!control)return '';
 const p=curvePoints(control),[a,b,c,d,e]=control;
 const line=`M${a.join(' ')} C${b.join(' ')} ${c.join(' ')} ${d.join(' ')} L${e.join(' ')}`;
 const xx=control.map(v=>v[0]),yy=control.map(v=>v[1]);
 const xmin=Math.min(...xx)-48,ymin=Math.min(...yy)-50,w=Math.max(...xx)-xmin+48,h=Math.max(...yy)-ymin+55;
 const groups={};for(const q of known){const k=q.position+q.lane;(groups[k]??=[]).push(q)}
 const pos={'先頭':17,'前方':-8,'中団':-36,'後方':-64},lane={'内':24,'中':0,'外':-24},sign=f.direction==='left'?1:-1,rowPaths=new Map();let dots='';
 // Reserve enough length for every occupied position tier, across all lanes.
 // Tier order and lane assignments are predictions; spacing is only typography.
 let previousTier=null;
 for(const tier of ['先頭','前方','中団','後方']){
  const sizes=Object.values(groups).filter(g=>g[0].position===tier).map(g=>g.length);
  if(!sizes.length)continue;
  const half=(Math.ceil(Math.max(...sizes)/2)-1)*6.5;
  pos[tier]=Math.min(pos[tier],p.ss.at(-1)-p.entry-half-1);
  if(previousTier)pos[tier]=Math.min(pos[tier],previousTier.center-previousTier.half-half-19);
  previousTier={center:pos[tier],half};
 }

 for(const group of Object.values(groups))group.forEach((q,i)=>{
  const cols=Math.ceil(group.length/2),col=Math.floor(i/2),row=i%2;
  const offset=lane[q.lane]+(group.length===1?0:(row-.5)*12);
  if(!rowPaths.has(offset))rowPaths.set(offset,offsetPath(p,offset,sign));
  const rowPath=rowPaths.get(offset),along=rowPath.entry+pos[q.position]+(col-(cols-1)/2)*13;
  const {x,y}=pointAt(rowPath,along);
  dots+=`<g class="cm-horse-marker" data-horse-number="${XML(q.number)}" data-position="${XML(q.position)}" data-lane="${XML(q.lane)}"><title>${XML(markerTitle(q))}</title><circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="5.5" fill="#fffdf6" stroke="#284f44" stroke-width=".8"/><text x="${x.toFixed(2)}" y="${(y+2.35).toFixed(2)}" text-anchor="middle" font-family="Arial,sans-serif" font-size="7.1" font-weight="700" fill="#163b30">${q.number}</text></g>`;
 });
 const end=pointAt(p,p.entry+37);
 return `<svg class="cm-zoom" viewBox="${xmin} ${ymin} ${w} ${h}" role="img" aria-labelledby="${id}-zoomtitle"><title id="${id}-zoomtitle">4コーナーから直線入口の予測位置。幅と間隔は拡大した模式表示</title><defs><marker id="${id}-zarrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#497462"/></marker></defs><path d="${line}" fill="none" stroke="#cbd7c4" stroke-width="83"/><path d="${line}" fill="none" stroke="#eef1e8" stroke-width="80"/><path d="M${d[0]} ${d[1]-43}V${d[1]+43}" stroke="#c27a59" stroke-width=".7" stroke-dasharray="2 2"/><text x="${d[0]}" y="${d[1]+49}" text-anchor="middle" font-size="5.8" fill="#895037">直線入口</text><text x="${end.x}" y="${end.y-45}" text-anchor="middle" font-size="5.8" fill="#3c6051">内</text><text x="${end.x}" y="${end.y+48}" text-anchor="middle" font-size="5.8" fill="#3c6051">外</text><path d="M${end.x-sign*8} ${end.y}h${sign*14}" stroke="#497462" stroke-width="1" fill="none" marker-end="url(#${id}-zarrow)"/><text x="${end.x}" y="${end.y+11}" text-anchor="middle" font-size="5.1" fill="#497462">ゴール方向</text>${dots}<text x="${a[0]}" y="${a[1]-45}" text-anchor="middle" font-size="5.6" fill="#566d61">4コーナー</text></svg>`;
}
const style=`<style>.course-map{margin:18px 0;border:1px solid #d4ded5;border-radius:15px;background:#fbfcf8;color:#273c32;overflow:hidden}.cm-head{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:16px 18px 6px}.cm-head h3{margin:0;font-size:17px}.cm-badge{font-size:12px;font-weight:700;color:#426452}.cm-copy{margin:8px 18px 12px;font-size:13px;line-height:1.8}.cm-grid{display:grid;grid-template-columns:1fr;gap:12px;padding:0 12px}.cm-pane{min-width:0;background:#fff;border:1px solid #e4e8df;border-radius:10px;padding:10px}.cm-pane h4{font-size:12px;margin:0 0 5px;color:#4a6355}.cm-pane svg{display:block;width:100%;height:auto}.cm-pane .cm-overview{max-height:230px;max-width:410px;margin:auto}.cm-map-scroll{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain;padding-bottom:4px}.cm-pane .cm-zoom{width:100%;min-width:400px;max-width:520px;max-height:none;margin:auto}.cm-coverage{margin:8px 18px 12px;font-size:12px;font-weight:700;color:#345846}.cm-roster{margin:12px 18px}.cm-roster h4{font-size:12px;margin:0 0 7px}.cm-horse-list{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0}.cm-horse-chip{display:flex;align-items:center;gap:6px;border:1px solid #d9e2d6;border-radius:6px;padding:4px 7px;background:#fff;font-size:11px;line-height:1.6}.cm-horse-chip b{display:inline-grid;place-items:center;min-width:22px;height:22px;border:1px solid #284f44;border-radius:50%;background:#fffdf6;color:#163b30;font:700 11px Arial,sans-serif}.cm-horse-chip small{font-size:10px;color:#637268}.cm-unplaced .cm-horse-chip{background:#f4f5ef}.cm-scroll-hint{font-size:11px;color:#637268;margin:4px 0}.cm-note{font-size:11px;line-height:1.7;color:#637268;margin:8px 18px 12px}.cm-inference{background:#eff3ec;border-left:3px solid #a3b79e;margin:12px 18px;padding:10px 12px;font-size:12px;line-height:1.8}.cm-unknown{margin:8px 18px;font-size:12px;line-height:1.8}.cm-sources{padding:9px 18px 14px;font-size:11px;line-height:1.8}.cm-sources a{color:#2e6655;text-decoration:underline;margin-right:12px}.cm-wait{padding:22px 8px;line-height:1.9;font-size:13px;color:#596d5d}.cm-legend{font-size:11px;line-height:1.7;color:#5e7163;margin:6px 0 0}.cm-track-line{display:inline-block;width:20px;height:4px;background:#df794e;vertical-align:middle;margin-right:4px}@media(max-width:700px){.cm-pane{padding:8px}.cm-pane .cm-overview{max-height:210px}.cm-roster,.cm-coverage{margin-left:14px;margin-right:14px}.cm-head{padding:14px 14px 5px}.cm-copy,.cm-note,.cm-inference,.cm-unknown{margin-left:14px;margin-right:14px}}</style>`;
window.renderCourseMap=function renderCourseMap(r,courseData){
 const editionMatches=!!courseData&&courseData.date===r.date;
 const f=editionMatches?courseData.venues?.[r.venue]:(!r.date||r.date==='2026-11-14')?COURSE_FACTS[r.venue]:null;
 if(!f)return '<p class="cm-wait">この開催日のコース情報を確認できないため、位置図の表示を保留しています。</p>';
 const selected=editionMatches?courseData.races?.find(x=>x.venue===r.venue&&x.number===r.number):null;
 const key=selected?.geometryKey||routeKey(r),dim=f.dimensions[key],jump=key==='jump',id='cm-'+(r.date||'2026-11-14')+'-'+f.id+'-'+r.number;
 if(!jump&&!f.geometry[key])return '<p class="cm-wait">この走路の形状を確認できないため、位置図の表示を保留しています。</p>';
 const finishSurface=jump?jumpFinishSurface(r,f):null;
 const runners=Array.isArray(r.runners)?r.runners:[];
 const knownAll=r.debut||jump?[]:runners.filter(h=>!h.scratched&&['先頭','前方','中団','後方'].includes(h.position)&&['内','中','外'].includes(h.lane));
 const known=[...knownAll].sort((a,b)=>a.number-b.number);
 const excluded=runners.filter(h=>!knownAll.includes(h));
 const route=key==='turf-inner'?'芝・内回り':key==='turf-outer'?'芝・外回り':jump?'障害'+(finishSurface?'・'+(finishSurface==='turf'?'芝':'ダート')+'決勝':'・決勝面未確認'):key==='dirt'?'ダート':'芝';
 const rail=/^turf/.test(key)?`・${f.turfRail}コース`:'';
 const metrics=dim?.straightM!=null?`直線 ${dim.straightM.toFixed(1)}m`:'障害の直線長は未確認';
 const zone=known.length?`<div class="cm-map-scroll" tabindex="0" role="region" aria-label="全頭の位置予測図・横スクロール可能">${zoom(f,key,known,id)}</div><p class="cm-scroll-hint">狭い画面では図を横にスクロールできます。</p>`:`<div class="cm-wait">${r.debut?'新馬戦：隊列予測を保留':jump?'障害：最終接続区間の座標を未確認':'位置の根拠が不足しているため配置を保留'}<br>馬番の実測位置や進路を補完していません。</div>`;
 const pendingLabel=jump||r.debut?'配置保留':'位置不明';
 const withdrawalKinds=[...new Set(excluded.filter(h=>h.scratched).map(withdrawalKind))].join('・');
 const excludedLabel=withdrawalKinds?excluded.every(h=>h.scratched)?withdrawalKinds:pendingLabel+'・'+withdrawalKinds:pendingLabel;
 const horseChip=(h,placed)=>`<li class="cm-horse-chip ${placed?'cm-mapped-key':'cm-unplaced-horse'}" data-horse-number="${XML(h.number)}"><b>${XML(h.number)}</b><span>${XML(h.name)} <small>${XML(sexAge(h))} · ${placed?`${XML(h.position)}・${XML(h.lane)}`:h.scratched?withdrawalKind(h):pendingLabel}</small></span></li>`;
 const roster=known.length?`<div class="cm-roster"><h4>図の馬番・馬名（${known.length}頭）</h4><ul class="cm-horse-list">${known.map(h=>horseChip(h,true)).join('')}</ul></div>`:'';
 const pending=excluded.length?`<div class="cm-roster cm-unplaced"><h4>${excludedLabel}（${excluded.length}頭）${r.debut?' — 新馬のため隊列の根拠なし':jump?' — 障害の最終接続区間は未確認':''}</h4><ul class="cm-horse-list">${[...excluded].sort((a,b)=>a.number-b.number).map(h=>horseChip(h,false)).join('')}</ul></div>`:'';
 return `${style}<section class="course-map" aria-label="実コースに沿った直線入口予測" data-race="${XML(r.venue)}-${XML(r.number)}" data-total="${runners.length}" data-mapped="${known.length}" data-unplaced="${excluded.length}"><div class="cm-head"><h3>実コースと直線入口の予測</h3><span class="cm-badge">${r.venue} ${f.directionLabel}・${route}${rail}｜${metrics}</span></div><p class="cm-coverage">全${runners.length}頭を表示：図上 ${known.length}頭${excluded.length?`・${excludedLabel} ${excluded.length}頭`:""}</p><p class="cm-copy"><strong>コースの事実</strong> ${factNarrative(f,key,r)}</p><div class="cm-grid"><div class="cm-pane"><h4>コース全体・選択した走路</h4>${overview(f,key,id,r,selected)}<p class="cm-legend">${jump?(f.geometry.jump?'濃緑線：専用障害コースの参考形状。最終合流は未確認。':'障害専用走路は未確認。平地コースの参考形状を表示。'):'<span class="cm-track-line"></span>最後の直線　濃緑線：対象走路'}</p></div><div class="cm-pane"><h4>${known.length?`直線入口の全頭配置（${known.length}頭）`:'位置取りの表示'}</h4>${zone}<p class="cm-legend">4コーナー出口付近を拡大。上が内・下が外（直線上）。馬番は全頭同じ表示色。</p></div></div>${roster}${pending}<div class="cm-inference"><strong>この形状からの展開仮定</strong><br>${XML(inferenceNarrative(f,key,knownAll,r))}</div><p class="cm-note">コース図はJRA公式図を参照した概形で、縮尺・曲率・幅は模式化しています。馬番は既存の脚質・通過順による前後位置と、枠順・脚質・想定する進路から仮定した内外を表示したものです。位置と進路が分かる馬はすべて図上に配置し、不明・保留の馬も馬番と馬名を表示しています。同じ区分内は馬番順を使って重なりを避けています。間隔・横並び・同じ区分内の順は読みやすさのための配置で、実測距離や予想着順ではありません。進路は確定情報ではなく、内外の実走記録もありません。${jump?' 決勝走路は確認できた範囲だけを表示し、未確認の合流ルートは描いていません。':''}</p><div class="cm-sources">出典：<a href="${f.sourceUrl}" target="_blank" rel="noopener noreferrer">JRA ${r.venue}コース紹介・平面図</a><a href="${f.babaUrl}" target="_blank" rel="noopener noreferrer">${r.overseas?'HKJC 開催・使用柵':'JRA 馬場情報'}（${XML(f.railDate||'確認日不明')}・${XML(f.turfRail)}コース）</a><span>使用コース確認日：${XML(f.railDate||'未確認')} ／ 対象開催日：${XML(r.date||'2026-11-14')}</span>${f.applicabilityNote?`<p>${XML(f.applicabilityNote)}</p>`:''}</div></section>`;
};
})();
