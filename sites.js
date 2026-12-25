const playerSites = {
  soundcloud: {
    name: "SoundCloud",
    pattern: "*://soundcloud.com/*",
    home: "https://soundcloud.com/",
  },
  spotify: {
    name: "Spotify",
    pattern: "https://open.spotify.com/*",
    home: "https://open.spotify.com/",
  },
};

function isPlayerSite(site) {
  return Object.hasOwn(playerSites, site);
}
