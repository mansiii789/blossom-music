const SONG_COVERS=['🌸','🌺','🌻','🍀','🦋','🌈','✨','🎀','🌙','⭐','🍓','🍒'];
const COVER_COLORS=[
  'linear-gradient(135deg,#f7c5d5,#e8dff5)',
  'linear-gradient(135deg,#fde8d8,#f7c5d5)',
  'linear-gradient(135deg,#e8dff5,#dff5e8)',
  'linear-gradient(135deg,#dff5f5,#e8dff5)',
  'linear-gradient(135deg,#f5f5df,#fde8d8)',
  'linear-gradient(135deg,#f7c5d5,#fde8d8)',
];

let songs=[
  {id:1,title:'Petal Drift',artist:'Luna Rose',album:'Bloom',duration:'3:24',emoji:'🌸',color:0,liked:false,downloaded:false,file:null},
  {id:2,title:'Lavender Sky',artist:'Mia Soleil',album:'Pastel Dreams',duration:'4:02',emoji:'💜',color:1,liked:true,downloaded:false,file:null},
  {id:3,title:'Cherry Blossom Rain',artist:'Hana & Kyo',album:'Sakura',duration:'3:45',emoji:'🌺',color:5,liked:false,downloaded:true,file:null},
  {id:4,title:'Soft Cloud',artist:'Luna Rose',album:'Bloom',duration:'2:58',emoji:'☁️',color:3,liked:false,downloaded:false,file:null},
  {id:5,title:'Golden Hour',artist:'Aria Wells',album:'Warm Light',duration:'4:15',emoji:'🌅',color:4,liked:true,downloaded:false,file:null},
  {id:6,title:'Moonlit Garden',artist:'Mia Soleil',album:'Night Petals',duration:'5:01',emoji:'🌙',color:2,liked:false,downloaded:false,file:null},
  {id:7,title:'Strawberry Cream',artist:'Peach & Mel',album:'Sweet Things',duration:'3:10',emoji:'🍓',color:5,liked:true,downloaded:false,file:null},
  {id:8,title:'Starlight Waltz',artist:'Aria Wells',album:'Warm Light',duration:'3:52',emoji:'✨',color:0,liked:false,downloaded:false,file:null},
  {id:9,title:'Butterfly Notes',artist:'Hana & Kyo',album:'Sakura',duration:'4:30',emoji:'🦋',color:1,liked:false,downloaded:true,file:null},
  {id:10,title:'Rainy Afternoon',artist:'Luna Rose',album:'Cozy Days',duration:'3:07',emoji:'🌧️',color:3,liked:true,downloaded:false,file:null},
  {id:11,title:'Pink Horizon',artist:'Mia Soleil',album:'Pastel Dreams',duration:'4:44',emoji:'🌸',color:4,liked:false,downloaded:false,file:null},
  {id:12,title:'Vanilla Echo',artist:'Peach & Mel',album:'Sweet Things',duration:'3:33',emoji:'🍦',color:2,liked:false,downloaded:false,file:null},
];

let playlists=[
  {id:1,name:'Morning Bliss',emoji:'☀️',color:4,songs:[1,2,5],customImg:null},
  {id:2,name:'Night Feelings',emoji:'🌙',color:2,songs:[6,8,10],customImg:null},
  {id:3,name:'Vibes Only',emoji:'🎀',color:5,songs:[3,7,11],customImg:null},
];

let currentView='home';
let currentPlaylistId=null;
let currentSongIndex=null;
let currentQueue=[...songs];
let isPlaying=false;
let isShuffle=false;
let isRepeat=false;
let progress=0;
let progressInterval=null;
let audioEl=document.getElementById('audioEl');

// ── AUDIO ─────────────────────────────────────────────────────────────────────
audioEl.addEventListener('timeupdate',()=>{
  if(audioEl.duration){
    progress=(audioEl.currentTime/audioEl.duration)*100;
    document.getElementById('progFill').style.width=progress+'%';
    document.getElementById('currentTime').textContent=fmtSecs(audioEl.currentTime);
    document.getElementById('totalTime').textContent=fmtSecs(audioEl.duration);
  }
});
audioEl.addEventListener('ended',()=>{
  if(isRepeat){audioEl.currentTime=0;audioEl.play();}
  else nextSong();
});

