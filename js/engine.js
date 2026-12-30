/* Analysis engine.
   This prototype scores answers with transparent rules, entirely in the browser.
   To plug in a real AI service, keep the same return shape and replace analyse()
   with a call to your own backend (never put an API key in this file).            */
const Engine = {
  points: (q, a) => (q[0] > 0 ? a : 4 - a),          // 0 (least healthy) .. 4 (healthiest)
  band: s => (s >= 75 ? 2 : s >= 55 ? 1 : 0),

  analyse({ sel, ans }) {
    const scores = {}, items = [];
    for (const id of sel) {
      const qs = byId(id).q;
      let sum = 0;
      qs.forEach((q, i) => {
        const a = ans[id + '.' + i], p = Engine.points(q, a);
        sum += p;
        items.push({ id, i, a, p, concern: !!q[4] && a >= 3 });
      });
      scores[id] = Math.round(sum / (qs.length * 4) * 100);
    }
    const ranked = Object.keys(scores).sort((x, y) => scores[y] - scores[x]);
    const low = items.filter(x => x.p <= 1).sort((x, y) => x.p - y.p || scores[x.id] - scores[y.id]);
    // Habits: weakest answers first, at most two per dimension, five in total.
    const seen = {}, habits = [];
    for (const x of [...items].sort((x, y) => x.p - y.p || scores[x.id] - scores[y.id])) {
      if (habits.length < 5 && x.p < 4 && (seen[x.id] = (seen[x.id] || 0) + 1) <= 2) habits.push([x.id, x.i]);
    }
    return {
      id: Date.now(), at: Date.now(), sel, scores,
      overall: Math.round(ranked.reduce((s, k) => s + scores[k], 0) / ranked.length),
      ranked, habits,
      strengths: items.filter(x => x.p >= 3).sort((x, y) => y.p - x.p || scores[y.id] - scores[x.id]).slice(0, 5).map(x => [x.id, x.i]),
      improve: ranked.filter(k => scores[k] < 75).reverse().slice(0, 3),
      patterns: low.slice(0, 6).map(x => [x.id, x.i, x.a]),
      concerns: items.filter(x => x.concern).map(x => [x.id, x.i]),
    };
  },
};
