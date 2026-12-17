(function (global) {
  "use strict";

  var DSL = global.DSL;
  var SVG = DSL.SVG;
  var esc = DSL.esc;

  // ===========================================================================
  // Helper: Binary Tree Layout & SVG Renderer
  // ===========================================================================
  function layoutTree(root, W, topY, dy) {
    var nodes = [], edges = [];
    function walk(n, depth, x1, x2, parentPos) {
      if (!n) return;
      var x = (x1 + x2) / 2;
      var y = topY + depth * dy;
      var pos = { n: n, x: x, y: y, depth: depth };
      nodes.push(pos);
      if (parentPos) edges.push({ from: parentPos, to: pos });
      walk(n.left, depth + 1, x1, x, pos);
      walk(n.right, depth + 1, x, x2, pos);
    }
    walk(root, 0, 22, W - 22, null);
    return { nodes: nodes, edges: edges };
  }

  function drawTreeSVG(root, opts) {
    opts = opts || {};
    var W = opts.W || 620;
    var dy = opts.dy || 56;
    var lay = layoutTree(root, W, 30, dy);
    var maxD = lay.nodes.reduce(function (m, p) { return Math.max(m, p.depth); }, 0);
    var H = Math.max(opts.minH || 195, (maxD + 1) * dy + 24);
    var svg = SVG.el("svg", { viewBox: "0 0 " + W + " " + H, class: "lab-svg" });

    var cur = opts.cur;
    var done = opts.done || [];
    var warn = opts.warn || [];
    var leak = opts.leak || [];

    lay.edges.forEach(function (e) {
      var broken = opts.severRoot && e.from.depth === 0;
      var toId = e.to.n.idx !== undefined ? e.to.n.idx : e.to.n.val;
      var isActEdge = cur === toId;
      svg.appendChild(SVG.el("line", {
        x1: e.from.x, y1: e.from.y, x2: e.to.x, y2: e.to.y,
        stroke: broken ? "var(--rose)" : (isActEdge ? "#84CC16" : "var(--border-strong)"),
        "stroke-width": isActEdge ? 2.6 : 2,
        class: (broken || isActEdge) ? "svg-flow-edge" : "",
        "stroke-dasharray": broken ? "5 4" : ""
      }));
    });

    lay.nodes.forEach(function (p) {
      var v = p.n.val;
      var idKey = p.n.idx !== undefined ? p.n.idx : v;
      var fill = "var(--bg-card)", stroke = "var(--border-strong)";
      if (leak.indexOf(idKey) >= 0) { fill = "var(--rose-soft)"; stroke = "var(--rose)"; }
      else if (cur === idKey) { fill = "var(--lime-soft)"; stroke = "#84CC16"; }
      else if (warn.indexOf(idKey) >= 0) { fill = "var(--amber-soft)"; stroke = "var(--amber)"; }
      else if (done.indexOf(idKey) >= 0) { fill = "var(--lavender-soft)"; stroke = "var(--lavender)"; }

      var ng = SVG.el("g", {
        "data-flip-id": "tree-n-" + idKey,
        "data-ghost-label": String(v)
      });
      if (cur === idKey || leak.indexOf(idKey) >= 0) {
        ng.appendChild(SVG.el("circle", {
          cx: p.x, cy: p.y, r: 22, fill: "none", stroke: stroke, "stroke-width": 1.8, class: "svg-node-halo"
        }));
      }
      ng.appendChild(SVG.el("circle", {
        cx: p.x, cy: p.y, r: 19, fill: fill, stroke: stroke, "stroke-width": 2.2,
        "stroke-dasharray": leak.indexOf(idKey) >= 0 ? "4 3" : ""
      }));
      ng.appendChild(SVG.el("text", {
        x: p.x, y: p.y + 5, "text-anchor": "middle", fill: "var(--text-main)",
        "font-size": "13", "font-weight": "800", class: "mono"
      }, v));

      if (opts.noteMap && opts.noteMap[idKey] !== undefined) {
        ng.appendChild(SVG.el("text", {
          x: p.x + 25, y: p.y + 4, fill: "var(--lavender)",
          "font-size": "10.5", "font-weight": "800", class: "mono"
        }, opts.noteMap[idKey]));
      }
      svg.appendChild(ng);
    });

    if (!lay.nodes.length) {
      svg.appendChild(SVG.el("text", { x: W / 2, y: H / 2, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": "13", class: "mono" }, "root == nullptr (全部堆节点已安全释放)"));
    }
    return svg;
  }

  function bstInsertPlain(r, v) {
    if (!r) return { val: v, left: null, right: null };
    if (v < r.val) r.left = bstInsertPlain(r.left, v);
    else if (v > r.val) r.right = bstInsertPlain(r.right, v);
    return r;
  }

  function sampleTree() {
    var r = null;
    [40, 20, 60, 10, 30, 50, 70].forEach(function (v) { r = bstInsertPlain(r, v); });
    return r;
  }

  // ===========================================================================
  // 07-1: tree/traversal
  // ===========================================================================
  DSL.LABS["tree/traversal"] = function (mount, sublab) {
    function buildTrav(mode) {
      var tree = sampleTree();
      var steps = [];
      var out = [];

      if (mode === "height") {
        var hMap = {};
        function calcH(n) {
          if (!n) return 0;
          var hl = calcH(n.left);
          var hr = calcH(n.right);
          var h = 1 + Math.max(hl, hr);
          hMap[n.val] = "h=" + h;
          steps.push({
            line: 11, skelLine: 2,
            title: "回升计算节点 " + n.val + " 的高度：1 + max(" + hl + ", " + hr + ") = " + h,
            detail: "求树高本质上是后序汇总：必须先算出左右子树高度，父节点才能 +1 回报。",
            vars: { node: n.val, leftH: hl, rightH: hr, height: h },
            heap: { active: 7, leaked: 0 },
            state: { tree: tree, cur: n.val, done: Object.keys(hMap).map(Number), noteMap: DSL.clone(hMap), trail: [] }
          });
          return h;
        }
        calcH(tree);
        return steps;
      }

      if (mode === "level") {
        var q = [tree];
        while (q.length) {
          var u = q.shift();
          out.push(u.val);
          if (u.left) q.push(u.left);
          if (u.right) q.push(u.right);
          steps.push({
            line: 5, skelLine: 2,
            title: "层序出队访问 " + u.val + "，将其非空左右孩子压入 FIFO 队列",
            detail: "队列当前内容：[" + q.map(function (x) { return x.val; }).join(", ") + "]",
            vars: { 当前访问: u.val, 队列: "[" + (q.map(function (x) { return x.val; }).join(",") || "空") + "]" },
            heap: { active: 7, leaked: 0 },
            state: { tree: tree, cur: u.val, done: out.slice(), trail: out.slice() }
          });
        }
        return steps;
      }

      var lineNo = mode === "pre" ? 3 : mode === "in" ? 5 : 7;
      var labelName = mode === "pre" ? "先序 (根→左→右)" : mode === "in" ? "中序 (左→根→右 · 严格升序!)" : "后序 (左→右→根)";
      function dfs(n) {
        if (!n) return;
        if (mode === "pre") record(n);
        dfs(n.left);
        if (mode === "in") record(n);
        dfs(n.right);
        if (mode === "post") record(n);
      }
      function record(n) {
        out.push(n.val);
        steps.push({
          line: lineNo, skelLine: 2,
          title: labelName + "：访问节点 " + n.val,
          detail: "当前累计输出序列：" + out.join(" → "),
          vars: { visit: n.val, 已访问数: out.length },
          heap: { active: 7, leaked: 0 },
          state: { tree: tree, cur: n.val, done: out.slice(), trail: out.slice() }
        });
      }
      dfs(tree);
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-t="in">中序遍历 (升序)</button>' +
          '<button type="button" class="case-pill" data-t="pre">先序遍历</button>' +
          '<button type="button" class="case-pill" data-t="post">后序遍历</button>' +
          '<button type="button" class="case-pill" data-t="level">层序遍历 (队列)</button>' +
          '<button type="button" class="case-pill" data-t="height">计算树高 height</button>';
        bar.querySelectorAll("[data-t]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-t]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            pl.setSteps(buildTrav(btn.getAttribute("data-t")), true);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        var wrap = document.createElement("div");
        wrap.style.cssText = "width:100%;display:flex;flex-direction:column;align-items:center;gap:8px;";
        wrap.appendChild(drawTreeSVG(st.tree, { cur: st.cur, done: st.done, noteMap: st.noteMap }));
        if (st.trail && st.trail.length) {
          var tr = document.createElement("div");
          tr.className = "mono";
          tr.style.cssText = "font-size:12px;padding:4px 12px;border-radius:8px;background:var(--bg-subtle);";
          tr.textContent = "输出序列: " + st.trail.join(" → ");
          wrap.appendChild(tr);
        }
        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    player.setSteps(buildTrav("in"), false);
    return player;
  };

  // ===========================================================================
  // 07-2: tree/bst
  // ===========================================================================
  DSL.LABS["tree/bst"] = function (mount, sublab) {
    var root = sampleTree();
    var count = 7;

    function buildBSTOp(val, isSearch) {
      var steps = [];
      var cur = root;
      var visited = [];
      while (cur) {
        visited.push(cur.val);
        steps.push({
          line: isSearch ? 12 : (val < cur.val ? 3 : 5), skelLine: 2,
          title: "比较目标 " + val + " 与当前节点 " + cur.val,
          detail: val === cur.val ? "命中相等节点！" : (val < cur.val ? val + " < " + cur.val + "，剪掉整棵右子树，向左走！" : val + " > " + cur.val + "，剪掉整棵左子树，向右走！"),
          vars: { target: val, "cur->val": cur.val },
          heap: { active: count, leaked: 0 },
          state: { tree: DSL.clone(root), cur: cur.val, done: visited.slice() }
        });
        if (val === cur.val) return steps;
        cur = val < cur.val ? cur.left : cur.right;
      }

      if (isSearch) {
        steps.push({
          line: 15, skelLine: 2,
          title: "抵达 nullptr 空分支：树中不存在 " + val + "，返回 false",
          detail: "仅比较了 " + visited.length + " 次即完成判定。",
          vars: { target: val, 返回: "false" },
          heap: { active: count, leaked: 0 },
          state: { tree: DSL.clone(root), cur: null, warn: visited.slice() }
        });
      } else {
        root = bstInsertPlain(DSL.clone(root), val);
        count++;
        steps.push({
          line: 2, skelLine: 2,
          title: "抵达空位：new TreeNode(" + val + ") 挂载成功！",
          detail: "新节点作为叶子挂入对应父节点分支。",
          vars: { 新增节点: val, 总节点: count },
          heap: { active: count, leaked: 0 },
          state: { tree: DSL.clone(root), cur: val, done: visited.slice() }
        });
      }
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<input id="bst-v" class="lab-inp" style="width:62px" type="number" value="25" />' +
          '<button type="button" class="run-custom-btn" id="bst-ins">插入 insert</button>' +
          '<button type="button" class="case-pill" id="bst-find">查找 contains</button>' +
          '<button type="button" class="case-pill bug-btn" id="bst-skew">有序输入斜树退化</button>' +
          '<button type="button" class="case-pill" id="bst-rst">重置</button>';
        bar.querySelector("#bst-ins").addEventListener("click", function () {
          var v = Number(bar.querySelector("#bst-v").value) || 25;
          if (count >= 11) { root = sampleTree(); count = 7; }
          pl.setSteps(buildBSTOp(v, false), true);
        });
        bar.querySelector("#bst-find").addEventListener("click", function () {
          var v = Number(bar.querySelector("#bst-v").value) || 25;
          pl.setSteps(buildBSTOp(v, true), true);
        });
        bar.querySelector("#bst-skew").addEventListener("click", function () {
          root = null;
          [10, 20, 30].forEach(function (x) { root = bstInsertPlain(root, x); });
          count = 3;
          pl.setSteps(buildBSTOp(40, false), true);
        });
        bar.querySelector("#bst-rst").addEventListener("click", function () {
          root = sampleTree(); count = 7;
          pl.setSteps(buildBSTOp(25, false), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(drawTreeSVG(st.tree, { cur: st.cur, done: st.done, warn: st.warn }));
      }
    });

    root = sampleTree(); count = 7;
    player.setSteps(buildBSTOp(25, false), false);
    return player;
  };

  // ===========================================================================
  // 07-3: tree/bst-remove (3 Delete Cases + Postorder vs Preorder ~SearchTree!)
  // ===========================================================================
  DSL.LABS["tree/bst-remove"] = function (mount, sublab) {
    function removeTwoChildSteps() {
      var t0 = sampleTree(); // root 40 has left 20, right 60 (with 50, 70)
      var t1 = DSL.clone(t0);
      t1.val = 50;
      t1.right.left = null;
      return [
        {
          line: 9, skelLine: 2,
          title: "删除双孩子根节点 40：在右子树一路向左找到最小节点（中序后继）succ = 50",
          detail: "50 比左子树所有节点大、比右子树其余节点小，是唯一能无缝顶替 40 的后继者！",
          vars: { 待删节点: 40, 中序后继: 50 },
          heap: { active: 7, leaked: 0 },
          state: { tree: t0, cur: 50, warn: [40] }
        },
        {
          line: 11, skelLine: 2,
          title: "用后继值 50 覆盖根节点，再递归删除右子树中的原叶子 50 并 delete",
          detail: "把复杂的“删双孩子节点”转化为简单的“删叶子/单孩子节点”，BST 有序性完美保持，活跃堆块 7 → 6！",
          vars: { 新根节点: 50, 已释放原后继: "0x4050" },
          heap: { active: 6, leaked: 0 },
          state: { tree: t1, cur: 50, done: [20, 60] }
        }
      ];
    }

    function postorderDestroySteps() {
      var t = null;
      [40, 20, 60, 10, 30].forEach(function (v) { t = bstInsertPlain(t, v); });
      return [
        {
          line: 17, skelLine: 2,
          title: "安全析构 ~SearchTree：后序遍历（左 → 右 → 根）自底向上释放",
          detail: "先递归释放最底层叶子 10 和 30，此时父节点 20 依然健在，指针完全有效。",
          vars: { 释放顺序: "10 → 30 → ...", 剩余堆块: 3 },
          heap: { active: 3, leaked: 0 },
          state: { tree: bstInsertPlain(bstInsertPlain(bstInsertPlain(null, 40), 20), 60), cur: 20 }
        },
        {
          line: 18, skelLine: 2,
          title: "接着释放 20、60，最后释放根节点 40：全树 5 个堆块干净归零！",
          detail: "后序析构确保每一个父节点都在它的两个孩子安全释放之后才调用 delete。",
          vars: { 释放顺序: "10 → 30 → 20 → 60 → 40", 剩余堆块: 0 },
          heap: { active: 0, leaked: 0 },
          state: { tree: null }
        }
      ];
    }

    function preorderBugSteps() {
      var t = sampleTree();
      return [
        {
          line: 18, skelLine: 2, isBug: true,
          title: "💥 错误示范：如果在先序位置先执行 delete root (40)！",
          detail: "根节点 40 的内存立刻被销毁！接下来再读 node->left 和 node->right 就是致命的 Use-After-Free；若不读，底下整整 6 个子节点全部沦为泄漏孤岛！",
          vars: { 已炸毁根: 40, 孤立泄漏子树节点: 6 },
          heap: { active: 6, leaked: 6, dangling: "root->left / right" },
          state: { tree: t, leak: [40, 20, 60, 10, 30, 50, 70], severRoot: true }
        }
      ];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-d="two">删双孩子根节点 (后继顶替)</button>' +
          '<button type="button" class="case-pill" data-d="post">~SearchTree 后序安全析构</button>' +
          '<button type="button" class="case-pill bug-btn" data-d="prebug">💥 先序 delete 析构灾难</button>';
        bar.querySelectorAll("[data-d]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-d]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            var d = btn.getAttribute("data-d");
            if (d === "post") pl.setSteps(postorderDestroySteps(), true);
            else if (d === "prebug") pl.setSteps(preorderBugSteps(), false);
            else pl.setSteps(removeTwoChildSteps(), false);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(drawTreeSVG(st.tree, st));
      }
    });

    player.setSteps(removeTwoChildSteps(), false);
    return player;
  };

  // ===========================================================================
  // 07-4: tree/heap (MinHeap Dual Tree + Array View)
  // ===========================================================================
  DSL.LABS["tree/heap"] = function (mount, sublab) {
    var heap = [10, 18, 25, 32, 40, 28];

    function arrToTree(arr, i) {
      if (i >= arr.length) return null;
      return { val: arr[i], idx: i, left: arrToTree(arr, 2 * i + 1), right: arrToTree(arr, 2 * i + 2) };
    }

    function pushHeapSteps(val) {
      var a = heap.slice();
      a.push(val);
      var i = a.length - 1;
      var steps = [{
        line: 2, skelLine: 2,
        title: "新元素 " + val + " 追加到数组末尾 data[" + i + "]，启动 siftUp 上浮",
        detail: "完全二叉树新叶子总是紧挨着上一格放入连续数组末尾。",
        vars: { i: i, val: val },
        state: { arr: a.slice(), cur: i, warn: [] }
      }];

      while (i > 0) {
        var p = Math.floor((i - 1) / 2);
        if (a[i] >= a[p]) {
          steps.push({
            line: 4, skelLine: 2,
            title: "data[" + i + "] (" + a[i] + ") >= 父节点 data[" + p + "] (" + a[p] + ")，上浮停止",
            detail: "小顶堆局部偏序已满足。",
            vars: { i: i, parent: p, 堆顶: a[0] },
            state: { arr: a.slice(), cur: i, warn: [p] }
          });
          break;
        }
        var tmp = a[i]; a[i] = a[p]; a[p] = tmp;
        steps.push({
          line: 5, skelLine: 2,
          title: "子节点更小！交换 data[" + i + "] ↔ 父节点 data[" + p + "] (" + a[p] + " ↔ " + a[i] + ")",
          detail: "父子下标公式 p = (" + i + " - 1) / 2 = " + p + "，树与数组同步上浮！",
          vars: { 原i: i, 上浮至p: p, 当前值: a[p] },
          state: { arr: a.slice(), cur: p, warn: [i] }
        });
        i = p;
      }
      heap = a;
      return steps;
    }

    function popHeapSteps() {
      var a = heap.slice();
      if (a.length <= 1) {
        heap = [10, 18, 25, 32, 40, 28];
        a = heap.slice();
      }
      var top = a[0];
      a[0] = a.pop();
      var steps = [{
        line: 12, skelLine: 2,
        title: "取出最小堆顶 " + top + "，把末尾叶子 " + a[0] + " 补到根 data[0]",
        detail: "保持完全二叉树紧凑结构不被破坏，接下来执行 siftDown 下沉。",
        vars: { 弹出最小值: top, 临时新根: a[0] },
        state: { arr: a.slice(), cur: 0, warn: [] }
      }];

      var i = 0, n = a.length;
      while (2 * i + 1 < n) {
        var best = 2 * i + 1;
        if (best + 1 < n && a[best + 1] < a[best]) best++;
        if (a[i] <= a[best]) break;
        var tmp = a[i]; a[i] = a[best]; a[best] = tmp;
        steps.push({
          line: 18, skelLine: 2,
          title: "与更小的孩子 data[" + best + "] 交换下沉 (" + a[i] + " 上升, " + a[best] + " 下沉)",
          detail: "在左右孩子 2i+1 与 2i+2 中挑更小者顶上来，确保新父节点小于两个孩子。",
          vars: { i: i, bestChild: best, 新堆顶: a[0] },
          state: { arr: a.slice(), cur: best, warn: [i] }
        });
        i = best;
      }
      heap = a;
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<input id="hp-v" class="lab-inp" style="width:58px" type="number" value="6" />' +
          '<button type="button" class="run-custom-btn" id="hp-push">入堆 push (上浮)</button>' +
          '<button type="button" class="case-pill" id="hp-pop">出堆 pop (下沉)</button>' +
          '<button type="button" class="case-pill" id="hp-rst">重置</button>';
        bar.querySelector("#hp-push").addEventListener("click", function () {
          if (heap.length >= 11) heap = [10, 18, 25, 32, 40, 28];
          var v = Number(bar.querySelector("#hp-v").value);
          pl.setSteps(pushHeapSteps(isNaN(v) ? 6 : v), true);
        });
        bar.querySelector("#hp-pop").addEventListener("click", function () {
          pl.setSteps(popHeapSteps(), true);
        });
        bar.querySelector("#hp-rst").addEventListener("click", function () {
          heap = [10, 18, 25, 32, 40, 28];
          pl.setSteps(pushHeapSteps(6), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        var wrap = document.createElement("div");
        wrap.style.cssText = "width:100%;display:flex;flex-direction:column;align-items:center;gap:10px;";
        wrap.appendChild(drawTreeSVG(arrToTree(st.arr, 0), { cur: st.cur, warn: st.warn, dy: 48, minH: 155 }));

        var strip = document.createElement("div");
        strip.className = "arr-strip";
        st.arr.forEach(function (v, idx) {
          var tone = idx === st.cur ? "focus-lime" : (st.warn.indexOf(idx) >= 0 ? "focus-amber" : "");
          var slot = document.createElement("div");
          slot.className = "arr-slot";
          slot.style.minWidth = "44px";
          slot.setAttribute("data-flip-id", "heap-val-" + v + "-" + (idx === st.cur || st.warn.indexOf(idx) >= 0 ? "m" : idx));
          slot.innerHTML =
            '<div class="slot-box ' + tone + '" style="width:42px;height:40px;font-size:13.5px">' + v + "</div>" +
            '<div class="slot-idx">[' + idx + "]</div>";
          strip.appendChild(slot);
        });
        wrap.appendChild(strip);
        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    heap = [10, 18, 25, 32, 40, 28];
    player.setSteps(pushHeapSteps(6), false);
    return player;
  };

  // ===========================================================================
  // 08-1: graph/edge (Draggable Vertices + Clickable Symmetric Adjacency Matrix!)
  // ===========================================================================
  DSL.LABS["graph/edge"] = function (mount, sublab) {
    var N = 5;
    var coords = [
      { x: 120, y: 40 }, { x: 225, y: 95 }, { x: 185, y: 195 }, { x: 55, y: 195 }, { x: 25, y: 95 }
    ];
    var mat = [
      [0, 1, 1, 0, 0],
      [1, 0, 1, 1, 0],
      [1, 1, 0, 0, 1],
      [0, 1, 0, 0, 0],
      [0, 0, 1, 0, 0]
    ];

    function stepFromEdge(u, v) {
      if (u < 0 || u >= N || v < 0 || v >= N) {
        return [{
          line: 3, skelLine: 2, isBug: true,
          title: "💥 顶点编号越界拦截：(" + u + ", " + v + ") 不在 [0, 4] 内",
          detail: "addEdge 直接返回 false，保护二维数组不越界。",
          vars: { u: u, v: v, 返回: "false" },
          state: { hl: [-1, -1], selfErr: -1 }
        }];
      }
      if (u === v) {
        return [{
          line: 5, skelLine: 2, isBug: true,
          title: "💥 自环拦截：u == v == " + u + "，简单无向图拒绝自己连自己！",
          detail: "邻接矩阵主对角线 edges[" + u + "][" + u + "] 恒保持为 0。",
          vars: { u: u, v: v, 返回: "false (拒绝自环)" },
          state: { hl: [-1, -1], selfErr: u }
        }];
      }
      var nextVal = mat[u][v] ? 0 : 1;
      mat[u][v] = nextVal;
      mat[v][u] = nextVal;
      return [{
        line: 7, skelLine: 2,
        title: (nextVal ? "对称连边" : "对称删边") + "：edges[" + u + "][" + v + "] = edges[" + v + "][" + u + "] = " + nextVal,
        detail: "提示：你不仅可以直接点击右侧邻接矩阵任意格子增删无向边，还可以按住左侧图顶点自由拖拽拓扑位置！",
        vars: { u: u, v: v, 对称更新: "(" + u + "," + v + ") & (" + v + "," + u + ")" },
        state: { hl: [u, v], selfErr: -1 }
      }];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<span style="font-size:12px;font-weight:700;color:var(--text-muted)">💡 拖拽顶点或点击矩阵单元格，或试预设：</span>' +
          '<button type="button" class="case-pill" id="ge-add">连接 (3, 4)</button>' +
          '<button type="button" class="case-pill bug-btn" id="ge-self">💥 点击对角线自环 (2, 2)</button>' +
          '<button type="button" class="case-pill bug-btn" id="ge-oob">💥 越界加边 (0, 6)</button>';
        bar.querySelector("#ge-add").addEventListener("click", function () { pl.setSteps(stepFromEdge(3, 4), false); });
        bar.querySelector("#ge-self").addEventListener("click", function () { pl.setSteps(stepFromEdge(2, 2), false); });
        bar.querySelector("#ge-oob").addEventListener("click", function () { pl.setSteps(stepFromEdge(0, 6), false); });
      },
      renderCanvas: function (st, step, pl) {
        var wrap = document.createElement("div");
        wrap.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:22px;width:100%;";

        // Left Draggable SVG Graph
        var svg = SVG.el("svg", { viewBox: "0 0 260 235", style: "width:255px;height:auto;touch-action:none;" });
        for (var u = 0; u < N; u++) {
          for (var v = u + 1; v < N; v++) {
            if (mat[u][v]) {
              var isHl = (st.hl[0] === u && st.hl[1] === v) || (st.hl[0] === v && st.hl[1] === u);
              svg.appendChild(SVG.el("line", {
                x1: coords[u].x, y1: coords[u].y, x2: coords[v].x, y2: coords[v].y,
                stroke: isHl ? "#84CC16" : "var(--lavender)", "stroke-width": isHl ? 3.2 : 2
              }));
            }
          }
        }

        var dragIdx = -1;
        coords.forEach(function (pt, idx) {
          var isErr = st.selfErr === idx;
          var isEnd = st.hl[0] === idx || st.hl[1] === idx;
          var g = SVG.el("g", { style: "cursor:grab" });
          g.appendChild(SVG.el("circle", {
            cx: pt.x, cy: pt.y, r: 19,
            fill: isErr ? "var(--rose-soft)" : isEnd ? "var(--lime-soft)" : "var(--bg-card)",
            stroke: isErr ? "var(--rose)" : isEnd ? "#84CC16" : "var(--lavender)",
            "stroke-width": 2.3
          }));
          g.appendChild(SVG.el("text", {
            x: pt.x, y: pt.y + 5, "text-anchor": "middle", fill: "var(--text-main)",
            "font-size": "13.5", "font-weight": "800", class: "mono"
          }, idx));
          g.addEventListener("pointerdown", function (e) {
            dragIdx = idx;
            e.preventDefault();
          });
          svg.appendChild(g);
        });

        svg.addEventListener("pointermove", function (e) {
          if (dragIdx < 0) return;
          var rect = svg.getBoundingClientRect();
          var sx = ((e.clientX - rect.left) / rect.width) * 260;
          var sy = ((e.clientY - rect.top) / rect.height) * 235;
          coords[dragIdx].x = Math.max(22, Math.min(238, sx));
          coords[dragIdx].y = Math.max(22, Math.min(213, sy));
          pl._renderCurrent(false);
        });
        svg.addEventListener("pointerup", function () { dragIdx = -1; });
        svg.addEventListener("pointerleave", function () { dragIdx = -1; });
        wrap.appendChild(svg);

        // Right Clickable Symmetric Adjacency Matrix
        var mGrid = document.createElement("div");
        mGrid.className = "mat-grid";
        mGrid.style.gridTemplateColumns = "repeat(6, 36px)";
        mGrid.appendChild(document.createElement("div"));
        for (var c0 = 0; c0 < N; c0++) {
          var th = document.createElement("div");
          th.className = "mono";
          th.style.cssText = "display:grid;place-items:center;font-size:11px;font-weight:800;color:var(--text-muted);";
          th.textContent = "[" + c0 + "]";
          mGrid.appendChild(th);
        }
        for (var r = 0; r < N; r++) {
          var rh = document.createElement("div");
          rh.className = "mono";
          rh.style.cssText = "display:grid;place-items:center;font-size:11px;font-weight:800;color:var(--text-muted);";
          rh.textContent = "[" + r + "]";
          mGrid.appendChild(rh);

          for (var c = 0; c < N; c++) {
            var cell = document.createElement("div");
            var symMatch = (st.hl[0] === r && st.hl[1] === c) || (st.hl[0] === c && st.hl[1] === r);
            var diagErr = (r === c && st.selfErr === r);
            cell.className = "mat-cell" + (symMatch ? " hl" : (mat[r][c] ? " peer" : ""));
            cell.style.cssText = "width:36px;height:34px;font-size:12.5px;" + (diagErr ? "background:var(--rose-soft);border-color:var(--rose);color:var(--rose);" : "");
            cell.textContent = String(mat[r][c]);
            (function (uu, vv) {
              cell.addEventListener("click", function () {
                pl.setSteps(stepFromEdge(uu, vv), false);
                if (uu === vv) {
                  DSL.Audio.bug();
                  DSL.emit("canvasInteract", {
                    tag: "💥 自环拦截护盾",
                    mood: "warn",
                    html: "被我拦住啦！你点击了主对角线 <code>edges[" + uu + "][" + vv + "]</code>，简单无向图不允许自己连自己（<code>u == v</code>），必须返回 <code>false</code>！"
                  });
                } else {
                  DSL.Audio.step(uu + vv);
                  var nowConnected = mat[uu][vv] === 1;
                  DSL.emit("canvasInteract", {
                    tag: "对称矩阵镜像联动",
                    mood: "eureka",
                    html: "瞧见镜像魔法了吗？你点击了 <code>edges[" + uu + "][" + vv + "]</code>，无向图立刻同步把对称位置 <code>edges[" + vv + "][" + uu + "]</code> 也设为 <strong>" + (nowConnected ? "1 (相连)" : "0 (断开)") + "</strong>！"
                  });
                }
              });
            })(r, c);
            mGrid.appendChild(cell);
          }
        }
        wrap.appendChild(mGrid);

        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    player.setSteps([{
      line: 7, skelLine: 2,
      title: "交互就绪：点击右侧邻接矩阵任意格实时增删无向边，或拖拽左侧顶点！",
      detail: "观察 edges[u][v] 与 edges[v][u] 如何像镜子一样关于主对角线对称跳变。",
      vars: { 顶点数: 5, 对称矩阵: "edges[u][v] == edges[v][u]" },
      state: { hl: [0, 1], selfErr: -1 }
    }], false);
    return player;
  };

  // Shared Graph SVG Renderer for BFS & DFS
  function renderTraversalGraph(canvas, st) {
    var pts = st.pts;
    var edges = st.edges;
    var svg = SVG.el("svg", { viewBox: "0 0 420 190", class: "lab-svg", style: "max-width:440px" });

    edges.forEach(function (e) {
      svg.appendChild(SVG.el("line", {
        x1: pts[e[0]].x, y1: pts[e[0]].y, x2: pts[e[1]].x, y2: pts[e[1]].y,
        stroke: "var(--border-strong)", "stroke-width": 2.2
      }));
    });

    pts.forEach(function (p, id) {
      var isCur = st.cur === id;
      var isDup = st.dup === id;
      var isVis = st.visited.indexOf(id) >= 0;
      var fill = isDup ? "var(--rose-soft)" : isCur ? "var(--lime-soft)" : isVis ? "var(--lavender-soft)" : "var(--bg-card)";
      var stroke = isDup ? "var(--rose)" : isCur ? "#84CC16" : isVis ? "var(--lavender)" : "var(--border-strong)";

      svg.appendChild(SVG.el("circle", { cx: p.x, cy: p.y, r: 21, fill: fill, stroke: stroke, "stroke-width": 2.4 }));
      svg.appendChild(SVG.el("text", { x: p.x, y: p.y + 5, "text-anchor": "middle", fill: "var(--text-main)", "font-size": "14", "font-weight": "800", class: "mono" }, id));
    });

    var wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;display:flex;flex-direction:column;align-items:center;gap:8px;";
    wrap.appendChild(svg);
    var bar = document.createElement("div");
    bar.className = "mono";
    bar.style.cssText = "font-size:12px;padding:5px 12px;border-radius:8px;background:var(--bg-subtle);";
    bar.textContent = st.footer;
    wrap.appendChild(bar);
    canvas.innerHTML = "";
    canvas.appendChild(wrap);
  }

  // ===========================================================================
  // 08-2: graph/bfs
  // ===========================================================================
  DSL.LABS["graph/bfs"] = function (mount, sublab) {
    var pts = [{ x: 65, y: 95 }, { x: 185, y: 38 }, { x: 185, y: 152 }, { x: 305, y: 95 }, { x: 380, y: 95 }];
    var edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];

    function buildBFS(lateBug) {
      var adj = [[1, 2], [0, 3], [0, 3], [1, 2, 4], [3]];
      var steps = [];
      if (lateBug) {
        return [
          {
            line: 8, skelLine: 2,
            title: "扩展起点 0：邻居 1、2 入队（错误写法此时尚未标记 visited！）",
            detail: "队列变为 [1, 2]。接下来看扩展 1 和 2 时菱形汇合点 3 的灾难：",
            vars: { 出队: 0, 队列: "[1, 2]", 输出: "0" },
            state: { pts: pts, edges: edges, cur: 0, visited: [0], footer: "Queue: [1, 2]  |  输出: 0" }
          },
          {
            line: 13, skelLine: 2, isBug: true,
            title: "💥 扩展 1 时 3 入队；紧接着扩展 2 时因 3 还没出队未盖章，3 被第二次塞进队列！",
            detail: "队列变成 [3, 3]！汇合顶点 3 将被重复出队、重复输出两次！在大规模网格图中甚至会引发指数级内存爆炸！",
            vars: { 污染队列: "[3, 3] (重复入队!)", 错误输出: "0 → 1 → 2 → 3 → 3" },
            state: { pts: pts, edges: edges, cur: 2, dup: 3, visited: [0, 1, 2], footer: "⚠ 污染队列 Queue: [3, 3] → 顶点 3 被重复访问！" }
          }
        ];
      }

      var vis = [true, false, false, false, false];
      var q = [0], order = [];
      steps.push({
        line: 6, skelLine: 2,
        title: "起点 0 入队瞬间立即标记 visited[0] = true",
        detail: "铁律：入队即盖章！",
        vars: { queue: "[0]", visited: "{0}" },
        state: { pts: pts, edges: edges, cur: 0, visited: [0], footer: "Queue: [0]  |  输出: (空)" }
      });

      while (q.length) {
        var u = q.shift();
        order.push(u);
        adj[u].forEach(function (v) {
          if (!vis[v]) { vis[v] = true; q.push(v); }
        });
        var visList = [];
        vis.forEach(function (ok, idx) { if (ok) visList.push(idx); });
        steps.push({
          line: 12, skelLine: 2,
          title: "出队访问 " + u + "，将未访问邻居入队并当场标记 visited",
          detail: u === 1 ? "顶点 3 在被 1 发现入队时已标记 visited[3]=true，待会儿 2 再看 3 时就会安全跳过！" : "按距离起点层数波浪式推进。",
          vars: { u: u, queue: "[" + (q.join(",") || "空") + "]", 输出: order.join("→") },
          state: { pts: pts, edges: edges, cur: u, visited: visList, footer: "Queue: [" + q.join(", ") + "]  |  输出: " + order.join(" → ") }
        });
      }
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-b="ok">标准 BFS (入队即标 visited)</button>' +
          '<button type="button" class="case-pill bug-btn" data-b="bug">💥 错误示范：出队才标 visited</button>';
        bar.querySelectorAll("[data-b]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-b]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            pl.setSteps(buildBFS(btn.getAttribute("data-b") === "bug"), true);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        renderTraversalGraph(pl.elCanvas, st);
      }
    });

    player.setSteps(buildBFS(false), false);
    return player;
  };

  // ===========================================================================
  // 08-3: graph/dfs
  // ===========================================================================
  DSL.LABS["graph/dfs"] = function (mount, sublab) {
    var ptsConn = [{ x: 65, y: 95 }, { x: 185, y: 38 }, { x: 185, y: 152 }, { x: 315, y: 38 }, { x: 315, y: 152 }];
    var edgesConn = [[0, 1], [0, 2], [1, 3], [3, 4]];
    var edgesIsland = [[0, 1], [1, 2], [3, 4]]; // {0,1,2} and isolated {3,4}

    function buildDFS(withIsland) {
      var edges = withIsland ? edgesIsland : edgesConn;
      var adj = Array.from({ length: 5 }, function () { return []; });
      edges.forEach(function (e) { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); });
      var vis = new Array(5).fill(false);
      var out = [], callStack = [], steps = [];

      function dfs(u) {
        vis[u] = true;
        out.push(u);
        callStack.push("dfs(" + u + ")");
        var vIds = []; vis.forEach(function (ok, k) { if (ok) vIds.push(k); });
        steps.push({
          line: 3, skelLine: 2,
          title: "深潜踏入顶点 " + u + "，压入调用栈",
          detail: "当前 C++ 调用栈帧：" + callStack.join(" → "),
          vars: { 当前u: u, 调用栈深: callStack.length, 输出: out.join("→") },
          state: { pts: ptsConn, edges: edges, cur: u, visited: vIds, footer: "调用栈: " + callStack.join(" → ") + "  |  输出: " + out.join(" → ") }
        });
        adj[u].forEach(function (v) {
          if (!vis[v]) dfs(v);
        });
        callStack.pop();
      }

      dfs(0);
      if (withIsland) {
        var vIds2 = []; vis.forEach(function (ok, k) { if (ok) vIds2.push(k); });
        steps.push({
          line: 8, skelLine: 2,
          title: "单次 DFS(0) 回溯结束：孤岛连通分量 {3, 4} 未被触达！",
          detail: "验证结论：对于非连通图，外层需对所有 !visited[i] 循环调用 DFS 才能覆盖全图。",
          vars: { 已遍历分量: "{0, 1, 2}", 未访问孤岛: "{3, 4}" },
          state: { pts: ptsConn, edges: edges, cur: -1, visited: vIds2, footer: "单源 DFS 结束 | 未连接孤岛 {3, 4} 保持未访问" }
        });
      }
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-i="conn">连通图深潜与回溯</button>' +
          '<button type="button" class="case-pill" data-i="isl">含孤岛非连通图 ({0,1,2} | {3,4})</button>';
        bar.querySelectorAll("[data-i]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-i]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            pl.setSteps(buildDFS(btn.getAttribute("data-i") === "isl"), true);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        renderTraversalGraph(pl.elCanvas, st);
      }
    });

    player.setSteps(buildDFS(false), false);
    return player;
  };

  // ===========================================================================
  // 09-1: search/binary
  // ===========================================================================
  DSL.LABS["search/binary"] = function (mount, sublab) {
    var arr = [5, 14, 23, 38, 49, 62, 77];

    function buildBinSteps(target) {
      var low = 0, high = arr.length - 1, steps = [], cnt = 0;
      var linCnt = 0;
      for (var k = 0; k < arr.length; k++) { linCnt++; if (arr[k] === target) break; }

      while (low <= high) {
        cnt++;
        var mid = low + Math.floor((high - low) / 2);
        var hit = arr[mid] === target;
        steps.push({
          line: hit ? 5 : 4, skelLine: 2,
          title: hit
            ? "命中！arr[" + mid + "] == " + target + "（折半仅 " + cnt + " 步 vs 顺序查找 " + linCnt + " 步）"
            : "闭区间 [" + low + ", " + high + "] 取中点 mid = " + mid + " (值 " + arr[mid] + ")",
          detail: hit
            ? "直接返回下标 " + mid + "。"
            : (arr[mid] < target ? arr[mid] + " < " + target + " → 砍掉左半及 mid，令 low = mid + 1 = " + (mid + 1) : arr[mid] + " > " + target + " → 砍掉右半及 mid，令 high = mid - 1 = " + (mid - 1)),
          vars: { low: low, mid: mid, high: high, "arr[mid]": arr[mid], target: target },
          state: { low: low, mid: mid, high: high, hit: hit, crossed: false }
        });
        if (hit) return steps;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
      }

      steps.push({
        line: 9, skelLine: 2,
        title: "指针交错终止：low (" + low + ") > high (" + high + ")，闭区间彻底为空，返回 -1",
        detail: "观察画布上 low 与 high 左右错位交叉——这正是 while (low <= high) 干净终止的标志！",
        vars: { low: low, high: high, 返回: -1 },
        state: { low: low, mid: -1, high: high, hit: false, crossed: true }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<input id="bs-t" class="lab-inp" style="width:62px" type="number" value="62" />' +
          '<button type="button" class="run-custom-btn" id="bs-go">折半查找</button>' +
          '<button type="button" class="case-pill" data-v="77">查右边界 77 (low==high)</button>' +
          '<button type="button" class="case-pill" data-v="50">查不存在值 50 (观察交错)</button>';
        bar.querySelector("#bs-go").addEventListener("click", function () {
          pl.setSteps(buildBinSteps(Number(bar.querySelector("#bs-t").value) || 62), true);
        });
        bar.querySelectorAll("[data-v]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var v = Number(btn.getAttribute("data-v"));
            bar.querySelector("#bs-t").value = v;
            pl.setSteps(buildBinSteps(v), true);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        var wrap = document.createElement("div");
        wrap.className = "arr-strip";
        arr.forEach(function (v, i) {
          var tags = [];
          if (i === st.low) tags.push('<span class="ptr-tag" data-flip-id="bs-low">low</span>');
          if (i === st.mid) tags.push('<span class="ptr-tag lime" data-flip-id="bs-mid">mid</span>');
          if (i === st.high) tags.push('<span class="ptr-tag amber" data-flip-id="bs-high">high</span>');
          var inRange = !st.crossed && i >= st.low && i <= st.high;
          var tone = st.hit && i === st.mid ? "focus-lime" : (i === st.mid ? "focus-amber" : (st.crossed ? "inactive" : (!inRange ? "inactive" : "focus-lav")));
          var slot = document.createElement("div");
          slot.className = "arr-slot";
          slot.innerHTML =
            '<div class="ptr-pill-stack">' + tags.join("") + "</div>" +
            '<div class="slot-box ' + tone + '">' + v + "</div>" +
            '<div class="slot-idx">[' + i + "]</div>";
          wrap.appendChild(slot);
        });
        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    player.setSteps(buildBinSteps(62), false);
    return player;
  };

  // Shared Hash Buckets Renderer (CAPACITY = 5)
  function renderHashBuckets(canvas, buckets, hlBucket, hlKey, errMsg) {
    var wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;max-width:520px;display:flex;flex-direction:column;gap:7px;";
    if (errMsg) {
      var eb = document.createElement("div");
      eb.style.cssText = "padding:8px 12px;border-radius:9px;background:var(--rose-soft);color:var(--rose);font-weight:800;font-size:12.5px;";
      eb.textContent = errMsg;
      wrap.appendChild(eb);
    }
    buckets.forEach(function (chain, bIdx) {
      var row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;gap:8px;";
      var bBox = document.createElement("div");
      bBox.className = "slot-box " + (bIdx === hlBucket ? "focus-lav" : "");
      bBox.style.cssText = "width:48px;height:36px;font-size:12.5px;border-radius:9px;";
      bBox.textContent = "[" + bIdx + "]";
      row.appendChild(bBox);

      if (!chain.length) {
        var nl = document.createElement("span");
        nl.className = "mono";
        nl.style.cssText = "font-size:12px;color:var(--text-muted);";
        nl.textContent = "→ nullptr";
        row.appendChild(nl);
      } else {
        chain.forEach(function (k) {
          var ar = document.createElement("span");
          ar.textContent = "→";
          ar.style.color = "var(--text-muted)";
          row.appendChild(ar);

          var nd = document.createElement("div");
          nd.className = "slot-box " + (bIdx === hlBucket && k === hlKey ? "focus-lime" : "");
          nd.style.cssText = "width:52px;height:36px;font-size:13px;border-radius:9px;";
          nd.setAttribute("data-flip-id", "hash-" + bIdx + "-" + k);
          nd.setAttribute("data-ghost-label", String(k));
          nd.textContent = String(k);
          row.appendChild(nd);
        });
      }
      wrap.appendChild(row);
    });
    canvas.innerHTML = "";
    canvas.appendChild(wrap);
  }

  // ===========================================================================
  // 09-2: search/hash
  // ===========================================================================
  DSL.LABS["search/hash"] = function (mount, sublab) {
    var CAP = 5;
    var buckets = [[10], [], [7, 12], [-2], []];

    function countNodes(b) { return b.reduce(function (s, c) { return s + c.length; }, 0); }

    function insertHashSteps(key, rawNegBug) {
      var b = DSL.clone(buckets);
      var rawMod = key % CAP;
      if (rawNegBug && rawMod < 0) {
        return [{
          line: 2, skelLine: 2, isBug: true,
          title: "💥 C++ 负数取模陷阱：" + key + " % 5 == " + rawMod + "，访问 buckets[" + rawMod + "] 负下标越界崩溃！",
          detail: "C++11 规定余数符号随被除数！必须判断 if (r < 0) r += CAPACITY 修正到正桶号 " + (rawMod + CAP) + "！",
          vars: { key: key, "key % 5": rawMod, 越界访问: "buckets[" + rawMod + "]" },
          heap: { active: countNodes(b), leaked: 0 },
          state: { buckets: b, hlB: -1, hlK: null, err: "⚠ 访问 buckets[" + rawMod + "] 触发栈/堆负偏移越界崩溃！" }
        }];
      }

      var idx = rawMod < 0 ? rawMod + CAP : rawMod;
      var steps = [{
        line: 3, skelLine: 2,
        title: "安全桶号计算：bucketIndex(" + key + ") = " + idx,
        detail: rawMod < 0 ? (key + " % 5 = " + rawMod + " < 0，加 5 修正为桶 [" + idx + "]！") : (key + " % 5 = " + idx + "，定位到桶 [" + idx + "]。"),
        vars: { key: key, rawMod: rawMod, bucketIdx: idx },
        heap: { active: countNodes(b), leaked: 0 },
        state: { buckets: DSL.clone(b), hlB: idx, hlK: null }
      }];

      if (b[idx].indexOf(key) >= 0) {
        steps.push({
          line: 10, skelLine: 2,
          title: "扫描桶链发现键 " + key + " 已存在，拒绝重复插入",
          detail: "返回 false，不分配新节点。",
          vars: { key: key, 返回: "false (已存在)" },
          heap: { active: countNodes(b), leaked: 0 },
          state: { buckets: DSL.clone(b), hlB: idx, hlK: key }
        });
        return steps;
      }

      b[idx].push(key);
      buckets = b;
      steps.push({
        line: 15, skelLine: 2,
        title: "new Node(" + key + ") 尾插挂入桶 [" + idx + "] 末尾",
        detail: "拉链法优雅化解哈希冲突！",
        vars: { 插入键: key, 所在桶: idx, 桶链长: b[idx].length },
        heap: { active: countNodes(b), leaked: 0 },
        state: { buckets: DSL.clone(b), hlB: idx, hlK: key }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<input id="hs-k" class="lab-inp" style="width:62px" type="number" value="-7" />' +
          '<button type="button" class="run-custom-btn" id="hs-ins">安全插入 key</button>' +
          '<button type="button" class="case-pill" id="hs-col">同桶冲突 +17</button>' +
          '<button type="button" class="case-pill bug-btn" id="hs-bug">💥 负数 -7 直接 % 崩溃</button>' +
          '<button type="button" class="case-pill" id="hs-rst">重置</button>';
        bar.querySelector("#hs-ins").addEventListener("click", function () {
          var k = Number(bar.querySelector("#hs-k").value);
          pl.setSteps(insertHashSteps(isNaN(k) ? -7 : k, false), true);
        });
        bar.querySelector("#hs-col").addEventListener("click", function () {
          pl.setSteps(insertHashSteps(17, false), true);
        });
        bar.querySelector("#hs-bug").addEventListener("click", function () {
          pl.setSteps(insertHashSteps(-7, true), false);
        });
        bar.querySelector("#hs-rst").addEventListener("click", function () {
          buckets = [[10], [], [7, 12], [-2], []];
          pl.setSteps(insertHashSteps(-7, false), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderHashBuckets(pl.elCanvas, st.buckets, st.hlB, st.hlK, st.err);
      }
    });

    buckets = [[10], [], [7, 12], [-2], []];
    player.setSteps(insertHashSteps(-7, false), false);
    return player;
  };

  // ===========================================================================
  // 09-3: search/hash-remove
  // ===========================================================================
  DSL.LABS["search/hash-remove"] = function (mount, sublab) {
    function buildHashRem(mode) {
      var b0 = [[10], [], [7, 12, 17], [3], []];
      if (mode === "head") {
        var b1 = [[10], [], [12, 17], [3], []];
        return [
          {
            line: 7, skelLine: 2,
            title: "删除桶首节点 key = 7：此时 prev == nullptr，直接修改 buckets[2] = cur->next",
            detail: "桶首没有前驱节点，必须直接更新桶数组头指针 buckets[2] 指向 12，再 delete cur！",
            vars: { key: 7, idx: 2, prev: "nullptr" },
            heap: { active: 4, leaked: 0 },
            state: { buckets: b1, hlB: 2, hlK: 12 }
          }
        ];
      }
      if (mode === "destroy") {
        return [
          {
            line: 19, skelLine: 2,
            title: "~HashTable() 逐桶析构：先 nxt = cur->next 保存后继，再 delete cur",
            detail: "从桶 [0] 扫到桶 [4]，5 个堆上链表节点依次安全释放，活跃堆块归零！",
            vars: { 已扫描桶: "0 .. 4", 释放节点总数: 5 },
            heap: { active: 0, leaked: 0 },
            state: { buckets: [[], [], [], [], []], hlB: 4, hlK: null }
          }
        ];
      }
      // mid node 12
      var bMid = [[10], [], [7, 17], [3], []];
      return [
        {
          line: 8, skelLine: 2,
          title: "删除链中节点 key = 12：prev (7) 不为空，执行 prev->next = cur->next 并 delete",
          detail: "前驱节点 7 直接跨过 12 牵手 17，并释放 12 占用的堆块。",
          vars: { key: 12, prev: 7, next: 17 },
          heap: { active: 4, leaked: 0 },
          state: { buckets: bMid, hlB: 2, hlK: 17 }
        }
      ];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-hr="mid">删链中节点 (key=12)</button>' +
          '<button type="button" class="case-pill" data-hr="head">删桶首节点 (key=7)</button>' +
          '<button type="button" class="case-pill" data-hr="destroy">执行 ~HashTable() 全表析构</button>';
        bar.querySelectorAll("[data-hr]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-hr]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            pl.setSteps(buildHashRem(btn.getAttribute("data-hr")), false);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        renderHashBuckets(pl.elCanvas, st.buckets, st.hlB, st.hlK);
      }
    });

    player.setSteps(buildHashRem("mid"), false);
    return player;
  };

  // Shared Pillar Bar Renderer for Sorting
  function renderSortPillars(canvas, st) {
    var arr = st.arr || [];
    var maxV = arr.reduce(function (m, x) { var v = typeof x === "object" ? x.v : x; return Math.max(m, v); }, 1);
    var wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;display:flex;flex-direction:column;align-items:center;gap:10px;";

    if (st.banner) {
      var bn = document.createElement("div");
      bn.style.cssText = "font-size:12.5px;font-weight:700;padding:4px 12px;border-radius:8px;background:var(--bg-subtle);";
      bn.innerHTML = st.banner;
      wrap.appendChild(bn);
    }

    var row = document.createElement("div");
    row.className = "sort-bars";
    var seenCounts = {};
    arr.forEach(function (item, i) {
      var v = typeof item === "object" ? item.v : item;
      var lbl = typeof item === "object" ? item.lbl : String(v);
      seenCounts[lbl] = (seenCounts[lbl] || 0) + 1;
      var flipKey = "sort-bar-" + lbl + "-" + seenCounts[lbl];
      var h = Math.round(38 + (v / maxV) * 105);
      var col = document.createElement("div");
      col.className = "sort-col";
      col.setAttribute("data-flip-id", flipKey);
      var cls = "sort-pillar";
      if (st.pivot === i) cls += " pivot-lime";
      else if (st.cmp && st.cmp.indexOf(i) >= 0) cls += " comparing";
      else if (st.locked && st.locked.indexOf(i) >= 0) cls += " locked";

      col.innerHTML =
        '<div class="' + cls + '" style="height:' + h + 'px">' + esc(lbl) + "</div>" +
        '<span class="slot-idx">[' + i + "]</span>";
      row.appendChild(col);
    });
    wrap.appendChild(row);
    canvas.innerHTML = "";
    canvas.appendChild(wrap);
  }

  // ===========================================================================
  // 10-1: sort/bubble
  // ===========================================================================
  DSL.LABS["sort/bubble"] = function (mount, sublab) {
    function buildBubble(arr0) {
      var a = arr0.slice();
      var n = a.length, steps = [], locked = [];
      for (var pass = 0; pass < n - 1; pass++) {
        var swapped = false;
        for (var j = 0; j < n - 1 - pass; j++) {
          var willSwap = a[j] > a[j + 1];
          if (willSwap) {
            var t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
            swapped = true;
          }
          steps.push({
            line: willSwap ? 6 : 5, skelLine: 2,
            title: "第 " + (pass + 1) + " 轮比较 [" + j + "] 与 [" + (j + 1) + "]：" + (willSwap ? "逆序交换上浮！" : "顺序已对，不交换"),
            detail: "较大气泡不断向右推进。",
            vars: { pass: pass, j: j, swapped: swapped },
            state: { arr: a.slice(), cmp: [j, j + 1], locked: locked.slice() }
          });
        }
        locked.push(n - 1 - pass);
        if (!swapped) {
          steps.push({
            line: 10, skelLine: 2,
            title: "提前剪枝生效！本轮 swapped == false，全局已有序，立省后续多余轮次！",
            detail: "最优情况下冒泡排序只需 O(n) 一轮扫描即可结束。",
            vars: { pass: pass, swapped: false },
            state: { arr: a.slice(), cmp: [], locked: [0, 1, 2, 3, 4] }
          });
          return steps;
        }
      }
      locked.push(0);
      steps.push({
        line: 11, skelLine: 2,
        title: "冒泡排序全部完成",
        detail: "所有元素已归位。",
        vars: { 结果: a.join(", ") },
        state: { arr: a.slice(), cmp: [], locked: locked }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-b="std">标准逆序上浮 [5, 1, 4, 2, 3]</button>' +
          '<button type="button" class="case-pill" data-b="fast">已排好序 [1, 2, 3, 4, 5] (1轮剪枝!)</button>';
        bar.querySelectorAll("[data-b]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-b]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            pl.setSteps(buildBubble(btn.getAttribute("data-b") === "fast" ? [1, 2, 3, 4, 5] : [5, 1, 4, 2, 3]), true);
          });
        });
      },
      renderCanvas: function (st, step, pl) { renderSortPillars(pl.elCanvas, st); }
    });

    player.setSteps(buildBubble([5, 1, 4, 2, 3]), false);
    return player;
  };

  // ===========================================================================
  // 10-2: sort/quick
  // ===========================================================================
  DSL.LABS["sort/quick"] = function (mount, sublab) {
    function buildQuickSteps() {
      var a = [4, 1, 5, 2, 3];
      var steps = [];
      var locked = [];

      function qsort(low, high, depth) {
        if (low >= high) {
          if (low === high) locked.push(low);
          return;
        }
        var pivot = a[high];
        var i = low;
        steps.push({
          line: 2, skelLine: 2,
          title: "递归区间 [" + low + " .. " + high + "]：选末尾元素 pivot = " + pivot + " 为基准",
          detail: "递归深度 = " + depth + "，指针 i = " + low + " 守护左侧 <= pivot 边界。",
          vars: { 区间: "[" + low + ", " + high + "]", pivot: pivot, i: i },
          state: { arr: a.slice(), pivot: high, cmp: [], locked: locked.slice(), banner: "当前 partition 闭区间: <strong class='mono'>[" + low + ", " + high + "]</strong> · 基准 pivot = " + pivot }
        });

        for (var j = low; j < high; j++) {
          var less = a[j] < pivot;
          if (less) {
            var t = a[i]; a[i] = a[j]; a[j] = t;
            i++;
          }
          steps.push({
            line: less ? 6 : 5, skelLine: 2,
            title: "扫描 j = " + j + "：" + (less ? "小于基准，交换归拢到左侧并 ++i" : ">= 基准，留在右侧"),
            detail: "[ " + low + " .. " + (i - 1) + " ] 内全部小于基准 " + pivot + "。",
            vars: { i: i, j: j, pivot: pivot },
            state: { arr: a.slice(), pivot: high, cmp: [j], locked: locked.slice(), banner: "当前 partition 闭区间: <strong class='mono'>[" + low + ", " + high + "]</strong>" }
          });
        }
        var tp = a[i]; a[i] = a[high]; a[high] = tp;
        locked.push(i);
        steps.push({
          line: 10, skelLine: 2,
          title: "基准一步归位！swap(data[" + i + "], data[" + high + "]) → 基准 " + pivot + " 永久锁定在下标 " + i,
          detail: "接下来分别递归排左子区间 [" + low + ", " + (i - 1) + "] 与右子区间 [" + (i + 1) + ", " + high + "]（绝不再包含 " + i + "！）。",
          vars: { 基准最终下标p: i, 左子区间: "[" + low + "," + (i - 1) + "]", 右子区间: "[" + (i + 1) + "," + high + "]" },
          state: { arr: a.slice(), pivot: i, cmp: [], locked: locked.slice(), banner: "✓ 基准 " + pivot + " 已钉死在最终下标 [" + i + "]" }
        });

        qsort(low, i - 1, depth + 1);
        qsort(i + 1, high, depth + 1);
      }

      qsort(0, a.length - 1, 1);
      steps.push({
        line: 17, skelLine: 2,
        title: "快速排序递归树全部收敛完成！",
        detail: "有序结果：" + a.join(", "),
        vars: { 结果: a.join(", ") },
        state: { arr: a.slice(), pivot: -1, cmp: [], locked: [0, 1, 2, 3, 4], banner: "✓ 快速排序全部归位" }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      renderCanvas: function (st, step, pl) { renderSortPillars(pl.elCanvas, st); }
    });

    player.setSteps(buildQuickSteps(), false);
    return player;
  };

  // ===========================================================================
  // 10-3: sort/merge (3a / 3b Stability Proof + 3-Way Algorithm Duel!)
  // ===========================================================================
  DSL.LABS["sort/merge"] = function (mount, sublab) {
    function buildStabilityMerge() {
      var data = [
        { v: 2, lbl: "2" }, { v: 3, lbl: "3ₐ" }, { v: 5, lbl: "5" },
        { v: 1, lbl: "1" }, { v: 3, lbl: "3ᵦ" }, { v: 4, lbl: "4" }
      ];
      var temp = [];
      var i = 0, mid = 2, j = 3, high = 5;
      var steps = [{
        line: 2, skelLine: 2,
        title: "准备合并两段有序区间：左段 [2, 3ₐ, 5] 与 右段 [1, 3ᵦ, 4]",
        detail: "注意两个相等数值带有角标 3ₐ（左段）和 3ᵦ（右段），观察 <= 如何守护它们的先后顺序！",
        vars: { 左段: "[0..2]", 右段: "[3..5]" },
        state: { mode: "merge", arr: data, temp: [], i: i, j: j }
      }];

      while (i <= mid && j <= high) {
        var takeLeft = data[i].v <= data[j].v;
        var eqNote = data[i].v === data[j].v;
        var picked = takeLeft ? data[i++] : data[j++];
        temp.push(picked);
        steps.push({
          line: takeLeft ? 5 : 7, skelLine: 2,
          title: eqNote
            ? "★ 稳定性关键瞬间：3ₐ == 3ᵦ，因 data[i] <= data[j] 成立，优先取左段的 3ₐ！"
            : "比较选更小者 " + picked.lbl + " 放入 temp[" + (temp.length - 1) + "]",
          detail: eqNote ? "3ₐ 排在 3ᵦ 之前，相等元素的原始相对次序丝毫未乱！" : "双指针线性推进。",
          vars: { 刚写入temp: picked.lbl, i: i, j: j },
          state: { mode: "merge", arr: data, temp: temp.slice(), i: i, j: j }
        });
      }
      while (i <= mid) temp.push(data[i++]);
      while (j <= high) temp.push(data[j++]);

      steps.push({
        line: 11, skelLine: 2,
        title: "收尾剩余元素并拷回原数组：1, 2, 3ₐ, 3ᵦ, 4, 5",
        detail: "两段闭区间合流完成，3ₐ 依然稳居 3ᵦ 左侧！",
        vars: { 最终序列: temp.map(function (x) { return x.lbl; }).join(", ") },
        state: { mode: "merge", arr: temp.slice(), temp: temp.slice(), i: -1, j: -1, done: true }
      });
      return steps;
    }

    function buildDuelSteps() {
      // Benchmark on 12-element reversed array [12, 11, ..., 1]
      var n = 12;
      function runCounts() {
        var a1 = Array.from({ length: n }, function (_, k) { return n - k; });
        var bCmp = 0, bMov = 0;
        for (var p = 0; p < n - 1; p++) {
          for (var j = 0; j < n - 1 - p; j++) {
            bCmp++;
            if (a1[j] > a1[j + 1]) { var t = a1[j]; a1[j] = a1[j + 1]; a1[j + 1] = t; bMov += 3; }
          }
        }
        // Quick sort on random-ish [8, 3, 11, 1, 6, 12, 4, 9, 2, 10, 5, 7] vs reversed
        var sample = [8, 3, 11, 1, 6, 12, 4, 9, 2, 10, 5, 7];
        var a0 = sample.slice(); bCmp = 0; bMov = 0;
        for (var p2 = 0; p2 < n - 1; p2++) {
          for (var j2 = 0; j2 < n - 1 - p2; j2++) {
            bCmp++;
            if (a0[j2] > a0[j2 + 1]) { var t2 = a0[j2]; a0[j2] = a0[j2 + 1]; a0[j2 + 1] = t2; bMov += 2; }
          }
        }
        var qArr = sample.slice(), qCmp = 0, qSwp = 0;
        function qs(l, r) {
          if (l >= r) return;
          var pv = qArr[r], ii = l;
          for (var jj = l; jj < r; jj++) { qCmp++; if (qArr[jj] < pv) { var tt = qArr[ii]; qArr[ii] = qArr[jj]; qArr[jj] = tt; ii++; qSwp += 2; } }
          var tt2 = qArr[ii]; qArr[ii] = qArr[r]; qArr[r] = tt2; qSwp += 2;
          qs(l, ii - 1); qs(ii + 1, r);
        }
        qs(0, n - 1);

        var mArr = sample.slice(), mTmp = new Array(n), mCmp = 0, mWrt = 0;
        function ms(l, r) {
          if (l >= r) return;
          var m = (l + r) >> 1;
          ms(l, m); ms(m + 1, r);
          var i1 = l, j1 = m + 1, k1 = l;
          while (i1 <= m && j1 <= r) { mCmp++; mWrt++; mTmp[k1++] = mArr[i1] <= mArr[j1] ? mArr[i1++] : mArr[j1++]; }
          while (i1 <= m) { mWrt++; mTmp[k1++] = mArr[i1++]; }
          while (j1 <= r) { mWrt++; mTmp[k1++] = mArr[j1++]; }
          for (var z = l; z <= r; z++) mArr[z] = mTmp[z];
        }
        ms(0, n - 1);
        return { bCmp: bCmp, bMov: bMov, qCmp: qCmp, qSwp: qSwp, mCmp: mCmp, mWrt: mWrt };
      }
      var res = runCounts();
      return [{
        line: 4, skelLine: 2,
        title: "⚔️ 12 元乱序数组同台实测：归并比较 " + res.mCmp + " 次 vs 快排 " + res.qCmp + " 次 vs 冒泡 " + res.bCmp + " 次！",
        detail: "随着 n 增大到 10,000，O(n log n)（约 13 万次）与 O(n²)（约 5,000 万次）的差距将拉开数百倍！",
        vars: { 冒泡比较: res.bCmp, 快排比较: res.qCmp, 归并比较: res.mCmp },
        state: { mode: "duel", res: res }
      }];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        pl.disableAutoZoom = true;
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-mg="stab">归并合并与 3ₐ/3ᵦ 稳定性证明</button>' +
          '<button type="button" class="case-pill" data-mg="duel">⚔️ 冒泡 vs 快排 vs 归并同屏实测</button>';
        bar.querySelectorAll("[data-mg]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-mg]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            pl.setSteps(btn.getAttribute("data-mg") === "duel" ? buildDuelSteps() : buildStabilityMerge(), false);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        if (st.mode === "duel") {
          var r = st.res;
          var box = document.createElement("div");
          box.style.cssText = "width:100%;max-width:540px;display:flex;flex-direction:column;gap:12px;";
          var rows = [
            { name: "冒泡排序 O(n²)", cmp: r.bCmp, extra: "稳定 · 原地 O(1)", color: "var(--rose)" },
            { name: "快速排序 O(n log n)", cmp: r.qCmp, extra: "不稳定 · 递归栈 O(log n)", color: "var(--lavender)" },
            { name: "归并排序 O(n log n)", cmp: r.mCmp, extra: "稳定 · 辅助 temp O(n)", color: "#84CC16" }
          ];
          rows.forEach(function (it) {
            var pct = Math.round((it.cmp / r.bCmp) * 100);
            var item = document.createElement("div");
            item.style.cssText = "padding:10px 14px;border-radius:11px;background:var(--bg-card);border:1px solid var(--border);";
            item.innerHTML =
              '<div style="display:flex;justify-content:space-between;font-size:13px;font-weight:800;margin-bottom:6px;">' +
                "<span>" + it.name + '</span><span class="mono">' + it.cmp + " 次比较 (" + it.extra + ")</span>" +
              "</div>" +
              '<div style="height:8px;border-radius:999px;background:var(--bg-subtle);overflow:hidden;">' +
                '<div style="height:100%;width:' + pct + "%;background:" + it.color + ';border-radius:999px;"></div>' +
              "</div>";
            box.appendChild(item);
          });
          pl.elCanvas.innerHTML = "";
          pl.elCanvas.appendChild(box);
          return;
        }

        // Dual row: data[] on top, temp[] below
        var wrap = document.createElement("div");
        wrap.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:14px;width:100%;";

        var topRow = document.createElement("div");
        topRow.className = "arr-strip";
        st.arr.forEach(function (it, idx) {
          var tone = st.done ? "focus-lime" : (idx === st.i || idx === st.j ? "focus-amber" : (idx <= 2 ? "focus-lav" : ""));
          var s = document.createElement("div");
          s.className = "arr-slot";
          s.innerHTML =
            '<div class="ptr-pill-stack">' + (idx === st.i ? '<span class="ptr-tag">i</span>' : idx === st.j ? '<span class="ptr-tag amber">j</span>' : "") + "</div>" +
            '<div class="slot-box ' + tone + '" style="width:48px;height:46px">' + esc(it.lbl) + "</div>" +
            '<div class="slot-idx">data[' + idx + "]</div>";
          topRow.appendChild(s);
        });
        wrap.appendChild(topRow);

        var botRow = document.createElement("div");
        botRow.className = "arr-strip";
        for (var k = 0; k < 6; k++) {
          var tItem = st.temp[k];
          var ts = document.createElement("div");
          ts.className = "arr-slot";
          var flipAttr = tItem ? (' data-flip-id="mtemp-' + k + '" data-ghost-label="' + esc(tItem.lbl) + '"') : "";
          ts.innerHTML =
            '<div class="slot-box ' + (tItem ? "focus-lime" : "inactive") + '" style="width:48px;height:44px"' + flipAttr + ">" + (tItem ? esc(tItem.lbl) : "·") + "</div>" +
            '<div class="slot-idx">temp[' + k + "]</div>";
          botRow.appendChild(ts);
        }
        wrap.appendChild(botRow);

        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    player.setSteps(buildStabilityMerge(), false);
    return player;
  };
})(window);
