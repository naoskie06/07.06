// --- Navigation & Sections ---
const letterText = document.getElementById('letterText');
const lettersList = document.getElementById('lettersList');
const PASSWORD = "070625";
const fullLetters = {
  letter1: { dear: "I" },
  letter2: { dear: "love" },
  letter3: { dear: "you" },
  letter4: { dear: "so" },
  letter5: { dear: "much" },
  letter6: { dear: "kriza camelle" }
};

let pendingLetterKey = null;
const unlockedLetters = new Set(); // keys of letters already unlocked

function renderLettersList(){
  if(!lettersList) return;
  lettersList.innerHTML = '';
  Object.keys(fullLetters).forEach(key => {
    const data = fullLetters[key];
    const card = document.createElement('div');
    card.className = 'preview-card letter-preview';
    card.dataset.key = key;

    if (unlockedLetters.has(key)) {
  card.classList.add('unlocked');
  card.setAttribute('tabindex', '0');

  const template = document.getElementById(key);
  const title = template?.querySelector('h2')?.innerText || 'Letter';

  card.innerHTML = `
    <div class="entry">
      <div class="date">${new Date().toLocaleString()}</div>
      <p><strong>${title}</strong></p>
      <p><em>Read letter →</em></p>
    </div>
  `;

  card.addEventListener('click', () => {
    closeLetterModal();
    showLetterModal(key);
  });

      // close any open modal and open this one
      card.addEventListener('click', ()=> { closeLetterModal(); showLetterModal(key); });
      card.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' ') { e.preventDefault(); closeLetterModal(); showLetterModal(key); } });
    } else {
      // show locked preview
      const template = document.getElementById(key);
      const firstParagraph = template
  ? template.querySelector("p")?.innerText || ""
  : "";

      const snippet = firstParagraph.slice(0, 80) + "...";
      const raw = (data.dear || 'note').trim();
      const classNames = raw.split(/\s+/).map(s=>s.replace(/[^A-Za-z0-9_-]/g,'').toLowerCase()).join(' ');
      card.innerHTML = `
        <div class="tags"><span class="tag ${classNames}">${raw}</span></div>
        <p class="preview-text">${snippet}</p>
        <div class="locked-overlay">🔒 Locked</div>`;
      card.addEventListener('click', ()=> { closeLetterModal(); openLetterRequest(key); });
    }

    lettersList.appendChild(card);
  });
}

// Show letter in modal
function showLetterModal(key){
  const modal = document.getElementById("letterModal");
  const body = document.getElementById("letterModalBody");
  const template = document.getElementById(key);

  if (!template) return;

  body.innerHTML = `
    <div class="date">${new Date().toLocaleString()}</div>
    ${template.innerHTML}
    <p><em>— R</em></p>
  `;

  modal.style.display = "flex";
}

function closeLetterModal(){
  const modal = document.getElementById('letterModal');
  if(modal) modal.style.display = 'none';
}

// Wire modal close handlers
document.addEventListener('click', (e)=>{
  const modal = document.getElementById('letterModal');
  if(!modal) return;
  if(e.target === modal) closeLetterModal();
});
const closeBtn = document.getElementById('closeLetterModal');
if(closeBtn) closeBtn.addEventListener('click', closeLetterModal);
// close modal on ESC
document.addEventListener('keydown', (e)=>{ if(e.key==='Escape') closeLetterModal(); });

const journalText = document.getElementById('journalText');
const entries = document.getElementById('entries');

function navigate(sectionId) {
  const main = document.getElementById('main');
  if (!main) return;
  main.classList.add('fade');
  setTimeout(() => {
    document.querySelectorAll('section').forEach(sec => sec.classList.add('hidden'));
    const target = document.getElementById(sectionId);
    if (target) target.classList.remove('hidden');
    main.classList.remove('fade');
  }, 200);
}

// Attach nav listeners for anchors with data-target (robust click handling)
document.querySelectorAll('nav a[data-target]').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const section = a.dataset.target;
    if (section) navigate(section);
  });
});