function fmtSecs(s){
  const m=Math.floor(s/60);const sec=Math.floor(s%60);
  return m+':'+String(sec).padStart(2,'0');
}

// ── RENDER HELPERS ────────────────────────────────────────────────────────────
function songArtHTML(song,size=40){
  const r=size>50?14:8;
  if(song.customImg) return `<div class="song-art" style="width:${size}px;height:${size}px;border-radius:${r}px"><img src="${song.customImg}" style="width:100%;height:100%;object-fit:cover"/></div>`;
  return `<div class="song-art" style="width:${size}px;height:${size}px;border-radius:${r}px;background:${COVER_COLORS[song.color]}">${song.emoji}</div>`;
}

function plCoverHTML(pl,size=34){
  const r=size>100?18:8;
  if(pl.customImg) return `<div class="pl-thumb" style="width:${size}px;height:${size}px;border-radius:${r}px"><img src="${pl.customImg}" style="width:100%;height:100%;object-fit:cover"/></div>`;
  return `<div class="pl-thumb" style="width:${size}px;height:${size}px;border-radius:${r}px;background:${COVER_COLORS[pl.color]}">${pl.emoji}</div>`;
}

// ── SIDEBAR ───────────────────────────────────────────────────────────────────
function renderSidebar(){
  const c=document.getElementById('sidebarPlaylists');
  c.innerHTML=playlists.map(pl=>`
    <div class="playlist-item ${currentPlaylistId===pl.id&&currentView==='playlist'?'active':''}" onclick="showPlaylist(${pl.id})">
      ${plCoverHTML(pl,34)}
      <div class="pl-info">
        <div class="pl-name">${pl.name}</div>
        <div class="pl-count">${pl.songs.length} songs</div>
      </div>
    </div>
  `).join('');
  document.querySelectorAll('.nav-item').forEach((n,i)=>{
    const map=['home','search','liked','download'];
    n.classList.toggle('active', currentView===map[i] && currentPlaylistId===null);
  });
}

// ── VIEWS ─────────────────────────────────────────────────────────────────────
function showView(v){
  currentView=v; currentPlaylistId=null;
  renderSidebar();
  if(v==='home') renderHome();
  else if(v==='search') renderSearch('');
  else if(v==='liked') renderSongListView('Liked Songs','💖',songs.filter(s=>s.liked));
  else if(v==='download') renderSongListView('Downloads','⬇️',songs.filter(s=>s.downloaded));
  else if(v==='queue') renderQueue();
}

function showPlaylist(id){
  currentView='playlist'; currentPlaylistId=id;
  renderSidebar(); renderPlaylistView(id);
}

// ── HOME ──────────────────────────────────────────────────────────────────────
function renderHome(){
  const h=new Date().getHours();
  const greet=h<12?'morning':h<17?'afternoon':'evening';
  document.getElementById('mainContent').innerHTML=`
    <div class="greeting">Good <em>${greet}</em>, sunshine 🌸</div>
    <div class="subhead">What are we listening to today?</div>
    <div class="section-header"><span class="section-title">Featured Playlists</span></div>
    <div class="featured-row">
      ${playlists.slice(0,3).map(pl=>`
        <div class="feat-card" onclick="showPlaylist(${pl.id})" style="background:${COVER_COLORS[pl.color]}">
          ${pl.customImg?`<img class="feat-bg" src="${pl.customImg}"/>`:''}
          <div class="feat-overlay"></div>
          <div class="feat-label">
            <div class="feat-title">${pl.name}</div>
            <div class="feat-sub">${pl.songs.length} songs</div>
          </div>
          <button class="feat-play" onclick="event.stopPropagation();playPlaylist(${pl.id})">▶</button>
        </div>
      `).join('')}
    </div>
    <div class="section-header">
      <span class="section-title">All Songs</span>
      <span class="tag">${songs.length} tracks</span>
    </div>
    ${renderSongTable(songs,true)}
  `;
}

