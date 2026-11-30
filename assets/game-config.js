/* Data Tracker game settings: where progress is saved and the badges that belong to this site. */
window.GAME_CONFIG = {
  key: 'datatracker.game.v1',
  badges: [
    { id: 'first-pick', title: 'First Prediction', desc: 'Make a higher or lower pick', test: function (s) { return ((s.site.picks || []).length) >= 1; } },
    { id: 'pred-3', title: 'Three Right', desc: 'Get 3 predictions right', test: function (s) { return (s.site.predRight || 0) >= 3; } },
    { id: 'pred-streak-3', title: 'Hot Streak', desc: 'Get 3 predictions right in a row', test: function (s) { return (s.site.predBest || 0) >= 3; } },
    { id: 'practice-10', title: 'Practice Makes Powder', desc: 'Win 10 practice rounds', test: function (s) { return ((s.site.practice || {}).right || 0) >= 10; } },
    { id: 'mover-1', title: 'Eagle Eye', desc: 'Spot the biggest mover of the day', test: function (s) { return ((s.site.mover || {}).right || 0) >= 1; } },
    { id: 'mover-5', title: 'Mover Hunter', desc: 'Spot the biggest mover on 5 different days', test: function (s) { return ((s.site.mover || {}).right || 0) >= 5; } }
  ]
};