// Open a letter (from preview); show lock screen and remember which letter is requested
function openLetterRequest(key) {
  pendingLetterKey = key;
  const lock = document.getElementById('lockScreen');
  const content = document.getElementById('lettersContent');
  // show lock prompt but keep letters visible so users see the locked previews
  if (lock) lock.classList.remove('hidden');
  if (content) content.classList.remove('hidden');
  renderLettersList();
  const pw = document.getElementById('passwordInput');
  if (pw) pw.focus();
  navigate('letters');
}

function unlockLetters() {
  const input = document.getElementById('passwordInput').value;

  if (input === PASSWORD) {
    // hide lock, show letters section
    document.getElementById('lockScreen').classList.add('hidden');
    document.getElementById('lettersContent').classList.remove('hidden');

    if (pendingLetterKey && fullLetters[pendingLetterKey]) {
      const key = pendingLetterKey;

      // mark letter as unlocked
      unlockedLetters.add(key);
      pendingLetterKey = null;

      // rerender letters
      renderLettersList();

      // wait until fade/navigation finishes before showing modal
      setTimeout(() => {
        showLetterModal(key);
        document.getElementById('closeLetterModal')?.focus();
      }, 250); // >200ms to match navigate() fade
    }
  } else {
    alert('Incorrect password');
  }
}

// --- Journal Functions ---
function addEntry() {
  const text = journalText.value.trim();
  if(!text) return;
  const div = document.createElement('div');
  div.className = 'entry';
  div.innerHTML = `<div class="date">${new Date().toLocaleString()}</div><div>${text}</div>`;
  entries.prepend(div);
  journalText.value='';
}


function addLetter(){
  const text = letterText.value.trim();
  if(!text) return;
  const div = document.createElement('div');
  div.className = 'entry';
  div.innerHTML = `
    <div class="date">${new Date().toLocaleString()}</div>
    <p>${text}</p>
    <p><em>— Me</em></p>
  `;
  lettersList.prepend(div);
  letterText.value='';
}

// --- Playlist Functions ---
const items = document.querySelectorAll('input[name="slider"]');
const songInfos = document.querySelectorAll(".song-info");
const prevButton = document.getElementById("prev");
const nextButton = document.getElementById("next");
const pauseButton = document.getElementById("pause");
const progressEls = document.querySelectorAll(".progress");
const audioPlayer = document.getElementById("audioPlayer");
let currentIndex = 0;
let progressInterval;
let isPaused = false;

// Audio files mapping (add your audio files here)
const audioFiles = {
  0: 'music/You%20and%20Me.mp3',
  1: 'music/Kalapastangan.mp3',
  2: 'music/Libu-Libong%20Buwan.mp3',
  3: 'music/fallingforyou.mp3',
  4: 'music/About%20You.mp3',
  5: 'music/huling%20uyayi%20ko%2C%20sinta.mp3'
};

function updateActiveSong(index){
  items.forEach((item,i)=>{
    if(i===index){ 
      item.checked=true; 
      songInfos[i].classList.add("active");
      // Load and play audio file
      if(audioFiles[i]) {
        audioPlayer.src = audioFiles[i];
        audioPlayer.currentTime = 0;
        if(!isPaused) audioPlayer.play().catch(e => console.log('Audio playback prevented:', e));
      }
      // Only start the progress bar if we're not paused
      if(!isPaused) startProgressBar(progressEls[i],i);
    }
    else { songInfos[i].classList.remove("active"); progressEls[i].style.width='0%'; }
  });
}

// Allow clicking the cards (which toggle radios) to change the active song
items.forEach((item,i)=>{
  item.addEventListener('change', ()=>{
    if(item.checked){
      currentIndex = i;
      isPaused = false;
      pauseButton.textContent = '▐▐';
      updateActiveSong(i);
    }
  });
});

function startProgressBar(el, index){
  clearInterval(progressInterval);
  el.style.width='0%';
  
  // Update progress based on actual audio playback
  progressInterval = setInterval(() => {
    if(audioPlayer.duration) {
      const pct = (audioPlayer.currentTime / audioPlayer.duration) * 100;
      el.style.width = pct + '%';
      
      // When song ends, play next song
      if(pct >= 100) {
        clearInterval(progressInterval);
        nextButton.click();
      }
    }
  }, 100);
}

