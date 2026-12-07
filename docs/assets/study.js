(() => {
  const { chapters } = window.studyModel;
  const sources = window.studySources;
  const byId = id => document.getElementById(id);
  const scene = byId("scene");
  const nodeLayer = byId("node-layer");
  const edgeLayer = byId("edge-layer");
  const codeScroll = byId("code-scroll");
  const links = new Map();
  const nodes = new Map();
  const edges = new Map();
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const repository = "https://github.com/ZiYyyun/Cpp_Pratice/blob/";
  const sourceRef = window.studySourceRef || "main";

  const shortcuts = {
    home: "pointers/offset", array: "lists/sequential", linkedlist: "lists/linked",
    stack: "stack-queue/stack", queue: "stack-queue/queue", string: "strings/kmp",
    genlist: "generalized-list/nest", bst: "tree/bst", heap: "tree/heap",
    hash: "search/hash", quiz: "pointers/offset"
  };

  let chapter;
  let lesson;
  let activeStep = 0;
  let frames = [];
  let codeLines = [];
  let stepButtons = [];
  let timer = null;
  let edgeAnimation = 0;
  let currentEdges = [];
  let playing = false;

  function element(tag, className, label) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (label !== undefined) item.textContent = label;
    return item;
  }

  function setText(id, value) {
    byId(id).textContent = value;
  }

  function pathTo(section, topic = section.lessons[0]) {
    return "#" + section.id + "/" + topic.id;
  }

  function sourceUrl(path, line) {
    return repository + encodeURIComponent(sourceRef) + "/chapters/" + path + (line ? "#L" + line : "");
  }

  function makeNavigation() {
    const list = byId("chapters");
    const groups = [["读现有代码", chapters.slice(0, 3)], ["写后续练习", chapters.slice(3)]];
    for (const [label, items] of groups) {
      const group = element("section", "nav-group");
      const entries = element("ul");
      for (const section of items) {
        const link = element("a", "chapter-link");
        link.href = pathTo(section);
        link.append(element("span", "chapter-number", section.number), element("span", "", section.title));
        const arrow = element("span", "chapter-arrow", "→");
        arrow.setAttribute("aria-hidden", "true");
        link.append(arrow);
        link.addEventListener("click", () => setMenu(false));
        const item = element("li");
        item.append(link);
        entries.append(item);
        links.set(section.id, link);
      }
      group.append(element("h2", "", label), entries);
      list.append(group);
    }
  }

  function setMenu(open) {
    byId("menu-toggle").setAttribute("aria-expanded", String(open));
    byId("chapters").classList.toggle("open", open);
  }

  function startLine(lines, prefix) {
    return lines.findIndex(text => text.trimStart().startsWith(prefix));
  }

  function excerpt(topic) {
    const lines = sources["chapters/" + topic.source].split("\n");
    const start = startLine(lines, topic.start);
    const lastStart = topic.through ? startLine(lines, topic.through) : start;
    const indentation = lines[lastStart].match(/^\s*/)[0];
    const end = lines.findIndex((line, i) =>
      i > lastStart && (line === indentation + "}" || line === indentation + "};")
    );
    return lines.slice(start, end + 1).map((text, i) => ({ text, number: start + i + 1 }));
  }

  function syntax(text) {
    const pattern = /\/\/.*|"(?:\\.|[^"\\])*"|\b(?:#include|bool|char|class|const|delete|else|false|for|if|int|new|nullptr|private|public|return|static|throw|true|void|while)\b|\b\d+\b/g;
    const fragment = document.createDocumentFragment();
    let position = 0;
    for (const match of text.matchAll(pattern)) {
      fragment.append(text.slice(position, match.index));
      const token = match[0];
      const style = token.startsWith("//") ? "code-comment" :
        /^["\d]/.test(token) ? "code-literal" : "code-keyword";
      fragment.append(element("span", style, token));
      position = match.index + token.length;
    }
    fragment.append(text.slice(position));
    return fragment;
  }

  function renderSource() {
    const display = excerpt(lesson);
    const mode = lesson.mode || (Number(chapter.number) <= 3 ? "source" : "practice");
    setText("source-mode", { source: "仓库原码", draft: "草稿接口 · 目标行为演示", practice: "待实现 · 练习骨架" }[mode]);
    setText("code-title", lesson.function);
    setText("source-name", lesson.source.split("/").at(-1));
    byId("source-link").href = sourceUrl(lesson.source, display[0].number);
    const draft = byId("draft-link");
    draft.hidden = !lesson.extraSource;
    if (lesson.extraSource) draft.href = sourceUrl(lesson.extraSource);

    codeLines = display.map(({ text, number }) => {
      const line = element("span", "code-line");
      const label = element("span", "line-number", number);
      label.setAttribute("aria-hidden", "true");
      const content = element("span", "line-text");
      content.append(syntax(text));
      line.append(label, content);
      return { line, text };
    });
    byId("code-list").replaceChildren(...codeLines.map(item => item.line));
    codeScroll.scrollTop = 0;
    codeScroll.scrollLeft = 0;
  }

  function highlight(focus) {
    const anchors = Array.isArray(focus) ? focus : [focus];
    const selected = [];
    for (const { line, text } of codeLines) {
      const active = anchors.some(anchor => text.includes(anchor));
      line.classList.toggle("highlight", active);
      if (active) selected.push(line);
    }
    if (selected.length === 0) return;
    const top = selected[0].offsetTop;
    const last = selected.at(-1);
    const bottom = last.offsetTop + last.offsetHeight;
    if (top < codeScroll.scrollTop + 5 || bottom > codeScroll.scrollTop + codeScroll.clientHeight - 5) {
      codeScroll.scrollTo({ top: Math.max(0, top - 49), behavior: reduceMotion.matches ? "instant" : "smooth" });
    }
  }

  function retire(map, id, item) {
    item.classList.add("leave");
    setTimeout(() => {
      if (map.get(id) !== item || !item.classList.contains("leave")) return;
      item.remove();
      map.delete(id);
    }, reduceMotion.matches ? 0 : 225);
  }

  function drawNodes(items) {
    const present = new Set();
    for (const item of items) {
      present.add(item.id);
      let box = nodes.get(item.id);
      const isNew = !box;
      if (isNew) {
        box = element(Number.isInteger(item.step) ? "button" : "div", "node");
        if (box instanceof HTMLButtonElement) {
          box.type = "button";
          box.addEventListener("click", () => selectStep(Number(box.dataset.step)));
        } else {
          box.setAttribute("aria-hidden", "true");
        }
        box.append(element("span", "node-value"), element("span", "node-caption"));
        nodeLayer.append(box);
        nodes.set(item.id, box);
      }
      box.className = ["node", item.tone, String(item.text).length > 3 ? "wide" : "", isNew ? "spawn" : ""].filter(Boolean).join(" ");
      box.style.left = item.x + "%";
      box.style.top = item.y + "%";
      if (item.height) box.style.setProperty("--height", item.height + "px");
      else box.style.removeProperty("--height");
      box.firstChild.textContent = item.text;
      box.lastChild.textContent = item.caption;
      box.lastChild.hidden = !item.caption;
      if (box instanceof HTMLButtonElement) {
        box.dataset.step = item.step;
        box.setAttribute("aria-label", item.label);
        if (item.step === activeStep) box.setAttribute("aria-current", "step");
        else box.removeAttribute("aria-current");
      }
    }
    for (const [id, item] of nodes) {
      if (!present.has(id) && !item.classList.contains("leave")) retire(nodes, id, item);
    }
  }

  function edgeId(link) {
    return link.from + ":" + link.to;
  }

  function positionEdges() {
    const origin = edgeLayer.getBoundingClientRect();
    const rects = new Map();
    const measure = id => {
      if (!rects.has(id)) rects.set(id, nodes.get(id).getBoundingClientRect());
      return rects.get(id);
    };
    for (const link of currentEdges) {
      const start = measure(link.from);
      const end = measure(link.to);
      const x = start.left + start.width / 2 - origin.left;
      const y = start.top + start.height / 2 - origin.top;
      const dx = end.left + end.width / 2 - origin.left - x;
      const dy = end.top + end.height / 2 - origin.top - y;
      const length = Math.hypot(dx, dy) || 1;
      const ux = dx / length;
      const uy = dy / length;
      const padding = rect => Math.min(rect.width / (2 * Math.abs(ux)), rect.height / (2 * Math.abs(uy)));
      const begin = padding(start) + 3;
      const stop = padding(end) + 5;
      const line = edges.get(edgeId(link));
      line.style.left = x + ux * begin + "px";
      line.style.top = y + uy * begin + "px";
      line.style.width = Math.max(0, length - begin - stop) + "px";
      line.style.transform = "translateY(-50%) rotate(" + Math.atan2(dy, dx) + "rad)";
    }
  }

  function drawEdges(items) {
    currentEdges = items;
    const present = new Set();
    for (const link of items) {
      const id = edgeId(link);
      present.add(id);
      let line = edges.get(id);
      const isNew = !line;
      if (isNew) {
        line = element("div", "edge");
        edgeLayer.append(line);
        edges.set(id, line);
      }
      line.className = ["edge", link.tone, link.arrow ? "arrow" : "", isNew ? "spawn" : ""].filter(Boolean).join(" ");
    }
    for (const [id, line] of edges) {
      if (!present.has(id) && !line.classList.contains("leave")) retire(edges, id, line);
    }
    cancelAnimationFrame(edgeAnimation);
    if (items.length === 0) return;
    positionEdges();
    if (reduceMotion.matches) return;
    const until = performance.now() + 430;
    const animate = now => {
      positionEdges();
      if (now < until) edgeAnimation = requestAnimationFrame(animate);
    };
    edgeAnimation = requestAnimationFrame(animate);
  }

  function renderStep(index) {
    activeStep = index;
    const { title, explanation, focus, nodes: diagram, edges: connections, values } = frames[index];
    setText("step-count", (index + 1) + " / " + frames.length);
    setText("step-title", title);
    setText("step-detail", explanation);
    drawNodes(diagram);
    drawEdges(connections);
    const runtime = byId("runtime");
    const previous = new Map(Array.from(runtime.children, pair => [pair.firstChild.textContent, pair.lastChild.textContent]));
    runtime.replaceChildren(...Object.entries(values).map(([key, value]) => {
      const pair = element("div");
      const display = element("dd", "", value);
      if (previous.has(key) && previous.get(key) !== String(value)) display.classList.add("changed");
      pair.append(element("dt", "", key), display);
      return pair;
    }));
    highlight(focus);
    stepButtons.forEach((button, i) => {
      button.classList.toggle("past", i < index);
      if (i === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    byId("previous").disabled = index === 0;
    byId("next").disabled = index === frames.length - 1;
    updatePlayButton();
  }

  function updatePlayButton() {
    const atEnd = activeStep === frames.length - 1;
    setText("play-icon", playing ? "Ⅱ" : atEnd ? "↺" : "▶");
    setText("play-label", playing ? "暂停" : atEnd ? "重播" : "播放");
  }

  function pause() {
    clearTimeout(timer);
    timer = null;
    playing = false;
    if (lesson) updatePlayButton();
  }

  function schedule() {
    clearTimeout(timer);
    const speed = Number(byId("speed").value);
    timer = setTimeout(() => {
      renderStep(activeStep + 1);
      if (activeStep === frames.length - 1) pause();
      else schedule();
    }, 1650 / speed);
  }

  function selectStep(index) {
    pause();
    renderStep(index);
  }

  function renderQuestion() {
    setText("question", lesson.question);
    setText("practice", lesson.practice);
    const feedback = byId("feedback");
    feedback.hidden = true;
    feedback.textContent = "";
    const buttons = lesson.options.map((value, index) => {
      const button = element("button", "option", value);
      button.type = "button";
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => {
        const correct = lesson.correct === index;
        for (const option of buttons) {
          option.setAttribute("aria-pressed", String(option === button));
          option.classList.remove("correct", "incorrect");
        }
        button.classList.add(correct ? "correct" : "incorrect");
        feedback.hidden = false;
        feedback.textContent = correct ? "答对了。" + lesson.answer : "再试一次。可以回到动画里对照这个变化。";
      });
      return button;
    });
    byId("options").replaceChildren(...buttons);
  }

  function selectTab(topic) {
    history.pushState(null, "", pathTo(chapter, topic));
    route(true);
  }

  function renderTabs(focusTab) {
    const tabs = chapter.lessons.map((topic, index) => {
      const active = lesson === topic;
      const tab = element("button", "lesson-tab", topic.title);
      tab.type = "button";
      tab.id = "tab-" + topic.id;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("aria-controls", "experiment");
      tab.tabIndex = active ? 0 : -1;
      tab.addEventListener("click", () => {
        if (!active) selectTab(topic);
      });
      tab.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const last = chapter.lessons.length - 1;
        const next = {
          Home: 0, End: last, ArrowLeft: index === 0 ? last : index - 1,
          ArrowRight: index === last ? 0 : index + 1
        }[event.key];
        if (next !== index) selectTab(chapter.lessons[next]);
      });
      return tab;
    });
    byId("lesson-tabs").replaceChildren(...tabs);
    const tab = tabs.find(item => item.getAttribute("aria-selected") === "true");
    byId("experiment").setAttribute("aria-labelledby", tab.id);
    if (focusTab) tab.focus({ preventScroll: true });
  }

  function footerLink(id, section, before) {
    const link = byId(id);
    link.hidden = !section;
    if (!section) return;
    link.href = pathTo(section);
    link.textContent = before ? "‹ " + section.title : section.title + " ›";
  }

  function route(focusTab = false) {
    const fragment = location.hash.replace(/^#\/?/, "");
    const [chapterId, lessonId] = (Object.hasOwn(shortcuts, fragment) ? shortcuts[fragment] : fragment).split("/");
    const section = chapters.find(item => item.id === chapterId) || chapters[0];
    const topic = section.lessons.find(item => item.id === lessonId) || section.lessons[0];
    if (lesson === topic) return;
    const changedChapter = chapter !== section;
    pause();
    chapter = section;
    lesson = topic;
    document.title = chapter.title + " · 数据结构实验室";
    setText("chapter-id", "第 " + chapter.number + " 章");
    setText("chapter-title", chapter.title);
    setText("chapter-intro", chapter.intro);
    setText("chapter-formula", chapter.formula);
    setText("diagram-title", lesson.diagram);
    for (const [id, link] of links) {
      if (id === chapter.id) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    byId("lesson-content").hidden = false;
    renderTabs(focusTab);
    renderSource();
    renderQuestion();
    const index = chapters.indexOf(chapter);
    footerLink("previous-chapter", chapters[index - 1], true);
    footerLink("next-chapter", chapters[index + 1], false);
    renderScenarios();
    if (changedChapter) window.scrollTo(0, 0);
  }

  function activateFrames(nextFrames) {
    pause();
    cancelAnimationFrame(edgeAnimation);
    currentEdges = [];
    nodes.clear();
    edges.clear();
    nodeLayer.replaceChildren();
    edgeLayer.replaceChildren();
    frames = nextFrames;
    byId("runtime").replaceChildren();
    byId("scene-hint").hidden = !frames.some(item => item.nodes.some(node => Number.isInteger(node.step)));
    stepButtons = frames.map((item, index) => {
      const button = element("button");
      const label = "第 " + (index + 1) + " 步：" + item.title;
      button.type = "button";
      button.title = label;
      button.setAttribute("aria-label", label);
      button.addEventListener("click", () => selectStep(index));
      return button;
    });
    byId("timeline").replaceChildren(...stepButtons);
    renderStep(0);
  }

  function renderScenarios() {
    const group = byId("scenarios");
    const scenarios = lesson.scenarios || [];
    group.hidden = scenarios.length === 0;
    const buttons = scenarios.map((scenario, index) => {
      const button = element("button", "scenario", scenario.label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(index === 0));
      button.addEventListener("click", () => {
        for (const choice of buttons) choice.setAttribute("aria-pressed", String(choice === button));
        activateFrames(scenario.frames);
      });
      return button;
    });
    group.replaceChildren(...buttons);
    activateFrames(scenarios[0]?.frames ?? lesson.frames);
  }

  function handleStepKeys(event) {
    const adjustments = { ArrowLeft: activeStep - 1, ArrowRight: activeStep + 1, Home: 0, End: frames.length - 1 };
    if (!Object.hasOwn(adjustments, event.key)) return;
    event.preventDefault();
    const next = Math.max(0, Math.min(frames.length - 1, adjustments[event.key]));
    selectStep(next);
    if (event.currentTarget.id === "timeline") stepButtons[next].focus();
    else scene.querySelector('button[aria-current="step"]')?.focus();
  }

  byId("timeline").addEventListener("keydown", handleStepKeys);
  scene.addEventListener("keydown", handleStepKeys);
  byId("menu-toggle").addEventListener("click", event => setMenu(event.currentTarget.getAttribute("aria-expanded") === "false"));
  byId("play").addEventListener("click", () => {
    if (playing) {
      pause();
      return;
    }
    if (activeStep === frames.length - 1) renderStep(0);
    playing = true;
    updatePlayButton();
    schedule();
  });
  byId("speed").addEventListener("change", () => { if (playing) schedule(); });
  byId("previous").addEventListener("click", () => selectStep(activeStep - 1));
  byId("next").addEventListener("click", () => selectStep(activeStep + 1));
  byId("reset").addEventListener("click", () => selectStep(0));
  document.querySelector(".skip-link").addEventListener("click", event => {
    event.preventDefault();
    byId("main").focus();
  });
  new ResizeObserver(positionEdges).observe(scene);
  window.addEventListener("hashchange", () => route());
  makeNavigation();
  route();
})();
