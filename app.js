const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const content = $("#content");
const search = $("#query");
const dialog = $("dialog");
const sidebar = $("#sidebar");
let slide = 0;
let page = "discover";
let selected = "";
let toastTimer;
let lastVolume = state.volume || 75;
let lists = [];

function escapeText(value) {
  const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, char => entities[char]);
}

function notice(message, pick = false) {
  clearTimeout(toastTimer);
  const box = $("#notice");
  box.hidden = false;
  box.innerHTML = escapeText(message) + (pick ? ' <button data-action="files">Choose files</button>' : "");
  toastTimer = setTimeout(() => box.hidden = true, pick ? 7000 : 3000);
}

function button(action, symbol, label, data = "", css = "") {
  const text = escapeText(label);
  return `<button data-action="${action}" class="${css}" title="${text}" aria-label="${text}" ${data}>${icon(symbol)}</button>`;
}

function cover(track) {
  return `<img src="${track.art}" alt="">`;
}

function portrait(key) {
  return `<img class="portrait" src="img/${artists[key][1]}.jpg" alt="">`;
}

function details(track) {
  return `<span class="details"><strong dir="auto">${escapeText(track.title)}</strong>
    <small>${escapeText(track.artist)}</small></span>`;
}

function recommendations() {
  const likedArtists = state.likes.flatMap(id => tracks.get(id).by);
  const score = id => likedArtists.filter(key => tracks.get(id).by.includes(key)).length;
  const rotation = [...popular.slice(6), ...popular.slice(0,6)];
  const unseen = rotation.filter(id => !state.likes.includes(id));
  return unseen.length ? unseen.sort((a, b) => score(b) - score(a)) : popular;
}

function playlist() {
  return state.playlists.find(p => p.id === Number(selected));
}

const destinations = {
  discover: ["Discover", "discover"], artists: ["Artists", "artists"],
  library: ["Your library", "library"], likes: ["Liked songs", "heart"],
  recent: ["Recently played", "recent"], picks: ["For you", "stars"],
  local: ["Local files", "folder"], songs: ["Popular songs", "note"],
  queue: ["Play queue", "queue"], search: ["Search", "search"]
};

function navLink(key) {
  const [title, symbol] = destinations[key];
  return `<a href="#${key}" ${page === key ? 'aria-current="page"' : ""}>${icon(symbol)}${title}</a>`;
}

function playlistArt(p) {
  return p.ids.length ? cover(tracks.get(p.ids[0])) : `<span class="blank">${icon("note")}</span>`;
}

const colors = ["#abefbc", "#ceb7ff", "#ffa990", "#8ed8fc", "#ffdd78"];
function avatar(index) {
  const initials = String(state.name).split(/\s+/).slice(0, 2).map(word => [...word][0]).join("").toUpperCase();
  return `<span class="avatar" style="background:${colors[index]}">${escapeText(initials)}</span>`;
}

function renderNav() {
  sidebar.innerHTML = `
    <div class="brandRow"><a class="brand" href="#discover"><span></span>Poodyfy</a>
      ${button("close-menu", "close", "Close menu")}</div>
    <nav aria-label="Browse">${["discover","artists","library"].map(navLink).join("")}</nav>
    <h2>Your music</h2>
    <nav aria-label="Your music">${["likes","recent","picks"].map(navLink).join("")}</nav>
    <h2>Playlists ${button("new","plus","Create playlist")}</h2>
    <nav class="playlists" aria-label="Playlists">
      ${state.playlists.map(p => `<a href="#playlist/${p.id}" ${page === "playlist" && p === playlist() ? 'aria-current="page"' : ""}>
        ${playlistArt(p)}<span dir="auto">${escapeText(p.name)}</span></a>`).join("") ||
      '<button data-action="new">Create a playlist</button>'}
    </nav>
    <nav class="bottom" aria-label="Device">${navLink("local")}</nav>`;
  $("#profile").innerHTML = avatar(state.avatar) + `<span dir="auto">${escapeText(state.name)}</span>` + icon("down");
}

