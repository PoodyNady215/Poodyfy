// The keys stay the same when a name, image or display order changes.
const artists = {
  amr:    ["Amr Diab", "Amr_Diab", "عمرو دياب عمر دياب الهضبة 3amr diab 3amro dyab amro diab el hadaba"],
  billie: ["Billie Eilish", "Billie_Eilish", "بيلي ايليش بيلي ايلييش بيللي ايليش"],
  wegz:   ["Wegz", "Wegz", "ويجز ويقز wegz wegzz"],
  gaga:   ["Lady Gaga", "Lady_Gaga", "ليدي جاجا ليدي غاغا"],
  tame:   ["Tame Impala", "Tame_Impala", "تيم امبالا"],
  elissa: ["Elissa", "Elisa", "اليسا elisa"],
  lege:   ["Lege-Cy", "Lege_Cy", "ليجي سي ليجيسي legacy"],
  bruno:  ["Bruno Mars", "Bruno_Mars", "برونو مارس"],
  girl:   ["girl in red", "Girl_In_Red", "جيرل ان ريد"],
  arctic: ["Arctic Monkeys", "Arctic_Monkeys", "اركتك مونكيز اركتيك مونكيز"],
  band:   ["The Neighbourhood", "The_Neighbourhood", "the neighborhood ذا نيبرهود nbhd"],
  sabrina:["Sabrina Carpenter", "Sabrina_Carpenter", "سابرينا كاربنتر"],
  faces:  ["The Long Faces", "7", "ذا لونج فيسز"]
};

function song(id, title, by, aliases = "") {
  return {
    id, title, by, aliases,
    artist: by.map(key => artists[key][0]).join(", "),
    src: id === 0 ? "Khalik_Maaya.mp3" : "audio/" + id + ".mp3",
    art: id === 0 ? "img/El_Hadaba.jpg" : "img/" + id + ".jpg"
  };
}

const catalog = [
  song(0, "Khalik Maaya", ["amr"], "خليك معايا خليك معاي خليک معايا khallik ma3aya khalik ma3aya khaleek maaya 5aleek ma3aya 5alik ma3aya"),
  song(1, "Let It Happen", ["tame"], "ليت ات هابن"),
  song(2, "Ayshalak", ["elissa"], "عايشالك عيشالك 3ayshalak aayshalak"),
  song(3, "Birds of a Feather", ["billie"], "بيردز اوف ا فذر"),
  song(4, "Chihiro", ["billie"], "تشيهيرو شيهيرو"),
  song(5, "Wildflower", ["billie"], "وايلد فلاور"),
  song(6, "We Fell in Love in October", ["girl"], "we fall in love in october"),
  song(7, "Jane!", ["faces"], "جين"),
  song(8, "Die With a Smile", ["gaga", "bruno"], "داي ويذ ا سمايل"),
  song(9, "Placebo", ["lege"], "بلاسيبو بلاسبيو"),
  song(10, "Reflections", ["band"], "ريفلكشنز"),
  song(11, "Kan Nefsy", ["wegz"], "كان نفسي kan nefsi kan nafsy"),
  song(12, "505", ["arctic"], "٥٠٥"),
  song(13, "The Less I Know the Better", ["tame"]),
  song(14, "Sweater Weather", ["band"], "سويتر ويذر"),
  song(15, "Tamally Maak", ["amr"], "تملي معاك تملى معاك تملي معك تمالى معاك tamally ma3ak tamaly maak tamaly ma3ak tamalli maak tamalli ma3ak tamally ma'ak")
];

const tracks = new Map(catalog.map(track => [track.id, track]));
const allSongs = catalog.map(track => track.id);
const popular = [1, 8, 3, 11, 15, 6, 9, 12, 2, 7, 10, 5, 13, 14, 0, 4];
const featured = [4, 15, 11, 1];

function normalize(value) {
  return value.toLowerCase().normalize("NFKD")
    .replace(/[\p{M}ـ]/gu, "").replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, n => "٠١٢٣٤٥٦٧٨٩".indexOf(n))
    .replace(/[^\p{L}\p{N}]/gu, "");
}

function matches(query, text) {
  const haystack = normalize(text);
  return query.trim().split(/\s+/).every(word => haystack.includes(normalize(word)));
}

function artistText(key) {
  const [name, , aliases] = artists[key];
  return name + " " + aliases;
}

function findTracks(query) {
  return [...tracks.values()].filter(track => matches(query,
    [track.title, track.artist, track.aliases, ...track.by.map(artistText)].join(" ")
  )).map(track => track.id);
}