// ── SONG TABLE ────────────────────────────────────────────────────────────────
function renderSongTable(list,showAdd=true){
  return `<div class="song-list">
    ${list.map((song,i)=>`
      <div class="song-row ${currentQueue[currentSongIndex]&&currentQueue[currentSongIndex].id===song.id?'playing':''}" id="row-${song.id}" ondblclick="playSongById(${song.id})">
        <div class="song-num">
          ${currentQueue[currentSongIndex]&&currentQueue[currentSongIndex].id===song.id
            ?`<div class="eq"><div class="eq-bar"></div><div class="eq-bar"></div><div class="eq-bar"></div></div>`
            :`${i+1}`}
        </div>
        ${songArtHTML(song,40)}
        <div class="song-meta">
          <div class="song-title">${song.title}</div>
          <div class="song-artist">${song.artist}</div>
        </div>
        <div class="song-album">${song.album}</div>
        <div class="song-dur">${song.duration}</div>
        <button class="heart-btn ${song.liked?'liked':''}" onclick="toggleLike(${song.id})">${song.liked?'♥':'♡'}</button>
        <button class="dl-btn" onclick="downloadSong(${song.id})" title="${song.downloaded?'Saved':'Save offline'}">${song.downloaded?'✅':'⬇️'}</button>
        ${showAdd?`<button class="add-btn" onclick="openAddToPlaylist(${song.id})" title="Add to playlist">＋</button>`:''}
      </div>
    `).join('')}
  </div>`;
}

// ── PLAYLIST VIEW ─────────────────────────────────────────────────────────────
function renderPlaylistView(id){
  const pl=playlists.find(p=>p.id===id);
  if(!pl) return;
  const plSongs=pl.songs.map(sid=>songs.find(s=>s.id===sid)).filter(Boolean);
  document.getElementById('mainContent').innerHTML=`
    <div class="pl-header">
      <div class="pl-cover" style="background:${COVER_COLORS[pl.color]}" onclick="openEditCover(${id})">
        ${pl.customImg?`<img src="${pl.customImg}" style="width:100%;height:100%;object-fit:cover"/>`:`<span style="font-size:60px">${pl.emoji}</span>`}
        <div class="pl-cover-edit">✏️ Edit</div>
      </div>
      <div class="pl-details">
        <div class="pl-type">Playlist</div>
        <div class="pl-big-name" contenteditable="true" onblur="renamePl(${id},this.innerText)" spellcheck="false">${pl.name}</div>
        <div class="pl-meta">${plSongs.length} songs • Your playlist</div>
        <div class="pl-actions">
          <button class="btn btn-primary" onclick="playPlaylist(${id})">▶ Play All</button>
          <button class="btn btn-ghost" onclick="openAddSongsToPlaylist(${id})">＋ Add Songs</button>
          <button class="btn btn-ghost" onclick="openEditCover(${id})">🎨 Edit Cover</button>
          <button class="btn btn-ghost" style="color:#e87fa5;border-color:rgba(232,127,165,0.4)" onclick="deletePlaylist(${id})">🗑 Delete</button>
        </div>
      </div>
    </div>
    ${plSongs.length>0
      ? renderSongTable(plSongs,false)+`
        <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
          ${plSongs.map(s=>`<button class="btn btn-ghost" style="font-size:12px;padding:5px 12px" onclick="removeSongFromPl(${id},${s.id})">✕ ${s.title}</button>`).join('')}
        </div>`
      : `<div style="text-align:center;padding:60px;color:var(--text3);font-size:15px">🎵 This playlist is empty.<br/><br/><button class="btn btn-primary" onclick="openAddSongsToPlaylist(${id})">＋ Add Songs</button></div>`}
  `;
}

// ── GENERIC LIST VIEW ─────────────────────────────────────────────────────────
function renderSongListView(title,emoji,list){
  document.getElementById('mainContent').innerHTML=`
    <div class="greeting">${emoji} <em>${title}</em></div>
    <div class="subhead" style="margin-bottom:20px">${list.length} songs</div>
    ${list.length>0?renderSongTable(list,true):`<div style="text-align:center;padding:60px;color:var(--text3);font-size:15px">${title==='Liked Songs'?'💖 No liked songs yet — hit the heart on any song!':'⬇️ No downloads yet — hit ⬇️ on any song!'}</div>`}
  `;
}

