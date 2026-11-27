const $=id=>document.getElementById(id);let boards=[],entries=[],source='';
const regions={world:'Worldwide',americas:'Americas',europe:'Europe',asia:'Asia',oceania:'Oceania',USA:'USA',JAPAN:'Japan',DE:'Germany',FR:'France',CAN:'Canada',ESP:'Spain',IT:'Italy',UKIRE:'UK & Ireland',DEAT:'Germany & Austria',NDC:'Nordic',BNL:'Benelux',LTA:'Latin America',IBER:'Iberian'};
for(const [v,t] of Object.entries(regions))$('region').add(new Option(t,v));for(const c of ['mushroom','flower','star','special','shell','banana','leaf','lightning'])$('cup').add(new Option(c[0].toUpperCase()+c.slice(1)+' Cup',c));
function status(t){$('status').textContent=t}async function busy(fn){for(const b of document.querySelectorAll('button,select'))b.disabled=true;try{await fn()}catch(e){status(e.message)}finally{for(const b of document.querySelectorAll('button,select'))b.disabled=false}}
function ghostDownloadUrl(row){
  for(const element of row.querySelectorAll('[onclick],a[href]')){
    const raw=element.getAttribute('href')||element.getAttribute('onclick')?.match(/window\.open\(\s*(['"])(.*?)\1/)?.[2];
    if(!raw)continue;
    try{
      const url=new URL(raw,'https://mkwleaderboards.com');
      if(url.protocol==='https:'&&(/\.rkg$/i.test(url.pathname)||(url.hostname==='mkwleaderboards.com'&&/^\/api\/leaderboards\/runs\/\d+\/file\/?$/.test(url.pathname))))return url.href;
    }catch{}
  }
  return null;
}
function parsePage(html){
  const doc=new DOMParser().parseFromString(html,'text/html');
  return [...doc.querySelectorAll('table')].map((table,tableIndex)=>{
    const trackLink=table.parentElement.querySelector('a[href^="/tracks/"]');
    const trackId=Number(trackLink?.getAttribute('href')?.match(/^\/tracks\/(\d+)\//)?.[1]);
    const title=trackLink?.textContent.trim()||table.previousElementSibling?.textContent.trim()||'Track';
    const rows=[...table.querySelectorAll('tbody tr')].map(row=>{
      const cells=row.querySelectorAll('td');if(cells.length<4)return null;
      const player=row.querySelector('a[href^="/players/"]');
      // Some entries have no player page, but their displayed name is usable.
      const name=player?.textContent.trim()||cells[2].textContent.trim();
      const displayedTime=cells[3].textContent.match(/(?:\d+:)?\d{1,2}\.\d{3}/)?.[0];
      if(!name||!displayedTime)return null;
      const time=displayedTime.includes(':')?displayedTime:'0:'+displayedTime.padStart(6,'0');
      const ghostUrl=ghostDownloadUrl(row);
      const flag=row.querySelector('img')?.getAttribute('src')?.match(/\/([a-z]{2})\.webp/);
      return {name,time,url:ghostUrl,country:flag?.[1].toUpperCase()||'',bytes:null};
    }).filter(Boolean).slice(0,10);
    return {title,trackId,tableIndex,entries:rows};
  }).filter(b=>b.entries.length);
}
async function load(url){const u=new URL(url);if(u.hostname!=='mkwleaderboards.com'||!u.pathname.startsWith('/leaderboards'))throw Error('Use an MKWLeaderboards leaderboard URL');source=u.href;status('Loading rankings…');boards=parsePage(await api.page(source));if(!boards.length)throw Error('No leaderboard entries found for these filters.');$('track').replaceChildren(...boards.map((b,i)=>new Option(b.title,i)));showBoard();}
function showBoard(){entries=boards[+$('track').value].entries;HIGHLIGHT.index=-1;MII_DATA=Array.from({length:10},()=>DEFAULT_MII.slice());$('result').value='';$('rankings-title').value=($('region').selectedOptions[0]?.textContent||'Custom')+' Top 10';$('rows').replaceChildren();for(let i=0;i<10;i++){const e=entries[i],tr=document.createElement('tr');tr.innerHTML=`<td><input type="radio" name="highlight" value="${i}" ${e?'':'disabled'}></td><td>${i+1}</td><td><input id="name_${i}" maxlength="10"></td><td><input id="time_${i}"></td><td><select id="country_${i}"></select></td><td><input type="checkbox" id="wheel_${i}"></td><td id="ghost_${i}"></td>`;$('rows').append(tr);$(`name_${i}`).value=e?.name.slice(0,10)||'Player';$(`time_${i}`).value=e?.time||'0:00.000';for(const c of COUNTRIES)$(`country_${i}`).add(new Option(c[0],c[0]));const country=COUNTRIES.find(c=>c[3]===e?.country);if(country)$(`country_${i}`).value=country[0];$(`ghost_${i}`).textContent=e?(e.bytes?'Downloaded':e.url?'Available':'No RKG link'):'—';if(e?.bytes)applyGhost(i,e.bytes)}status(`${entries.length} ranked entries. ${entries.filter(e=>!e.url).length} have no direct RKG link. Ranking order is preserved.`)}
function applyGhost(i,a){if(a.length<136||String.fromCharCode(...a.slice(0,4))!=='RKGD')throw Error('Invalid RKG for rank '+(i+1));const m=a.slice(60,134);MII_DATA[i]=new Uint8Array([...m.slice(0,28),...m.slice(32,54)]);$(`wheel_${i}`).checked=(a[11]&15)===0;$(`ghost_${i}`).textContent='Downloaded';}
async function downloadAll(){let failed=[];for(let i=0;i<entries.length;i++){const e=entries[i];if(!e.url){failed.push(i+1);continue}if(e.bytes)continue;status(`Downloading ghost ${i+1}/${entries.length}…`);try{const bytes=await api.ghost(e.url);applyGhost(i,bytes);e.bytes=bytes}catch(err){failed.push(i+1)}}status(failed.length?'Could not download ranks '+failed.join(', ')+'. Retry or choose another leaderboard.':'All ghosts downloaded. Choose the highlighted row.');}
function generate(){if(entries.length===0)throw Error('Load a leaderboard first');ISO_REG=$('iso').value;HIGHLIGHT.index=Number(document.querySelector('input[name=highlight]:checked')?.value??-1);const r=$('region').value;GLOBE_REG=r==='world'?'ww':['americas','europe','asia','oceania','LTA'].includes(r)?'reg':'cntr';const centers={americas:'Mexico',europe:'Germany',asia:'Hong Kong',oceania:'Australia',LTA:'Paraguay',USA:'USA',JAPAN:'Japan',DE:'Germany',FR:'France',CAN:'Canada',ESP:'Spain',IT:'Italy'};GLOBE_POS=get_country_value(0,centers[r]||'Belgium')[2]||'2427031B';generate_code();if(!/^[A-F0-9]{8} [A-F0-9]{8}(\n[A-F0-9]{8} [A-F0-9]{8})*$/.test($('result').value))throw Error($('result').value);status(`Gecko code generated. ${entries.filter(e=>!e.bytes).length} entries use default Miis with the listed names, times and flags.`);return $('result').value}
function syncLeaderboardUrl(){
  $('url').value=`https://mkwleaderboards.com/leaderboards/${$('region').value}/${$('cup').value}/${$('category').value}`;
  return $('url').value;
}
const ghostCache=new Map();
function leaderboardFingerprint(board){
  return JSON.stringify(board.entries.map(e=>({
    ghost:e.url?new URL(e.url).pathname.toLowerCase():null,
    name:e.name,time:e.time,country:e.country
  })));
}
$('bulk').onclick=()=>busy(async()=>{
  if(!await api.beginBulk())return;
  const selectedRegion=$('region').value,selectedIso=$('iso').value;
  const report={region:selectedRegion,gameRegion:selectedIso,exported:0,tracksVisited:0,duplicates:[],skipped:[],errors:[],defaultMiis:[]};
  const tracks=new Map(Array.from({length:32},(_,i)=>[i+1,[]]));
  try{
    // Cups are only the website's fetch units. The export queue is track-first,
    // across all 32 tracks, independent of the cup selected in the single UI.
    for(const cup of ['mushroom','flower','star','special','shell','banana','leaf','lightning'])for(const category of ['nosc','all','alt']){
      if(category==='alt'&&!['star','leaf'].includes(cup))continue;
      status(`Loading ${selectedRegion} / ${cup} / ${category}…`);
      const url=`https://mkwleaderboards.com/leaderboards/${selectedRegion}/${cup}/${category}`;
      let pageBoards;
      try{pageBoards=parsePage(await api.page(url))}catch(e){report.errors.push({url,error:e.message});continue}
      for(const board of pageBoards){
        if(!Number.isInteger(board.trackId)||board.trackId<1||board.trackId>32){report.errors.push({url,track:board.title,error:'Unknown site track ID'});continue}
        if(category==='alt'&&![12,27].includes(board.trackId))continue;
        const courseIds=[8,1,2,4,0,5,6,7,9,15,11,3,14,10,12,13,16,20,25,26,27,31,23,18,21,30,29,17,24,22,19,28];
        tracks.get(board.trackId).push({...board,courseId:courseIds[board.trackId-1],source:url,category});
      }
    }
    for(const [trackId,trackBoards] of tracks){
      report.tracksVisited++;
      if(!trackBoards.length){report.errors.push({trackId,error:'No leaderboard loaded for this track; check page download errors'});continue}
      const trackTitle=trackBoards[0].title;
      const seen=new Map();
      for(const board of trackBoards){
        const {category,source:url}=board;
        const fingerprint=leaderboardFingerprint(board);
        if(seen.has(fingerprint)){
          report.duplicates.push({track:trackTitle,category,sameAs:seen.get(fingerprint)});
          continue;
        }
        try{
          for(const [i,e] of board.entries.entries()){
            if(!e.url){report.defaultMiis.push({track:board.title,category,rank:i+1,reason:'No RKG link'});continue}
            status(`Track ${trackId}/32: ${board.title} / ${category}, ghost ${i+1}/${board.entries.length} (${report.exported} codes saved)…`);
            try{
              if(!ghostCache.has(e.url))ghostCache.set(e.url,await api.ghost(e.url));
              const bytes=ghostCache.get(e.url);
              if(bytes.length<136||String.fromCharCode(...bytes.slice(0,4))!=='RKGD')throw Error('Invalid RKG');
              e.bytes=bytes;
            }catch(error){e.bytes=null;report.defaultMiis.push({track:board.title,category,rank:i+1,reason:error.message})}
          }
          boards=[board];$('track').replaceChildren(new Option(board.title,0));showBoard();
          $('rankings-title').value=(`${regions[selectedRegion]} ${category==='all'?'Unrestricted':category} Top 10`).slice(0,40);
          const code=generate();
          await api.saveBulk({track:board.title,category,courseId:board.courseId,region:selectedRegion,gameRegion:selectedIso,source:url,code,bootstrap:board.entries.find(e=>e.bytes)?.bytes||null});report.exported++;
          seen.set(fingerprint,category);
        }catch(e){report.errors.push({track:board.title,category,error:e.message})}
      }
    }
  }finally{
    const out=await api.finishBulk(report);
    status(`Visited ${report.tracksVisited}/32 tracks. Saved ${report.exported} unique codes to ${out}. ${report.duplicates.length} duplicate categories omitted; ${report.skipped.length} skipped; ${report.errors.length} errors. Import batch.json in Auto-TT-Recorder.`);
  }
});
for(const id of ['region','cup','category'])$(id).addEventListener('change',syncLeaderboardUrl);
syncLeaderboardUrl();
$('url').setAttribute('aria-label','Leaderboard URL generated from the dropdowns');
$('load').onclick=()=>busy(()=>load(syncLeaderboardUrl()));
$('loadurl').onclick=()=>busy(()=>{
  const u=new URL($('url').value);
  if(u.protocol!=='https:'||u.hostname!=='mkwleaderboards.com'||!u.pathname.startsWith('/leaderboards'))throw Error('Use an MKWLeaderboards leaderboard URL');
  const parts=u.pathname.split('/');
  for(const [id,value] of [['region',parts[2]],['cup',parts[3]],['category',parts[4]]]){
    if([...$(id).options].some(option=>option.value===value))$(id).value=value;
  }
  return load(u.href);
});
$('track').onchange=showBoard;$('download').onclick=()=>busy(downloadAll);$('generate').onclick=()=>busy(async()=>generate());$('save').onclick=()=>busy(async()=>{const code=generate();const out=await api.export({source,track:boards[+$('track').value].title,highlight:HIGHLIGHT.index+1,region:ISO_REG,code,entries:entries.map((e,i)=>({...e,name:$(`name_${i}`).value,time:$(`time_${i}`).value}))});if(out)status('Saved to '+out)});
