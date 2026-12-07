(() => {
  const { chapters, node, row, edge, frame } = window.studyModel;

  function lesson(chapterId, definition) {
    const [id, title, diagram, code, source, start, frames, question, options, correct, answer, practice, extra] = definition;
    chapters.find(chapter => chapter.id === chapterId).lessons.push({
      id, title, diagram, function: code, source, start, frames, question, options, correct, answer, practice, ...extra
    });
  }

  function cells(title, detail, focus, data, active, values, options = {}) {
    const { start = 9, end = 91, y = 57, captions = true, done = [], warn = [], marker, prefix } = options;
    const tones = {};
    for (const i of done) tones[i] = "done";
    for (const i of warn) tones[i] = "warn";
    for (const i of [].concat(active ?? [])) tones[i] = "active";
    const items = row(data, { tones, start, end, y, index: captions, prefix });
    const links = [];
    if (marker) {
      const [label, i] = marker;
      items.push(node("marker", label, items[i].x, y - 36, "pointer"));
      links.push(edge("marker", items[i].id, "active"));
    }
    return frame(title, detail, focus, items, links, values);
  }

  function listFrame(title, detail, focus, items, pointers, values, connections) {
    const nodes = items.map(([id, text, x, tone, y = 56, caption]) => node(id, text, x, y, tone, caption));
    const edges = (connections ?? items.slice(1).map(([id], i) => [items[i][0], id]))
      .map(([from, to, tone]) => edge(from, to, tone));
    for (const [label, to, x, y = 21] of pointers) {
      nodes.push(node(label, label, x, y, "pointer"));
      if (to) edges.push(edge(label, to, "active"));
    }
    return frame(title, detail, focus, nodes, edges, values);
  }

  function treeFrame(title, detail, focus, data, tones, values) {
    const positions = [[50, 14], [26, 46], [74, 46], [14, 77], [39, 77], [61, 77], [86, 77]];
    const nodes = [];
    const edges = [];
    for (const [i, value] of data.entries()) {
      if (value === null) continue;
      const [x, y] = positions[i];
      nodes.push(node("v" + value, value, x, y, "round " + (tones[value] || ""), "[" + i + "]"));
      if (i) edges.push(edge("v" + data[Math.floor((i - 1) / 2)], "v" + value, "", false));
    }
    return frame(title, detail, focus, nodes, edges, values);
  }

  window.studyLessonTools = { lesson, cells, listFrame, treeFrame };
})();
