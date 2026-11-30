/* Data Tracker village: the five houses and where their skiers go.
   page = which page the target is on, id = the element the skiers stop at. */
window.VILLAGE_CONFIG = {
  houses: [
    { label: 'What changed', page: 'index.html',  id: 'moves-h',    x: 170, base: 268, style: 'gable',  wall: '#f3a6a6' },
    { label: 'Every item',   page: 'index.html',  id: 'latest-h',   x: 334, base: 270, style: 'tall',   wall: '#fbeede' },
    { label: 'Find one',     page: 'browse.html', id: 'finder',     x: 498, base: 268, style: 'chalet', wall: '#e2655a' },
    { label: 'Charts',       page: 'trends.html', id: 'explorer',   x: 662, base: 270, style: 'gable',  wall: '#fbeede' },
    { label: 'Findings',     page: 'trends.html', id: 'findings-h', x: 826, base: 268, style: 'tall',   wall: '#f3a6a6' },
    { label: 'Play',         page: 'play.html',   id: 'games',      x: 990, base: 270, style: 'chalet', wall: '#fbeede' }
  ],
  keystat: {
    index:  function (s) { return { label: 'Days of data', num: String(s.days_with_success), sub: s.items + ' items from ' + s.sources.length + ' sources' }; },
    browse: function (s) { return { label: 'Items tracked', num: String(s.items), sub: 'from ' + s.sources.length + ' sources' }; },
    trends: function (s) { return { label: 'Days of history', num: String(s.days_with_success), sub: 'more days make better charts' }; }
  }
};