// ── SEARCH ────────────────────────────────────────────────────────────────────
function renderSearch(q){
  const res=q?songs.filter(s=>s.title.toLowerCase().includes(q.toLowerCase())||s.artist.toLowerCase().includes(q.toLowerCase())):songs;
  document.getElementById('mainContent').innerHTML=`
    <div class="greeting">🔍 <em>Discover</em></div>
    <div class="subhead" style="margin-bottom:20px">${q?`"${q}" — ${res.length} results`:'Browse all songs'}</div>
    ${renderSongTable(res,true)}
  `;
}

function handleSearch(v){
  currentView='search'; renderSidebar(); renderSearch(v);
}

// ── QUEUE ─────────────────────────────────────────────────────────────────────
function renderQueue(){
  document.getElementById('mainContent').innerHTML=`
    <div class="greeting">📋 <em>Play Queue</em></div>
    <div class="subhead" style="margin-bottom:20px">${currentQueue.length} songs</div>
    ${renderSongTable(currentQueue,false)}
  `;
}

// ── PLAYBACK ──────────────────────────────────────────────────────────────────
function playSongById(id){
  const idx=currentQueue.findIndex(s=>s.id===id);
  if(idx<0){currentQueue=[...songs];currentSongIndex=currentQueue.findIndex(s=>s.id===id);}
  else currentSongIndex=idx;
  isPlaying=true;
  loadAndPlay();
}

function loadAndPlay(){
  if(currentSongIndex===null) return;
  const song=currentQueue[currentSongIndex];
  if(song.file){
    audioEl.src=song.file;
    audioEl.play().catch(()=>{});
  } else {
    audioEl.src='';
    // Simulate with interval for demo songs
    clearInterval(progressInterval);
    progress=0;
    const parts=song.duration.split(':');
    const total=parseInt(parts[0])*60+parseInt(parts[1]);
    const step=100/(total*4);
    progressInterval=setInterval(()=>{
      if(!isPlaying){return;}
      progress=Math.min(progress+step,100);
      document.getElementById('progFill').style.width=progress+'%';
      document.getElementById('currentTime').textContent=fmtSecs(progress/100*total);
      document.getElementById('totalTime').textContent=song.duration;
      if(progress>=100){
        clearInterval(progressInterval);
        if(isRepeat){progress=0;}else nextSong();
      }
    },250);
  }
  updatePlayerUI();
}

function togglePlay(){
  if(currentSongIndex===null){playSongById(songs[0].id);return;}
  isPlaying=!isPlaying;
  const song=currentQueue[currentSongIndex];
  if(song.file){
    if(isPlaying) audioEl.play().catch(()=>{});
    else audioEl.pause();
  }
  document.getElementById('playBtn').textContent=isPlaying?'⏸':'▶';
}

function nextSong(){
  if(currentSongIndex===null) return;
  clearInterval(progressInterval);progress=0;
  currentSongIndex=isShuffle?Math.floor(Math.random()*currentQueue.length):(currentSongIndex+1)%currentQueue.length;
  isPlaying=true;loadAndPlay();
}

function prevSong(){
  if(currentSongIndex===null) return;
  clearInterval(progressInterval);progress=0;
  currentSongIndex=(currentSongIndex-1+currentQueue.length)%currentQueue.length;
  isPlaying=true;loadAndPlay();
}

function toggleShuffle(){isShuffle=!isShuffle;document.getElementById('shuffleBtn').classList.toggle('active',isShuffle);showToast(isShuffle?'Shuffle on 🔀':'Shuffle off');}
function toggleRepeat(){isRepeat=!isRepeat;document.getElementById('repeatBtn').classList.toggle('active',isRepeat);showToast(isRepeat?'Repeat on 🔁':'Repeat off');}

function setVolume(v){
  audioEl.volume=v/100;
  document.getElementById('volIcon').textContent=v>60?'🔊':v>20?'🔉':'🔈';
}

function seekTo(e){
  const rect=e.currentTarget.getBoundingClientRect();
  const pct=(e.clientX-rect.left)/rect.width;
  const song=currentQueue[currentSongIndex];
  if(!song) return;
  if(song.file&&audioEl.duration){audioEl.currentTime=pct*audioEl.duration;}
  else{progress=pct*100;document.getElementById('progFill').style.width=progress+'%';}
}

