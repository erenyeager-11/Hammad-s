const preloadables = {};
preloadables.images = [
  "/images/baked.jpg",
  "/images/chess_banner.webp",
  "/images/letters_banner.webp",
  "/images/linkhub_banner.webp",
  "/images/mindgame_banner.webp",
  "/images/quran_banner.webp",
  "/images/study_banner.webp",
  "/images/flag.jpg",
  "/images/goody.webp",
];
preloadables.videos = ["/images/goody.webm"];
preloadables.textures = {
  home: "/images/baked.jpg",
  about: "/images/flag.jpg",
};

preloadables.exports = {
  home: "scene.glb",
};

module.exports = preloadables;