// Render a list once and give every play button the same queue context.
function listIndex(ids) {
  return lists.push(ids) - 1;
}

function playButton(id, list, css = "") {
  return button("track", "play", "Play", `data-id="${id}" data-list="${list}"`, css);
}

function followButton(key) {
  const followed = state.following.includes(key);
  return `<button class="pill outline" data-action="follow" data-key="${key}" aria-pressed="${followed}">
    ${icon(followed ? "check" : "plus")}${followed ? "Following" : "Follow"}</button>`;
}

function hero() {
  const id = featured[slide];
  const track = tracks.get(id);
  const key = track.by[0];
  const image = id === 4 ? "bg.png" : "img/" + artists[key][1] + ".jpg";
  return `<section class="hero slide${slide}" aria-label="Featured tracks" style="--hero:url('${image}')">
    <div class="eyebrow">${icon("wave")} Featured track</div>
    <h1>${track.title}</h1>
    <a href="#artist/${key}">${portrait(key)}${track.artist}${icon("right")}</a>
    <div class="actions">${playButton(id, listIndex([id, ...popular.filter(other => other !== id)]), "pill primary")}${followButton(key)}</div>
    <div class="dots">${featured.map((item,i) => `<button aria-label="Feature ${tracks.get(item).title}" aria-pressed="${slide === i}" data-action="slide" data-slide="${i}"></button>`).join("")}</div>
    <div class="arrows">${button("prev-slide","left","Previous feature")}${button("next-slide","right","Next feature")}</div>
  </section>`;
}

function heading(title, route = "") {
  return `<div class="heading"><h2>${title}</h2>${route ? `<a href="#${route}">See all ${icon("right")}</a>` : ""}</div>`;
}

function cards(ids, title, route) {
  const list = listIndex(ids);
  return heading(title, route) + `<div class="cards">${ids.slice(0,6).map(id => {
    const t = tracks.get(id);
    return `<article data-song="${id}">
      <div class="art">${cover(t)}${playButton(id,list)}</div>
      <div class="caption">${details(t)}${button("more","more","Options for " + t.title, `data-id="${id}"`)}</div>
    </article>`;
  }).join("")}</div>`;
}

function people(keys, strip = false) {
  return `<div class="people ${strip ? "strip" : ""}">${keys.map(key =>
    `<a href="#artist/${key}">${portrait(key)}<strong>${artists[key][0]}</strong></a>`
  ).join("")}</div>`;
}

function empty(text, link = "discover", action = "Explore music") {
  return `<div class="empty">${icon("note")}<p>${text}</p><a href="#${link}">${action}</a></div>`;
}

function rows(ids) {
  const list = listIndex(ids);
  return `<div class="rows">${ids.map((id, i) => {
    const track = tracks.get(id);
    return `<div class="track" data-song="${id}">
      <span class="number">${String(i+1).padStart(2,"0")}</span>
      <button data-action="track" data-id="${id}" data-list="${list}">
        <span class="thumb">${cover(track)}<span></span></span>${details(track)}
      </button>
      ${button("like","heart","Like",`data-id="${id}"`)}
      ${button("more","more","Options for " + track.title,`data-id="${id}"`)}
    </div>`;
  }).join("")}</div>`;
}

function playlistLinks(items) {
  return `<div class="tiles">${items.map(p => `<a href="#playlist/${p.id}">${playlistArt(p)}
    <span class="details"><strong dir="auto">${escapeText(p.name)}</strong><small>${count(p.ids)}</small></span></a>`).join("")}</div>`;
}

function count(ids) {
  return ids.length + (ids.length === 1 ? " song" : " songs");
}

