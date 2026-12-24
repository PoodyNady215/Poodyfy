// Local SVG paths keep the interface available offline.
const paths = {
  discover: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16.6 7.4l-3 6.2-6.2 3 3-6.2z",
  artists: "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12.5 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 3.3a4 4 0 0 1 0 7.4 M17 14.4a5 5 0 0 1 5 5V21",
  library: "M3 4v16M8 4v16M13 4v16M17 4l4 16",
  heart: "M12 21 3.6 12.6C-1.6 6.8 6.2-.5 12 5.8 17.8-.5 25.6 6.8 20.4 12.6Z",
  recent: "M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2",
  stars: "M10 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9zM19 2v6M16 5h6M20 17v4M18 19h4",
  folder: "M2 7V5a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v2H6a2 2 0 0 0-2 1.5L2 19V7m0 12q0 2 2 2h14q2 0 2-2l2-9",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5",
  keyboard: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M6 9h.2M10 9h.2M14 9h.2M18 9h.2M6 12h.2M10 12h.2M14 12h.2M18 12h.2M9 15h6",
  queue: "M3 5h18M3 11h10M3 17h8M16 14l6 4-6 4z",
  wave: "M3 10v4M7.5 6v12M12 2v20M16.5 7v10M21 10v4",
  play: "M6 4.8Q6 3 7.6 4L20 11.2q1.2.8 0 1.6L7.6 20Q6 21 6 19.2Z",
  pause: "M5 4h5v16H5zM14 4h5v16h-5z",
  next: "M5 5l11 7-11 7zM18 5h1v14h-1z",
  previous: "M19 5 8 12l11 7zM5 5h1v14H5z",
  shuffle: "M3 6h2c6 0 8 12 14 12h2M18 15l3 3-3 3M3 18h2q2 0 4-3M15 8q2-2 4-2h2M18 3l3 3-3 3",
  repeat: "M3 11V9q0-4 4-4h14l-3-3M21 5l-3 3M21 13v2q0 4-4 4H3l3 3M3 19l3-3",
  volume: "M2 9h4l5-4v14l-5-4H2zM15 8q4 4 0 8M18 5q7 7 0 14",
  mute: "M2 9h4l5-4v14l-5-4H2zM16 9l6 6M22 9l-6 6",
  expand: "M14 4h6v6M20 4l-6 6M10 20H4v-6M4 20l6-6",
  plus: "M12 4v16M4 12h16", check: "M4 12l5 5L20 6",
  close: "M6 6l12 12M18 6 6 18", menu: "M3 6h18M3 12h18M3 18h18",
  left: "M15 6l-6 6 6 6", right: "M9 6l6 6-6 6", down: "M6 9l6 6 6-6",
  more: "M5 12h.1M12 12h.1M19 12h.1",
  note: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0"
};

function icon(key, filled = false) {
  const solid = filled || ["play","pause","next","previous"].includes(key);
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${solid ? "currentColor" : "none"}"
    stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"
    stroke-width="${key === "more" ? 3.5 : 1.85}"><path d="${paths[key]}"/></svg>`;
}
