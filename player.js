// One audio element for every view. No source is loaded until a user plays.
const audio = new Audio();
const storageKey = "poodyfy.v2";
let storageOK = true;

function defaults() {
  return {
    name: "Guest", avatar: 0, likes: [], recent: [], following: [], local: [],
    playlists: [
      { id: 1, name: "Cairo Nights", ids: [11, 9, 0, 2, 15] },
      { id: 2, name: "Indie Mix", ids: [1, 12, 10, 6, 7, 13] },
      { id: 3, name: "After Hours", ids: [3, 4, 5, 8, 14] }
    ],
    current: 0, position: 0, volume: 75, shuffle: false, repeat: "off",
    order: allSongs, queue: allSongs
  };
}

function restore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved) return defaults();
    if (!Array.isArray(saved.local) || !Array.isArray(saved.playlists)) return defaults();
    for (const item of saved.local) {
      if (Number.isSafeInteger(item.id) && item.id >= 100 && typeof item.title === "string") {
        tracks.set(item.id, localTrack(item));
      }
    }
    for (const key of ["likes", "recent", "queue", "order"]) {
      saved[key] = saved[key].filter(id => tracks.has(id));
    }
    saved.following = saved.following.filter(key => Object.hasOwn(artists, key));
    saved.playlists = saved.playlists.filter(p => Number.isSafeInteger(p.id) && typeof p.name === "string");
    for (const p of saved.playlists) p.ids = p.ids.filter(id => tracks.has(id));
    if (!tracks.has(saved.current) || !saved.queue.includes(saved.current)) return defaults();
    return { ...defaults(), ...saved };
  } catch {
    storageOK = false;
    return defaults();
  }
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    if (storageOK) notice("Browser storage is full or disabled. Changes are temporary.");
    storageOK = false;
  }
}

function localTrack(item) {
  return { id: item.id, title: item.title, artist: "Local file", by: [], art: "logo.png", src: "" };
}

const state = restore();
audio.volume = state.volume / 100;
let loadedId = null;
let playing = false;
let lastSaved = 0;
let requestId = 0;
let resumeAt = 0;

// Take a snapshot so browsing, changing searches or reordering recents
// cannot change the next song while this queue is playing.
function setQueue(ids, first) {
  state.order = [...ids];
  state.queue = [...ids];
  if (!state.shuffle) return;
  const rest = ids.filter(id => id !== first);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  state.queue = [first, ...rest];
}

function toggleShuffle() {
  state.shuffle = !state.shuffle;
  setQueue(state.order, state.current);
  save();
  syncPlayer();
}

function toggleRepeat() {
  state.repeat = { off: "all", all: "one", one: "off" }[state.repeat];
  notice("Repeat " + state.repeat);
  save();
  syncPlayer();
}

function changeVolume(value) {
  state.volume = Math.max(0, Math.min(100, value));
  audio.volume = state.volume / 100;
  save();
  syncVolume();
}

function failed() {
  if (loadedId === null) return;
  playing = false;
  loadedId = null;
  requestId++;
  syncPlayer();
  if (dialog.open && $("#bigArt")) dialog.close();
  const track = tracks.get(state.current);
  notice("Can’t play " + track.title + ". Check the file or choose local audio.", true);
}

async function start(id, restart = false) {
  const track = tracks.get(id);
  if ($("#notice [data-action=files]")) $("#notice").hidden = true;
  if (id !== state.current || restart) state.position = 0;
  const request = ++requestId;
  if (loadedId !== id) {
    playing = false;
    audio.pause();
  }
  state.current = id;
  playing = true;
  if (loadedId !== id) {
    loadedId = id;
    if (!track.src) {
      failed();
      save();
      return;
    }
    resumeAt = state.position;
    audio.src = track.src;
  } else if (restart || audio.ended) {
    audio.currentTime = 0;
  }
  save();
  syncPlayer();
  try {
    await audio.play();
    if (request !== requestId) return;
    state.recent = [id, ...state.recent.filter(other => other !== id)].slice(0, 50);
    save();
    syncPlayer();
    refreshHistory();
  } catch {
    if (request === requestId) failed();
  }
}

function toggle(id = state.current, ids) {
  if (ids && (id !== state.current || ids.join() !== state.order.join())) setQueue(ids, id);
  if (id === state.current && playing) {
    requestId++;
    playing = false;
    audio.pause();
    storeTime();
    syncPlayer();
  } else {
    start(id);
  }
}

function step(direction, automatic = false) {
  const { queue, current, repeat } = state;
  const index = queue.indexOf(current);
  if (automatic && repeat === "one") return start(current, true);
  if (automatic && index === queue.length - 1 && repeat === "off") {
    playing = false;
    audio.currentTime = 0;
    state.position = 0;
    save();
    syncPlayer();
    return;
  }
  start(queue[(index + direction + queue.length) % queue.length], true);
}

function storeTime() {
  if (loadedId === state.current && audio.readyState >= 1 && !resumeAt) {
    state.position = audio.currentTime;
  }
  save();
}

audio.addEventListener("loadedmetadata", () => {
  if (loadedId !== state.current) return;
  if (resumeAt > 0 && resumeAt < audio.duration) audio.currentTime = resumeAt;
  resumeAt = 0;
  storeTime();
  syncTime();
});
audio.addEventListener("timeupdate", () => {
  if (loadedId !== state.current || audio.readyState < 1 || resumeAt) return;
  state.position = audio.currentTime;
  syncTime();
  if (Date.now() - lastSaved > 2000) {
    save();
    lastSaved = Date.now();
  }
});
audio.addEventListener("ended", () => step(1, true));
audio.addEventListener("playing", () => {
  if (loadedId === state.current && !audio.paused) {
    playing = true;
    syncPlayer();
  }
});
audio.addEventListener("error", () => { if (audio.error) failed(); });
audio.addEventListener("pause", () => {
  if (audio.paused && !audio.ended && playing) {
    playing = false;
    storeTime();
    syncPlayer();
  }
});
window.addEventListener("pagehide", storeTime);
document.addEventListener("visibilitychange", () => { if (document.hidden) storeTime(); });