function library() {
  return `<div class="tiles">
    ${["likes","recent","local"].map(key => `<a href="#${key}">${icon(destinations[key][1])}${destinations[key][0]}</a>`).join("")}
    </div><div class="heading"><h2>Playlists</h2><button data-action="new" class="pill outline">${icon("plus")}New playlist</button></div>
    ${playlistLinks(state.playlists)}
    ${heading("Following","artists")}
    ${state.following.length ? people(state.following) : empty("Follow artists to see them here.", "artists", "Browse artists")}`;
}

function searchResults() {
  const q = search.value;
  const keys = Object.keys(artists).filter(key => matches(q, artistText(key)));
  const ids = findTracks(q);
  const items = state.playlists.filter(p => matches(q,p.name));
  return (keys.length ? heading("Artists") + people(keys) : "") +
    (items.length ? heading("Playlists") + playlistLinks(items) : "") +
    (ids.length ? heading("Songs") + rows(ids) : "") ||
    empty("No matches. Try a song or artist in Arabic or English.");
}

function view() {
  if (page === "discover") return hero() + cards(popular,"Popular songs","songs") +
    heading("Popular artists","artists") + people(Object.keys(artists).slice(0,8), true) +
    cards(recommendations(), "For you", "picks");
  const title = `<h1>${destinations[page]?.[0] || ""}</h1>`;
  if (page === "search") return title + searchResults();
  if (page === "artists") return title + people(Object.keys(artists));
  if (page === "library") return title + library();
  if (page === "artist") {
    if (!Object.hasOwn(artists, selected)) return empty("Artist unavailable.");
    const ids = allSongs.filter(id => tracks.get(id).by.includes(selected));
    return `<div class="artistHead">${portrait(selected)}<div>
      <span class="eyebrow">Artist</span><h1>${artists[selected][0]}</h1>${followButton(selected)}
      </div></div>` + heading("Songs") + (ids.length ? rows(ids) : empty("No songs by this artist in this catalog yet.", "artists", "Browse artists"));
  }
  if (page === "playlist") {
    const p = playlist();
    if (!p) return empty("Playlist unavailable.", "library", "Your library");
    return `<span class="eyebrow">Playlist · ${count(p.ids)}</span><h1 dir="auto">${escapeText(p.name)}</h1>
      <div class="actions">
        <button data-action="edit" class="pill outline">Rename</button>
        <button data-action="delete" class="pill outline">Delete</button>
        <button data-action="add-songs" class="pill primary">${icon("plus")}Add songs</button>
      </div>` + (p.ids.length ? rows(p.ids) : empty("Add songs to start this playlist."));
  }
  if (page === "local") {
    const ids = [...tracks.values()].filter(t => t.src.startsWith("blob:")).map(t => t.id);
    return title + `<p>Choose audio from this device. Files stay here. Select them again after reloading.</p>
      <button class="pill primary" data-action="files">${icon("folder")}Choose files</button>` + rows(ids);
  }
  const groups = { recent: state.recent, likes: state.likes, picks: recommendations(), songs: popular, queue: state.queue };
  const hint = page === "picks" ? "Songs by artists you like come first, followed by popular picks." :
    page === "queue" ? "Select a song to play it in this order." : "";
  const ids = groups[page];
  return title + (hint ? `<p>${hint}</p>` : "") +
    (ids.length ? rows(ids) : empty(page === "likes" ? "Tap a heart to save a song." : "Your listening history will appear here."));
}

function render() {
  const active = document.activeElement;
  const match = active.dataset.action && content.contains(active)
    ? [active.dataset.action, active.dataset.id, active.dataset.key] : null;
  lists = [];
  renderNav();
  content.innerHTML = view();
  document.title = "Poodyfy • " + (destinations[page]?.[0] || $("main h1")?.textContent || "Music");
  syncPlayer();
  if (match) {
    const target = [...$$("main button")].find(b => b.dataset.action === match[0] && b.dataset.id === match[1] && b.dataset.key === match[2]);
    (target || content).focus({preventScroll:true});
  }
}