// Format time helper
function formatTime(seconds) {
  if(!seconds || !isFinite(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

prevButton.addEventListener("click",()=>{
  currentIndex=(currentIndex-1+items.length)%items.length; isPaused=false; pauseButton.textContent='▐▐'; updateActiveSong(currentIndex);
});
nextButton.addEventListener("click",()=>{
  currentIndex=(currentIndex+1)%items.length; isPaused=false; pauseButton.textContent='▐▐'; updateActiveSong(currentIndex);
});
pauseButton.addEventListener("click",()=>{
  if(!isPaused){ 
    clearInterval(progressInterval); 
    audioPlayer.pause();
    isPaused=true; 
    pauseButton.textContent='►'; 
  }
  else { 
    startProgressBar(progressEls[currentIndex],currentIndex); 
    audioPlayer.play().catch(e => console.log('Audio playback prevented:', e));
    isPaused=false; 
    pauseButton.textContent='▐▐'; 
  }
});

// Auto advance to next song when current song ends
audioPlayer.addEventListener('ended', () => {
  if(!isPaused) {
    nextButton.click();
  }
});

document.getElementById("favorite").addEventListener("click",function(){ this.classList.toggle("favorited"); });

// Initialize first song
updateActiveSong(currentIndex);

// Render letters list on load
renderLettersList();

// --- Memories Video 1: play/pause, format check, helpful errors ---
(function(){
  const video = document.getElementById('memoriesVideo1');
  const playBtn = document.getElementById('memPlay');
  const pauseBtn = document.getElementById('memPause');
  const status = document.getElementById('videoStatus1');
  const help = document.getElementById('videoHelp1');

  function fileExists(path){
    return fetch(path, { method: 'HEAD' }).then(r => r.ok).catch(()=>false);
  }

  async function prepareVideo(){
    if(!video) return;
    // Prefer mp4 if available and browser supports it
    const mp4El = video.querySelector('source[type="video/mp4"]');
    const mp4Path = mp4El ? mp4El.getAttribute('src') : null;
    const mp4Supported = !!video.canPlayType && video.canPlayType('video/mp4') !== '';
    const mp4Exists = mp4Path ? await fileExists(mp4Path) : false;
    if(mp4Supported && mp4Exists && mp4Path){
      // use the existing mp4 file
      video.src = mp4Path;
      video.load();
      help.textContent = '';
    } else {
      // keep MOV as source; do not display conversion help
      help.textContent = '';
    }
  }

  if(video){
    video.addEventListener('play', ()=>{ if(status) status.textContent = 'Playing'; });
    video.addEventListener('pause', ()=>{ if(status) status.textContent = 'Paused'; });
    video.addEventListener('ended', ()=>{ if(status) status.textContent = 'Ended'; });
    video.addEventListener('error', (e)=>{
      if(status) status.textContent = 'Error playing video';
      // Keep help area empty on error
      help.textContent = '';
      console.error('Video playback error', e);
    });
  }

  if(playBtn) playBtn.addEventListener('click', async ()=>{ await prepareVideo(); try{ if(video) await video.play(); }catch(e){ help.innerHTML = 'Playback blocked by browser; try clicking the native play control or use the Play button after interacting with the page.'; console.error(e); } });
  if(pauseBtn) pauseBtn.addEventListener('click', ()=>{ if(video) video.pause(); });

  // pre-check (do not auto-play)
  prepareVideo();
})();

// Ensure letters list re-renders when navigating to letters (keep previews visible)
document.querySelectorAll('nav a[data-target]').forEach(a => {
  a.addEventListener('click', (e) => {
    const section = a.dataset.target;
    if (section === 'letters') {
      renderLettersList();
    }
  });
});

document.getElementById("closeLetterModal").onclick = () => {
  document.getElementById("letterModal").style.display = "none";
};