function updatePlayerUI(){
  if(currentSongIndex===null) return;
  const song=currentQueue[currentSongIndex];
  document.getElementById('npTitle').textContent=song.title;
  document.getElementById('npArtist').textContent=song.artist;
  document.getElementById('totalTime').textContent=song.duration;
  document.getElementById('playBtn').textContent=isPlaying?'⏸':'▶';
  const npArt=document.getElementById('npArt');
  if(song.customImg){npArt.innerHTML=`<img src="${song.customImg}" style="width:100%;height:100%;object-fit:cover;border-radius:12px"/>`;npArt.style.background='';}
  else{npArt.innerHTML=song.emoji;npArt.style.background=COVER_COLORS[song.color];}
  const npH=document.getElementById('npHeart');
  npH.textContent=song.liked?'♥':'♡';npH.classList.toggle('liked',song.liked);
  document.querySelectorAll('.song-row').forEach(r=>{
    r.classList.remove('playing');
    const id=parseInt(r.id.split('-')[1]);
    if(id===song.id) r.classList.add('playing');
  });
}

function playPlaylist(plId){
  const pl=playlists.find(p=>p.id===plId);
  if(!pl||!pl.songs.length){showToast('Playlist is empty!');return;}
  currentQueue=pl.songs.map(sid=>songs.find(s=>s.id===sid)).filter(Boolean);
  currentSongIndex=0;isPlaying=true;loadAndPlay();
}

// ── LIKES & DOWNLOADS ─────────────────────────────────────────────────────────
function toggleLike(id){
  const s=songs.find(s=>s.id===id);s.liked=!s.liked;
  showToast(s.liked?'Added to Liked Songs 💖':'Removed from Liked Songs');
  refreshView();
  if(currentQueue[currentSongIndex]&&currentQueue[currentSongIndex].id===id){
    const h=document.getElementById('npHeart');h.textContent=s.liked?'♥':'♡';h.classList.toggle('liked',s.liked);
  }
}

function toggleCurrentLike(){
  if(currentSongIndex===null) return;
  toggleLike(currentQueue[currentSongIndex].id);
}

function downloadSong(id){
  const s=songs.find(s=>s.id===id);
  if(s.file){
    // Real download for uploaded files
    const a=document.createElement('a');a.href=s.file;a.download=s.title+'.mp3';a.click();
    showToast(`Downloading "${s.title}" 🎵`);
  } else {
    s.downloaded=true;
    showToast(`"${s.title}" saved offline ⬇️`);
    refreshView();
  }
}

// ── UPLOAD SONG ───────────────────────────────────────────────────────────────
function openUploadSong(){
  showModal(`
    <div class="modal-title">🎵 Upload Your Song</div>
    <div class="upload-song-area" onclick="document.getElementById('songFileInput').click()">
      <div class="upload-icon">🎶</div>
      <p>Click to choose an audio file</p>
      <span>MP3, WAV, OGG, FLAC supported</span>
    </div>
    <input type="file" id="songFileInput" accept="audio/*" style="display:none" onchange="handleSongUpload(event)"/>
    <div id="uploadPreview"></div>
    <div class="modal-label">Song Title</div>
    <input class="modal-input" id="uploadTitle" placeholder="My Song"/>
    <div class="modal-label">Artist</div>
    <input class="modal-input" id="uploadArtist" placeholder="Artist name"/>
    <div class="modal-label">Cover Emoji</div>
    <div class="cover-options" id="uploadCoverOpts">
      ${SONG_COVERS.map((e,i)=>`<div class="cover-opt ${i===0?'selected':''}" style="background:${COVER_COLORS[i%6]}" data-emoji="${e}" data-color="${i%6}" onclick="selectUploadCover(this)">${e}</div>`).join('')}
    </div>
    <div style="margin-top:10px">
      <label class="upload-label" for="uploadCoverImg">📷 Upload cover art</label>
      <input type="file" id="uploadCoverImg" accept="image/*" style="display:none" onchange="previewUploadCover(event)"/>
    </div>
    <div id="uploadCoverPreview"></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="dismissModal()">Cancel</button>
      <button class="btn btn-primary" onclick="confirmUploadSong()">Add Song 🌸</button>
    </div>
  `);
}