function refreshHistory() {
  if (page === "recent") render();
}

function route() {
  if (dialog.open) dialog.close();
  menu(false);
  search.value = "";
  [page, selected] = location.hash.slice(1).split("/");
  const profile = page === "profile";
  if (!["artist","playlist","discover","artists","library","recent","likes","songs","picks","local","queue"].includes(page)) page = "discover";
  render();
  window.scrollTo(0,0);
  if (!profile && document.activeElement !== search) content.focus({preventScroll:true});
  if (profile) {
    history.replaceState(null, "", "#discover");
    profileDialog();
  }
}

function clock(seconds) {
  const value = Math.floor(seconds || 0);
  return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
}

function progress(input, value, max) {
  input.max = max || 1;
  input.value = value;
  input.style.setProperty("--fill", (max ? value / max * 100 : 0) + "%");
}

function syncTime() {
  const duration = loadedId === state.current && Number.isFinite(audio.duration) ? audio.duration : 0;
  $$(".elapsed").forEach(el => el.textContent = clock(state.position));
  $$(".duration").forEach(el => el.textContent = duration ? clock(duration) : "–:––");
  $$(".seek").forEach(input => {
    input.disabled = !duration;
    progress(input, state.position, duration);
    input.setAttribute("aria-valuetext", clock(state.position) + " of " + clock(duration));
  });
}

function label(el, text) {
  el.title = text;
  el.setAttribute("aria-label", text);
}

function syncVolume() {
  $$(".level").forEach(el => progress(el, state.volume, 100));
  $$('[data-action="mute"]').forEach(el => {
    el.innerHTML = icon(state.volume ? "volume" : "mute");
    label(el, state.volume ? "Mute" : "Unmute");
  });
}

function syncPlayer() {
  const t = tracks.get(state.current);
  $("#current").innerHTML = cover(t) + details(t);
  $("#current").setAttribute("aria-label", "Now playing: " + t.title + " by " + t.artist);
  if ($("#bigArt")) $("#bigArt").innerHTML = cover(t) + details(t);
  $$("[data-song]").forEach(el => {
    el.classList.toggle("active", Number(el.dataset.song) === t.id);
  });
  $$('[data-action="toggle"],[data-action="track"]').forEach(el => {
    const id = Number(el.dataset.id ?? state.current);
    const on = playing && id === state.current;
    const symbol = icon(on ? "pause" : "play");
    label(el, (on ? "Pause " : "Play ") + tracks.get(id).title);
    if (el.querySelector(".thumb")) el.querySelector(".thumb span").innerHTML = symbol;
    else el.innerHTML = symbol + (el.classList.contains("pill") ? (on ? "Pause" : "Play now") : "");
    el.classList.toggle("playing", on);
  });
  $$('[data-action="like"]').forEach(el => {
    const id = Number(el.dataset.id ?? state.current);
    const liked = state.likes.includes(id);
    el.innerHTML = icon("heart", liked);
    label(el, (liked ? "Unlike " : "Like ") + tracks.get(id).title);
    el.setAttribute("aria-pressed", liked);
  });
  $$('[data-action="shuffle"]').forEach(el => el.setAttribute("aria-pressed", state.shuffle));
  $$('[data-action="repeat"]').forEach(el => {
    el.setAttribute("aria-pressed", state.repeat !== "off");
    label(el, "Repeat: " + state.repeat);
    el.innerHTML = icon("repeat") + (state.repeat === "one" ? "<b>1</b>" : "");
  });
  $$('[data-action="queue"]').forEach(el => el.setAttribute("aria-pressed", page === "queue"));
  syncTime();
  syncVolume();
}