let pendingAudioFile=null, pendingCoverImg2=null;

function handleSongUpload(e){
  const f=e.target.files[0];if(!f) return;
  pendingAudioFile=URL.createObjectURL(f);
  const name=f.name.replace(/\.[^.]+$/,'');
  document.getElementById('uploadTitle').value=name;
  document.getElementById('uploadPreview').innerHTML=`<div style="background:rgba(247,197,213,0.3);border-radius:10px;padding:10px 14px;margin-top:10px;font-size:13px;color:var(--text2)">🎵 ${f.name} (${(f.size/1024/1024).toFixed(1)} MB)</div>`;
}

function previewUploadCover(e){
  const f=e.target.files[0];if(!f) return;
  const r=new FileReader();r.onload=ev=>{
    pendingCoverImg2=ev.target.result;
    document.getElementById('uploadCoverPreview').innerHTML=`<img src="${ev.target.result}" style="width:70px;height:70px;border-radius:10px;object-fit:cover;margin-top:8px"/>`;
  };r.readAsDataURL(f);
}

function selectUploadCover(el){
  document.querySelectorAll('#uploadCoverOpts .cover-opt').forEach(x=>x.classList.remove('selected'));
  el.classList.add('selected');pendingCoverImg2=null;
  document.getElementById('uploadCoverPreview').innerHTML='';
}

function confirmUploadSong(){
  if(!pendingAudioFile){showToast('Please select an audio file!');return;}
  const title=document.getElementById('uploadTitle').value.trim()||'Untitled';
  const artist=document.getElementById('uploadArtist').value.trim()||'Unknown Artist';
  const sel=document.querySelector('#uploadCoverOpts .cover-opt.selected');
  const emoji=sel?sel.dataset.emoji:'🎵';
  const color=sel?parseInt(sel.dataset.color):0;
  const song={
    id:Date.now(),title,artist,album:'My Uploads',duration:'?:??',
    emoji,color,liked:false,downloaded:false,
    file:pendingAudioFile,customImg:pendingCoverImg2||null
  };
  songs.push(song);
  pendingAudioFile=null;pendingCoverImg2=null;
  dismissModal();showToast(`"${title}" added to library 🎶`);
  refreshView();renderSidebar();
}

// ── PLAYLISTS ─────────────────────────────────────────────────────────────────
function renamePl(id,name){
  const pl=playlists.find(p=>p.id===id);
  if(pl&&name.trim()){pl.name=name.trim();renderSidebar();}
}

function deletePlaylist(id){
  if(!confirm('Delete this playlist?')) return;
  playlists=playlists.filter(p=>p.id!==id);
  showToast('Playlist deleted 🗑');renderSidebar();showView('home');
}

function removeSongFromPl(plId,songId){
  const pl=playlists.find(p=>p.id===plId);
  pl.songs=pl.songs.filter(s=>s!==songId);
  showToast('Song removed');renderPlaylistView(plId);
}

// ── MODALS ────────────────────────────────────────────────────────────────────
function showModal(html){
  const ov=document.getElementById('modalOverlay');
  ov.style.display='flex';
  ov.innerHTML=`<div class="modal" onclick="event.stopPropagation()">${html}</div>`;
}
function closeModalOverlay(e){
  if(e.target===document.getElementById('modalOverlay')) dismissModal();
}
function dismissModal(){document.getElementById('modalOverlay').style.display='none';}

// Create playlist
let _pendingPlImg=null;
function openCreatePlaylist(){
  _pendingPlImg=null;
  showModal(`
    <div class="modal-title">✨ New Playlist</div>
    <div class="modal-label">Name</div>
    <input class="modal-input" id="newPlName" placeholder="My awesome playlist…"/>
    <div class="modal-label">Cover</div>
    <div class="cover-options" id="coverOptsNew">
      ${SONG_COVERS.map((e,i)=>`<div class="cover-opt ${i===0?'selected':''}" style="background:${COVER_COLORS[i%6]}" data-emoji="${e}" data-color="${i%6}" onclick="selCoverNew(this)">${e}</div>`).join('')}
    </div>
    <label class="upload-label" for="plImgNew">📷 Or upload a photo</label>
    <input type="file" id="plImgNew" accept="image/*" style="display:none" onchange="prevPlImgNew(event)"/>
    <div id="plImgNewPreview"></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="dismissModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createPlaylist()">Create 🌸</button>
    </div>
  `);
}