function popup(title, body) {
  dialog.innerHTML = `<div class="heading"><h2 id="dialogTitle">${escapeText(title)}</h2>
    ${button("close","close","Close")}</div>${body}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  (dialog.querySelector("[autofocus]") || dialog.querySelector("button")).focus();
}

function profileDialog() {
  popup("Local profile", `<p>Saved in this browser only. No account or password.</p>
    <form id="person">
      <label>Display name<input name="title" type="text" required maxlength="32" autofocus dir="auto" value="${escapeText(state.name)}"></label>
      <fieldset><legend>Avatar color</legend>
      ${colors.map((color, i) => `<label><input type="radio" name="avatar" value="${i}" ${i === state.avatar ? "checked" : ""} aria-label="${["Mint","Purple","Peach","Blue","Gold"][i]}">${avatar(i)}</label>`).join("")}
      </fieldset>
      <button class="pill primary">Save profile</button>
    </form>`);
}

function playlistDialog(edit, id) {
  popup(edit ? "Rename playlist" : "New playlist", `
    <form id="playlistForm" data-edit="${edit}" data-id="${id ?? ""}">
      <label>Playlist name<input type="text" name="title" required maxlength="64" dir="auto" autofocus
        placeholder="My playlist" value="${edit ? escapeText(playlist().name) : ""}"></label>
      <button class="pill primary">${edit ? "Save changes" : "Create playlist"}</button>
    </form>`);
}

function options(id) {
  const t = tracks.get(id);
  const liked = state.likes.includes(id);
  popup(t.title, `<div class="options">
    <button data-action="like" data-id="${id}">${icon("heart",liked)}${liked ? "Remove from liked songs" : "Like song"}</button>
    <button data-action="add" data-id="${id}">${icon("plus")}Add to playlist</button>
    ${page === "playlist" ? `<button data-action="remove" data-id="${id}">${icon("close")}Remove from playlist</button>` : ""}
    ${t.by.map(key => `<a href="#artist/${key}">${portrait(key)}${artists[key][0]}</a>`).join("")}
  </div>`);
}

function choosePlaylist(id) {
  popup("Add to playlist", `<div class="options">
    <button data-action="new" data-id="${id}">${icon("plus")}New playlist</button>
    ${state.playlists.map(p => `<button data-action="insert" data-id="${id}" data-key="${p.id}" ${p.ids.includes(id) ? "disabled" : ""}>
      ${playlistArt(p)}${escapeText(p.name)} ${p.ids.includes(id) ? icon("check") : ""}
    </button>`).join("")}</div>`);
}

function addSongs() {
  const p = playlist();
  popup("Edit songs", `<div class="options">${[...tracks.values()].map(t =>
    `<button data-action="membership" data-id="${t.id}" aria-pressed="${p.ids.includes(t.id)}">
      ${cover(t)}${details(t)}${icon(p.ids.includes(t.id) ? "check" : "plus")}</button>`
  ).join("")}</div>`);
}

function expand() {
  popup("Now playing", `<div id="bigArt"></div>
    ${$(".transport").outerHTML}
    <div class="actions">${button("like","heart","Like")}${$(".volume").outerHTML}
    ${button("queue","queue","Play queue")}</div>`);
  syncPlayer();
}

function help() {
  const shortcuts = {
    "Space":"Play or pause", "← / →":"Seek 5 seconds", "Shift + ← / →":"Previous or next",
    "↑ / ↓":"Change volume", "M":"Mute or unmute", "L":"Like or unlike", "S":"Shuffle",
    "R":"Repeat", "/":"Search", "?":"Shortcuts", "Esc":"Close or clear search"
  };
  popup("Keyboard shortcuts", Object.entries(shortcuts).map(([key,text]) =>
    `<p class="shortcut">${text}<kbd>${key}</kbd></p>`).join(""));
}

dialog.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  const fields = new FormData(form);
  const name = fields.get("title").trim();
  if (!name) {
    const input = form.elements.namedItem("title");
    input.setCustomValidity("Enter a name.");
    input.oninput = () => input.setCustomValidity("");
    input.reportValidity();
    return;
  }
  if (form.id === "person") {
    state.name = name;
    state.avatar = Number(fields.get("avatar"));
  } else if (form.dataset.edit === "true") {
    playlist().name = name;
  } else {
    const id = Date.now();
    const ids = form.dataset.id === "" ? [] : [Number(form.dataset.id)];
    state.playlists.push({ id, name, ids });
    if (!ids.length) location.hash = "playlist/" + id;
  }
  dialog.close();
  save();
  render();
  notice(storageOK ? "Saved in this browser" : "Saved for this session only");
});

function toggleItem(array, value) {
  if (array.includes(value)) array.splice(array.indexOf(value),1);
  else array.unshift(value);
}

function menu(open) {
  const mobile = matchMedia("(max-width: 800px)").matches;
  document.body.classList.toggle("open", open);
  $("#shade").hidden = !open;
  $("#menu").setAttribute("aria-expanded", open);
  sidebar.inert = mobile && !open;
  $("#page").inert = $("#player").inert = open;
  if (open) $('[data-action="close-menu"]').focus();
  else if (mobile && sidebar.contains(document.activeElement)) $("#menu").focus();
}

function go(key) {
  if (dialog.open) dialog.close();
  if (location.hash === "#" + key) route();
  else location.hash = key;
}

document.addEventListener("click", event => {
  const anchor = event.target.closest("a");
  if (anchor && anchor.hash === location.hash) {
    event.preventDefault();
    route();
    return;
  }
  const el = event.target.closest("[data-action]");
  if (!el) return;
  const { action, key, list } = el.dataset;
  const id = Number(el.dataset.id ?? state.current);
  switch (action) {
    case "menu": menu(true); break;
    case "close-menu": menu(false); break;
    case "close": dialog.close(); break;
    case "profile": profileDialog(); break;
    case "help": help(); break;
    case "track": toggle(id, page === "queue" ? undefined : lists[list]); break;
    case "toggle": toggle(); break;
    case "previous": step(-1); break;
    case "next": step(1); break;
    case "shuffle":
      toggleShuffle();
      if (page === "queue") render();
      break;
    case "repeat": toggleRepeat(); break;
    case "mute":
      if (state.volume) lastVolume = state.volume;
      changeVolume(state.volume ? 0 : lastVolume);
      break;
    case "queue": go(page === "queue" ? "discover" : "queue"); break;
    case "expand": expand(); break;
    case "prev-slide":
    case "next-slide":
    case "slide":
      slide = action === "slide" ? Number(el.dataset.slide) :
        (slide + (action === "next-slide" ? 1 : -1) + featured.length) % featured.length;
      render();
      if (action === "slide") $('[data-slide="' + slide + '"]').focus({preventScroll:true});
      break;
    case "like":
      toggleItem(state.likes, id);
      if (el.closest(".options")) dialog.close();
      save();
      render();
      break;
    case "follow":
      toggleItem(state.following, key);
      save();
      render();
      break;
    case "more": options(id); break;
    case "add": choosePlaylist(id); break;
    case "add-songs": addSongs(); break;
    case "membership":
      toggleItem(playlist().ids, id);
      el.setAttribute("aria-pressed", playlist().ids.includes(id));
      el.querySelector("svg").outerHTML = icon(playlist().ids.includes(id) ? "check" : "plus");
      save();
      render();
      break;
    case "new": menu(false); playlistDialog(false, el.dataset.id); break;
    case "edit": playlistDialog(true); break;
    case "delete":
      popup("Delete playlist?", `<p>${escapeText(playlist().name)} will be removed from this browser.</p>
        <div class="actions"><button class="pill outline" data-action="close">Cancel</button>
        <button class="pill danger" data-action="confirm">Delete playlist</button></div>`);
      break;
    case "confirm":
      state.playlists = state.playlists.filter(p => p !== playlist());
      save();
      go("library");
      break;
    case "insert":
      state.playlists.find(p => p.id === Number(key)).ids.push(id);
      dialog.close();
      save();
      render();
      notice("Added to playlist");
      break;
    case "remove":
      toggleItem(playlist().ids,id);
      dialog.close();
      save();
      render();
      break;
    case "files":
      $("#notice").hidden = true;
      $("#files").click();
      break;
  }
});

// Match original filenames first. Other files get local IDs and temporary URLs.
$("#files").addEventListener("change", event => {
  const chosen = [...event.target.files].filter(file =>
    file.type.startsWith("audio/") || /\.(mp3|m4a|wav|ogg|opus|flac)$/i.test(file.name));
  for (const file of chosen) {
    let t = catalog.find(song => song.src.split("/").pop().toLowerCase() === file.name.toLowerCase());
    if (!t) {
      const fingerprint = file.name + ":" + file.size + ":" + file.lastModified;
      let item = state.local.find(entry => entry.fingerprint === fingerprint);
      if (!item) {
        item = { id: 100 + state.local.length, title: file.name.replace(/\.[^.]+$/, ""), fingerprint };
        state.local.push(item);
        tracks.set(item.id, localTrack(item));
      }
      t = tracks.get(item.id);
    }
    if (loadedId === t.id) {
      storeTime();
      requestId++;
      audio.pause();
      playing = false;
      loadedId = null;
    }
    if (t.src.startsWith("blob:")) URL.revokeObjectURL(t.src);
    t.src = URL.createObjectURL(file);
  }
  event.target.value = "";
  save();
  if (chosen.length) go("local");
  else notice("Choose an audio file.");
});

function seek(seconds) {
  if (loadedId !== state.current || !Number.isFinite(audio.duration)) return;
  audio.currentTime = Math.max(0, Math.min(seconds, audio.duration));
  storeTime();
  syncTime();
}

document.addEventListener("input", event => {
  const el = event.target;
  if (el.matches(".level")) changeVolume(Number(el.value));
  if (el.matches(".seek")) seek(Number(el.value));
  if (el === search) {
    if (search.value.trim()) {
      page = "search";
      render();
      window.scrollTo(0,0);
    } else route();
  }
});

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.metaKey || event.altKey || dialog.open) return;
  if (document.body.classList.contains("open")) {
    if (event.key === "Escape") menu(false);
    return;
  }
  if (event.key === "Escape" && page === "search") return route();
  if (event.target.matches("input,textarea,select")) return;
  if (event.key === " " && event.target.closest("button,a")) return;
  const shortcuts = {
    " ": () => toggle(), "/": () => search.focus(), "?": help,
    arrowleft: () => event.shiftKey ? step(-1) : seek(audio.currentTime - 5),
    arrowright: () => event.shiftKey ? step(1) : seek(audio.currentTime + 5),
    arrowup: () => changeVolume(state.volume + 5),
    arrowdown: () => changeVolume(state.volume - 5),
    m: () => $('[data-action="mute"]').click(), l: () => $("#love").click(),
    s: () => $('[data-action="shuffle"]').click(), r: toggleRepeat
  };
  const run = shortcuts[event.key.toLowerCase()];
  if (run) {
    event.preventDefault();
    if (!event.repeat || event.key.startsWith("Arrow")) run();
  }
});

$("#glass").innerHTML = icon("search");
$("#menu").innerHTML = icon("menu");
$("#help").innerHTML = icon("keyboard");
$("#shade").onclick = () => menu(false);
matchMedia("(max-width: 800px)").addEventListener("change", () => menu(false));
for (const action of ["previous","next","expand","queue","shuffle"]) {
  const el = $("#player button[data-action='" + action + "']:not(#current)");
  el.innerHTML = icon(action);
  el.title = el.getAttribute("aria-label");
}
window.addEventListener("hashchange", route);
route();
if (!storageOK) notice("Saved data unavailable. Check browser storage.");