function selCoverNew(el){
  document.querySelectorAll('#coverOptsNew .cover-opt').forEach(x=>x.classList.remove('selected'));
  el.classList.add('selected');_pendingPlImg=null;document.getElementById('plImgNewPreview').innerHTML='';
}

function prevPlImgNew(e){
  const f=e.target.files[0];if(!f) return;
  const r=new FileReader();r.onload=ev=>{
    _pendingPlImg=ev.target.result;
    document.getElementById('plImgNewPreview').innerHTML=`<img src="${ev.target.result}" style="width:70px;height:70px;border-radius:10px;object-fit:cover;margin-top:8px"/>`;
  };r.readAsDataURL(f);
}

function createPlaylist(){
  const name=document.getElementById('newPlName').value.trim()||'New Playlist';
  const sel=document.querySelector('#coverOptsNew .cover-opt.selected');
  const pl={id:Date.now(),name,emoji:sel?sel.dataset.emoji:'🎵',color:sel?parseInt(sel.dataset.color):0,songs:[],customImg:_pendingPlImg||null};
  playlists.push(pl);_pendingPlImg=null;
  dismissModal();showToast('Playlist created 🌸');renderSidebar();showPlaylist(pl.id);
}

// Edit cover
let _pendingCoverEdit=null;
function openEditCover(plId){
  const pl=playlists.find(p=>p.id===plId);_pendingCoverEdit=null;
  showModal(`
    <div class="modal-title">🎨 Edit Cover — ${pl.name}</div>
    <div class="cover-options" id="coverOptsEdit">
      ${SONG_COVERS.map((e,i)=>`<div class="cover-opt" style="background:${COVER_COLORS[i%6]}" data-emoji="${e}" data-color="${i%6}" onclick="selCoverEdit(this)">${e}</div>`).join('')}
    </div>
    <label class="upload-label" for="plImgEdit">📷 Upload your own photo</label>
    <input type="file" id="plImgEdit" accept="image/*" style="display:none" onchange="prevPlImgEdit(event)"/>
    ${pl.customImg?`<img id="editImgPrev" src="${pl.customImg}" style="width:70px;height:70px;border-radius:10px;object-fit:cover;margin-top:8px"/>`:'<div id="editImgPrev"></div>'}
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="dismissModal()">Cancel</button>
      <button class="btn btn-primary" onclick="saveCover(${plId})">Save ✨</button>
    </div>
  `);
}

function selCoverEdit(el){
  document.querySelectorAll('#coverOptsEdit .cover-opt').forEach(x=>x.classList.remove('selected'));
  el.classList.add('selected');_pendingCoverEdit=null;
  const prev=document.getElementById('editImgPrev');if(prev) prev.src='';
}

function prevPlImgEdit(e){
  const f=e.target.files[0];if(!f) return;
  const r=new FileReader();r.onload=ev=>{
    _pendingCoverEdit=ev.target.result;
    const prev=document.getElementById('editImgPrev');
    if(prev) prev.src=ev.target.result;
  };r.readAsDataURL(f);
}

function saveCover(plId){
  const pl=playlists.find(p=>p.id===plId);
  if(_pendingCoverEdit){pl.customImg=_pendingCoverEdit;_pendingCoverEdit=null;}
  else{
    const sel=document.querySelector('#coverOptsEdit .cover-opt.selected');
    if(sel){pl.emoji=sel.dataset.emoji;pl.color=parseInt(sel.dataset.color);pl.customImg=null;}
  }
  dismissModal();showToast('Cover updated 🎨');renderSidebar();renderPlaylistView(plId);
}

// Add to playlist
function openAddToPlaylist(songId){
  const s=songs.find(s=>s.id===songId);
  showModal(`
    <div class="modal-title">Add to Playlist</div>
    <div style="font-size:13px;color:var(--text3);margin-bottom:14px">"${s.title}" by ${s.artist}</div>
    <div class="add-songs-list">
      ${playlists.map(pl=>`
        <div class="add-song-item ${pl.songs.includes(songId)?'selected':''}" onclick="addSongToPl(${pl.id},${songId})">
          ${plCoverHTML(pl,36)}
          <div style="flex:1">
            <div style="font-size:14px;font-weight:500">${pl.name}</div>
            <div style="font-size:12px;color:var(--text3)">${pl.songs.length} songs${pl.songs.includes(songId)?' · Already added':''}</div>
          </div>
          ${pl.songs.includes(songId)?'<span style="color:var(--pink3)">✓</span>':''}
        </div>
      `).join('')}
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="dismissModal()">Done</button>
      <button class="btn btn-primary" onclick="dismissModal();openCreatePlaylist()">＋ New Playlist</button>
    </div>
  `);
}

function addSongToPl(plId,songId){
  const pl=playlists.find(p=>p.id===plId);
  if(pl.songs.includes(songId)){showToast('Already in this playlist!');return;}
  pl.songs.push(songId);showToast(`Added to "${pl.name}" 🎵`);dismissModal();renderSidebar();
}

// Add songs to playlist
function openAddSongsToPlaylist(plId){
  const pl=playlists.find(p=>p.id===plId);
  const avail=songs.filter(s=>!pl.songs.includes(s.id));
  const sel=new Set();
  showModal(`
    <div class="modal-title">➕ Add Songs to "${pl.name}"</div>
    <div class="add-songs-list" id="addSongsList">
      ${avail.map(s=>`
        <div class="add-song-item" id="ais-${s.id}" onclick="toggleAddSel(${s.id})">
          ${songArtHTML(s,36)}
          <div style="flex:1">
            <div style="font-size:14px;font-weight:500">${s.title}</div>
            <div style="font-size:12px;color:var(--text3)">${s.artist}</div>
          </div>
          <div class="check-circle" id="chk-${s.id}"></div>
        </div>
      `).join('')}
      ${avail.length===0?`<div style="text-align:center;padding:24px;color:var(--text3)">All songs already in this playlist!</div>`:''}
    </div>
    <div class="modal-actions">
      <button class="btn btn-ghost" onclick="dismissModal()">Cancel</button>
      <button class="btn btn-primary" onclick="confirmAddSongs(${plId})">Add Selected 🎵</button>
    </div>
  `);
  window._addSel=sel;
  window.toggleAddSel=id=>{
    if(sel.has(id)){sel.delete(id);document.getElementById('ais-'+id).classList.remove('selected');const c=document.getElementById('chk-'+id);c.classList.remove('checked');c.textContent='';}
    else{sel.add(id);document.getElementById('ais-'+id).classList.add('selected');const c=document.getElementById('chk-'+id);c.classList.add('checked');c.textContent='✓';}
  };
  window.confirmAddSongs=plId=>{
    const pl2=playlists.find(p=>p.id===plId);
    sel.forEach(id=>pl2.songs.push(id));
    showToast(`${sel.size} songs added 🌸`);dismissModal();renderSidebar();renderPlaylistView(plId);
  };
}

// ── TOAST ─────────────────────────────────────────────────────────────────────
let _toastT=null;
function showToast(msg){
  const t=document.getElementById('toast');t.textContent=msg;t.style.display='block';
  clearTimeout(_toastT);_toastT=setTimeout(()=>t.style.display='none',2500);
}

// ── REFRESH ───────────────────────────────────────────────────────────────────
function refreshView(){
  if(currentView==='home') renderHome();
  else if(currentView==='playlist'&&currentPlaylistId) renderPlaylistView(currentPlaylistId);
  else if(currentView==='liked') renderSongListView('Liked Songs','💖',songs.filter(s=>s.liked));
  else if(currentView==='download') renderSongListView('Downloads','⬇️',songs.filter(s=>s.downloaded));
  else if(currentView==='queue') renderQueue();
  else if(currentView==='search') renderSearch(document.getElementById('searchInput').value);
}

// ── INIT ──────────────────────────────────────────────────────────────────────
renderSidebar();
renderHome();