(function (global) {
  "use strict";

  var DSL = global.DSL;
  var SVG = DSL.SVG;
  var esc = DSL.esc;

  // Helper: Render contiguous array slots with hex addresses, pointer badges, and click hook
  function renderArrayCells(canvas, cfg) {
    var arr = cfg.arr || [];
    var size = cfg.size !== undefined ? cfg.size : arr.length;
    var ptrs = cfg.ptrs || {}; // { idx: [{text, tone}] }
    var tones = cfg.tones || {}; // { idx: 'focus-lime' | 'focus-lav' | 'focus-amber' | 'focus-rose' }
    var baseHex = cfg.baseHex || 0x1000;

    var wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;display:flex;flex-direction:column;align-items:center;gap:14px;";

    if (cfg.topBanner) {
      var bn = document.createElement("div");
      bn.style.cssText = "font-size:12.5px;font-weight:700;padding:5px 12px;border-radius:8px;background:var(--bg-subtle);color:var(--text-main);";
      bn.innerHTML = cfg.topBanner;
      wrap.appendChild(bn);
    }

    var strip = document.createElement("div");
    strip.className = "arr-strip";

    var seenArr = {};
    arr.forEach(function (val, i) {
      var isValid = i < size;
      var slot = document.createElement("div");
      slot.className = "arr-slot" + (cfg.onCellClick && isValid ? " clickable" : "");
      slot.setAttribute("data-flip-id", "slot-" + i);

      var pStack = document.createElement("div");
      pStack.className = "ptr-pill-stack";
      (ptrs[i] || []).forEach(function (p, pIdx) {
        var sp = document.createElement("span");
        sp.className = "ptr-tag" + (p.tone ? " " + p.tone : "");
        var ptrKey = String(p.text).split(/[=→(\s]/)[0] || ("p" + pIdx);
        sp.setAttribute("data-flip-id", "ptr-" + ptrKey);
        sp.textContent = p.text;
        pStack.appendChild(sp);
      });
      slot.appendChild(pStack);

      var box = document.createElement("div");
      var cls = "slot-box";
      if (!isValid && !tones[i]) cls += " inactive";
      if (tones[i]) cls += " " + tones[i];
      box.className = cls;
      box.textContent = (val === null || val === undefined) ? "·" : String(val);
      if (isValid && val !== null && val !== undefined && val !== "??") {
        var vk = String(val);
        seenArr[vk] = (seenArr[vk] || 0) + 1;
        box.setAttribute("data-flip-id", "arr-val-" + vk + "-" + seenArr[vk]);
        box.setAttribute("data-ghost-label", vk);
      }
      slot.appendChild(box);

      var idxEl = document.createElement("div");
      idxEl.className = "slot-idx";
      idxEl.textContent = "[" + i + "]";
      slot.appendChild(idxEl);

      if (cfg.showAddr !== false) {
        var addrEl = document.createElement("div");
        addrEl.className = "slot-addr";
        addrEl.textContent = "0x" + (baseHex + i * 4).toString(16).toUpperCase();
        slot.appendChild(addrEl);
      }

      if (cfg.onCellClick && isValid) {
        slot.addEventListener("click", function () { cfg.onCellClick(i); });
      }
      strip.appendChild(slot);
    });

    wrap.appendChild(strip);

    if (cfg.bottomHtml) {
      var bt = document.createElement("div");
      bt.style.cssText = "font-size:12.5px;color:var(--text-sec);text-align:center;";
      bt.innerHTML = cfg.bottomHtml;
      wrap.appendChild(bt);
    }

    canvas.innerHTML = "";
    canvas.appendChild(wrap);
  }

  // Helper: Render Singly Linked List SVG (supports self-loop bug & leaked orphan chain!)
  function renderLinkedListSVG(canvas, st) {
    var nodes = st.nodes || []; // [{val, addr, tone, label}]
    var leaks = st.leaks || []; // orphaned nodes [{val, addr}]
    var W = Math.max(540, 80 + (nodes.length + leaks.length) * 116);
    var H = st.floating ? 185 : 145;
    var baseY = st.floating ? 92 : 54;

    var svg = SVG.el("svg", { viewBox: "0 0 " + W + " " + H, class: "lab-svg" });
    svg.appendChild(SVG.defs());

    if (st.floating) {
      var fg = SVG.el("g", { "data-flip-id": "ll-float-" + st.floating.val, "data-ghost-label": String(st.floating.val) });
      fg.appendChild(SVG.el("rect", { x: 34, y: 12, width: 92, height: 36, rx: 10, fill: "var(--lime-soft)", stroke: "#84CC16", "stroke-width": 2 }));
      fg.appendChild(SVG.el("text", { x: 80, y: 35, "text-anchor": "middle", fill: "var(--text-main)", "font-size": "13", "font-weight": "800", class: "mono" }, "new:" + st.floating.val));
      svg.appendChild(fg);
    }

    function drawNode(n, x, y, isLeak) {
      var fill = "var(--bg-card)", stroke = "var(--border-strong)";
      if (isLeak || n.tone === "rose") { fill = "var(--rose-soft)"; stroke = "var(--rose)"; }
      else if (n.tone === "lime") { fill = "var(--lime-soft)"; stroke = "#84CC16"; }
      else if (n.tone === "lav") { fill = "var(--lavender-soft)"; stroke = "var(--lavender)"; }
      else if (n.tone === "amber") { fill = "var(--amber-soft)"; stroke = "var(--amber)"; }

      var ng = SVG.el("g", {
        "data-flip-id": (isLeak ? "ll-leak-" : "ll-node-") + n.val,
        "data-ghost-label": String(n.val)
      });
      if (n.label) {
        ng.appendChild(SVG.el("text", { x: x + 42, y: y - 9, "text-anchor": "middle", fill: isLeak ? "var(--rose)" : "var(--lavender)", "font-size": "11", "font-weight": "800", class: "mono" }, n.label));
      }
      if (n.tone === "lime" || n.tone === "rose") {
        ng.appendChild(SVG.el("rect", {
          x: x - 3, y: y - 3, width: 90, height: 50, rx: 13,
          fill: "none", stroke: stroke, "stroke-width": 1.6, class: "svg-node-halo"
        }));
      }
      ng.appendChild(SVG.el("rect", { x: x, y: y, width: 84, height: 44, rx: 11, fill: fill, stroke: stroke, "stroke-width": 2, "stroke-dasharray": isLeak ? "4 3" : "" }));
      ng.appendChild(SVG.el("line", { x1: x + 54, y1: y, x2: x + 54, y2: y + 44, stroke: stroke, "stroke-width": 1.3 }));
      ng.appendChild(SVG.el("text", { x: x + 27, y: y + 27, "text-anchor": "middle", fill: "var(--text-main)", "font-size": "15", "font-weight": "800", class: "mono" }, n.val));
      ng.appendChild(SVG.el("text", { x: x + 69, y: y + 26, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": "10", class: "mono" }, "•"));
      if (n.addr) {
        ng.appendChild(SVG.el("text", { x: x + 42, y: y + 58, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": "9.5", class: "mono" }, n.addr));
      }
      svg.appendChild(ng);
    }

    nodes.forEach(function (n, i) {
      var x = 28 + i * 114;
      drawNode(n, x, baseY, false);

      if (st.selfLoopAt === i) {
        // Draw red self-loop arc!
        svg.appendChild(SVG.el("path", {
          d: "M " + (x + 76) + " " + (baseY + 12) + " C " + (x + 115) + " " + (baseY - 34) + ", " + (x + 15) + " " + (baseY - 34) + ", " + (x + 36) + " " + (baseY - 2),
          fill: "none", stroke: "var(--rose)", "stroke-width": 2.6, class: "svg-flow-edge", "marker-end": "url(#arr-rose)"
        }));
      } else if (i < nodes.length - 1) {
        svg.appendChild(SVG.el("line", {
          x1: x + 84, y1: baseY + 22, x2: x + 111, y2: baseY + 22,
          stroke: "var(--lavender)", "stroke-width": 2.1, class: n.tone ? "svg-flow-edge" : "", "marker-end": "url(#arr-lav)"
        }));
      } else {
        svg.appendChild(SVG.el("line", {
          x1: x + 84, y1: baseY + 22, x2: x + 106, y2: baseY + 22,
          stroke: "var(--text-muted)", "stroke-width": 1.8, "marker-end": "url(#arr-muted)"
        }));
        svg.appendChild(SVG.el("text", { x: x + 112, y: baseY + 26, fill: "var(--text-muted)", "font-size": "11", "font-weight": "700", class: "mono" }, "NULL"));
      }
    });

    if (!nodes.length) {
      svg.appendChild(SVG.el("text", { x: 40, y: baseY + 26, fill: "var(--text-muted)", "font-size": "13", "font-weight": "700", class: "mono" }, "head → nullptr"));
    }

    // Draw orphaned leaked nodes in red dashed zone
    leaks.forEach(function (ln, k) {
      var lx = 44 + (nodes.length + k) * 114 + 28;
      ln.label = k === 0 ? "⚠ 孤立泄漏" : "泄漏";
      drawNode(ln, lx, baseY, true);
      if (k < leaks.length - 1) {
        svg.appendChild(SVG.el("line", { x1: lx + 84, y1: baseY + 22, x2: lx + 111, y2: baseY + 22, stroke: "var(--rose)", "stroke-width": 1.8, "marker-end": "url(#arr-rose)" }));
      }
    });

    canvas.innerHTML = "";
    canvas.appendChild(svg);
  }

  // ===========================================================================
  // 01-1: pointers/offset
  // ===========================================================================
  DSL.LABS["pointers/offset"] = function (mount, sublab) {
    var baseArr = [10, 20, 30, 40, 50];

    function defaultSteps() {
      return [
        {
          line: 2,
          title: "分配连续栈上数组 arr[5]",
          detail: "5 个 int 紧挨着排布在 0x1000 ~ 0x1010，每格相差 sizeof(int) = 4 字节。",
          vars: { arr: "0x1000", "sizeof(int)": "4B" },
          state: { arr: baseArr, ptrs: { 0: [{ text: "arr", tone: "" }] }, tones: {}, expr: "int arr[5] = {10, 20, 30, 40, 50};" }
        },
        {
          line: 3,
          title: "先把 p 放到第二格：p = arr + 1",
          detail: "指针加 1 不是地址字节 +1，而是前进 1 个 int（+4 字节），p 指向 0x1004 即 arr[1]。",
          vars: { p: "0x1004 (arr[1])" },
          state: { arr: baseArr, ptrs: { 1: [{ text: "p", tone: "lime" }] }, tones: { 1: "focus-lime" }, expr: "p = 0x1000 + 1 × 4 = 0x1004" }
        },
        {
          line: 4,
          title: "直接解引用 *p",
          detail: "读取地址 0x1004 内存中存放的整数，输出 20。",
          vars: { p: "arr[1]", "*p": 20, 输出: "20" },
          state: { arr: baseArr, ptrs: { 1: [{ text: "*p → 20", tone: "lime" }] }, tones: { 1: "focus-lime" }, expr: "*p == arr[1] == 20" }
        },
        {
          line: 5,
          title: "括号改变优先级：*(p + 2) 先偏移地址，再解引用",
          detail: "p 本身不动，临时地址从 arr[1] 向右跨 2 格到 arr[3] (0x100C)，解引用读出 40！",
          vars: { p: "arr[1]", "p + 2": "arr[3] (0x100C)", 输出: "40" },
          state: {
            arr: baseArr,
            ptrs: { 1: [{ text: "p", tone: "" }], 3: [{ text: "*(p+2)", tone: "lime" }] },
            tones: { 1: "focus-lav", 3: "focus-lime" },
            expr: "地址先偏移：*(0x1004 + 2×4) = *(0x100C) = 40"
          }
        },
        {
          line: 6,
          title: "无括号：*p + 2 先解引用取值，再给整数加 2",
          detail: "* 的优先级高于 +！先从 p 指向的 arr[1] 取出整数 20，再执行算术 20 + 2 = 22！",
          vars: { p: "arr[1]", "*p": 20, "*p + 2": 22, 输出: "22" },
          state: {
            arr: baseArr,
            ptrs: { 1: [{ text: "(*p)+2 = 22", tone: "amber" }] },
            tones: { 1: "focus-amber" },
            expr: "先解引用后算术：(*p) + 2 = 20 + 2 = 22（绝不是 40！）"
          }
        }
      ];
    }

    function exprSteps(exprType) {
      if (exprType === "neg") {
        return [{
          line: 5,
          title: "负偏移寻址：*(p - 1) 退回 arr[0]",
          detail: "只要结果仍落在数组合法区间内，C++ 指针支持负偏移：p 在 arr[1] 时，*(p - 1) 即 p[-1] = arr[0] = 10。",
          vars: { p: "arr[1]", "p - 1": "arr[0] (0x1000)", 结果: 10 },
          state: { arr: baseArr, ptrs: { 0: [{ text: "*(p-1)", tone: "lime" }], 1: [{ text: "p", tone: "" }] }, tones: { 0: "focus-lime", 1: "focus-lav" }, expr: "*(p - 1) == p[-1] == 10" }
        }];
      }
      if (exprType === "oob") {
        return [{
          line: 5,
          isBug: true,
          title: "💥 未定义行为 (UB)：*(p + 4) 越界解引用！",
          detail: "p 在 arr[1]，p + 4 指向 arr[5] (0x1014)，已冲出 5 格数组边界，解引用会读出栈上随机脏数据或触发崩溃！",
          vars: { p: "arr[1]", "p + 4": "0x1014 (越界!)", 状态: "Undefined Behavior" },
          state: { arr: [10, 20, 30, 40, 50, "??"], size: 5, ptrs: { 1: [{ text: "p", tone: "" }], 5: [{ text: "💥*(p+4)", tone: "rose" }] }, tones: { 5: "focus-rose" }, expr: "⚠ 0x1014 超出 arr[0..4] 合法内存边界！" }
        }];
      }
      return defaultSteps();
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-c="std">标准 5 步对比 (*(p+2) vs *p+2)</button>' +
          '<button type="button" class="case-pill" data-c="neg">试探负偏移 *(p - 1)</button>' +
          '<button type="button" class="case-pill bug-btn" data-c="oob">💥 越界解引用 *(p + 4)</button>';
        bar.querySelectorAll("[data-c]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-c]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            pl.setSteps(exprSteps(btn.getAttribute("data-c")), false);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        renderArrayCells(pl.elCanvas, {
          arr: st.arr,
          size: st.size !== undefined ? st.size : st.arr.length,
          ptrs: st.ptrs,
          tones: st.tones,
          topBanner: '<span class="mono">' + esc(st.expr) + "</span>"
        });
      }
    });

    player.setSteps(defaultSteps(), false);
    return player;
  };

  // ===========================================================================
  // 01-2: pointers/walk
  // ===========================================================================
  DSL.LABS["pointers/walk"] = function (mount, sublab) {
    var raw = [10, 20, 30, 40, 50];
    var curSize = 5;

    function buildWalk(sz, isBug) {
      var steps = [];
      if (!isBug && sz <= 0) {
        steps.push({
          line: 3,
          title: "size == 0 空边界拦截",
          detail: "传入 size = 0，函数在第 2~3 行直接安全 return，绝不解引用 arr。",
          vars: { size: 0, 输出: "(空)" },
          state: { arr: raw, size: 0, ptrs: {}, tones: {} }
        });
        return steps;
      }

      var out = [];
      var limit = isBug ? 6 : sz;
      var dispArr = isBug ? [10, 20, 30, 40, 50, -858993460] : raw;

      steps.push({
        line: 5,
        title: "准备进入循环 (有效长度 size = " + sz + ")",
        detail: "只有下标 [0, " + sz + ") 属于有效区，灰色槽位绝不可读取。提示：直接点击有效数组格子可跳到对应轮次！",
        vars: { size: sz, i: 0 },
        state: { arr: dispArr, size: sz, ptrs: { 0: [{ text: "arr+0", tone: "" }] }, tones: {} }
      });

      for (var i = 0; i < limit; i++) {
        var over = i >= sz;
        out.push(dispArr[i]);
        var ptrs = {};
        ptrs[i] = [{ text: "i=" + i, tone: over ? "rose" : "lime" }];
        var tones = {};
        tones[i] = over ? "focus-rose" : "focus-lime";
        steps.push({
          line: 6,
          isBug: over,
          title: over ? "💥 越界读取 *(arr + " + i + ") 读出栈垃圾值！" : "第 " + (i + 1) + " 轮：读取 *(arr + " + i + ") = " + dispArr[i],
          detail: over
            ? "循环条件若误写成 i <= size，就会冲出有效区读出未初始化的 0xCCCCCCCC (-858993460) 脏内存！"
            : "指针从首地址偏移 " + i + " 格，输出 " + dispArr[i] + "。当前累计输出：" + out.join(" "),
          vars: { i: i, size: sz, "*(arr+i)": dispArr[i], 输出: out.join(" ") },
          state: { arr: dispArr, size: sz, ptrs: ptrs, tones: tones }
        });
      }
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<span style="font-size:12px;font-weight:700;color:var(--text-muted)">切换演示用例:</span>' +
          '<button type="button" class="case-pill active" data-sz="5">size = 5</button>' +
          '<button type="button" class="case-pill" data-sz="3">size = 3 (部分有效)</button>' +
          '<button type="button" class="case-pill" data-sz="0">size = 0 (空表防御)</button>' +
          '<button type="button" class="case-pill bug-btn" data-sz="bug">💥 i &lt;= size 越界读脏值</button>';
        bar.querySelectorAll("[data-sz]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-sz]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            var v = btn.getAttribute("data-sz");
            if (v === "bug") {
              curSize = 5;
              pl.setSteps(buildWalk(5, true), true);
            } else {
              curSize = Number(v);
              pl.setSteps(buildWalk(curSize, false), false);
            }
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        renderArrayCells(pl.elCanvas, {
          arr: st.arr,
          size: st.size,
          ptrs: st.ptrs,
          tones: st.tones,
          bottomHtml: st.size > 0 ? "💡 交互提示：直接<strong>点击任意有效数组格子</strong>可瞬间跳转到该轮迭代" : "当前 size = 0，全部物理槽位处于灰显隔离态",
          onCellClick: function (clickedIdx) {
            pl.pause();
            if (clickedIdx + 1 < pl.steps.length) {
              pl.goTo(clickedIdx + 1, true, "cellClick");
              DSL.emit("canvasInteract", {
                tag: "直接寻址跃迁",
                mood: "eureka",
                html: "漂亮！你直接点击了 <code>arr[" + clickedIdx + "]</code>，指针立刻算术偏移 <code>arr + " + clickedIdx + "</code> 跳到地址 <code>0x" + (0x1000 + clickedIdx * 4).toString(16).toUpperCase() + "</code>，一步读出 <strong>" + st.arr[clickedIdx] + "</strong>！"
              });
            }
          }
        });
      }
    });

    player.setSteps(buildWalk(5, false), false);
    return player;
  };

  // ===========================================================================
  // 02-1: lists/sequential
  // ===========================================================================
  DSL.LABS["lists/sequential"] = function (mount, sublab) {
    var CAP = 8;
    var buf = [12, 25, 38, 0, 0, 0, 0, 0];
    var sz = 3;

    function pushSteps(val) {
      var b = buf.slice();
      var s = sz;
      if (s >= CAP) {
        return [{
          line: 3,
          isBug: true,
          title: "满表保护：size == CAPACITY (8)，拒绝尾插",
          detail: "定长顺序表已无空闲槽位，返回 false 防止缓冲区溢出！",
          vars: { size: s, CAPACITY: CAP, val: val, 返回: "false" },
          state: { arr: b, size: s, ptrs: {}, tones: { 7: "focus-rose" } }
        }];
      }
      var s1 = {
        line: 5,
        title: "写入当前尾后第一格 data[" + s + "] = " + val,
        detail: "下标 size (" + s + ") 恰好是第一个未使用的空闲格，直接 O(1) 赋值。",
        vars: { size: s, 写入下标: s, val: val },
        state: { arr: (function () { var c = b.slice(); c[s] = val; return c; })(), size: s + 1, ptrs: (function () { var p = {}; p[s] = [{ text: "新尾", tone: "lime" }]; return p; })(), tones: (function () { var t = {}; t[s] = "focus-lime"; return t; })() }
      };
      b[s] = val;
      s += 1;
      buf = b; sz = s;
      var s2 = {
        line: 6,
        title: "++size 推进有效边界到 " + s,
        detail: "有效区扩展为 [0, " + s + ")，pushBack 完成并返回 true。",
        vars: { size: s, CAPACITY: CAP, 返回: "true" },
        state: { arr: b.slice(), size: s, ptrs: (function () { var p = {}; if (s < CAP) p[s] = [{ text: "size=" + s, tone: "" }]; return p; })(), tones: (function () { var t = {}; t[s - 1] = "focus-lime"; return t; })() }
      };
      return [s1, s2];
    }

    function popSteps() {
      var b = buf.slice();
      if (sz === 0) {
        return [{
          line: 10,
          isBug: true,
          title: "空表保护：size == 0，无法尾删",
          detail: "顺序表已空，popBack() 直接返回 false，避免 size 变成 -1。",
          vars: { size: 0, 返回: "false" },
          state: { arr: b, size: 0, ptrs: {}, tones: {} }
        }];
      }
      var oldIdx = sz - 1;
      var oldVal = b[oldIdx];
      sz -= 1;
      return [{
        line: 11,
        title: "--size 逻辑收缩：原尾元素 " + oldVal + " 退入灰显无效区",
        detail: "无需清零内存，只要 size 从 " + (sz + 1) + " 减为 " + sz + "，data[" + oldIdx + "] 在逻辑上即刻失效，耗时严格 O(1)！",
        vars: { size: sz, 被淘汰旧值: oldVal, 返回: "true" },
        state: { arr: b, size: sz, ptrs: (function () { var p = {}; p[oldIdx] = [{ text: "已失效", tone: "amber" }]; return p; })(), tones: {} }
      }];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<input id="seq-v" class="lab-inp" style="width:68px" type="number" value="51" />' +
          '<button type="button" class="run-custom-btn" id="seq-push">尾插 pushBack</button>' +
          '<button type="button" class="case-pill" id="seq-pop">尾删 popBack</button>' +
          '<button type="button" class="case-pill bug-btn" id="seq-full">填满测溢出</button>' +
          '<button type="button" class="case-pill" id="seq-rst">重置</button>';
        bar.querySelector("#seq-push").addEventListener("click", function () {
          var v = Number(bar.querySelector("#seq-v").value);
          pl.setSteps(pushSteps(isNaN(v) ? 51 : v), true);
        });
        bar.querySelector("#seq-pop").addEventListener("click", function () {
          pl.setSteps(popSteps(), false);
        });
        bar.querySelector("#seq-full").addEventListener("click", function () {
          buf = [10, 20, 30, 40, 50, 60, 70, 80];
          sz = 8;
          pl.setSteps(pushSteps(99), false);
        });
        bar.querySelector("#seq-rst").addEventListener("click", function () {
          buf = [12, 25, 38, 0, 0, 0, 0, 0];
          sz = 3;
          pl.setSteps(pushSteps(51), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderArrayCells(pl.elCanvas, {
          arr: st.arr,
          size: st.size,
          ptrs: st.ptrs,
          tones: st.tones,
          topBanner: "有效区 <strong class='mono'>[0, " + st.size + ")</strong> · 灰显虚线框为尚未使用的预留容量 (CAPACITY = 8)"
        });
      }
    });

    player.setSteps(pushSteps(51), false);
    return player;
  };

  // ===========================================================================
  // 02-2: lists/array-insert
  // ===========================================================================
  DSL.LABS["lists/array-insert"] = function (mount, sublab) {
    var CAP = 8;
    var buf = [10, 20, 30, 40, 0, 0, 0, 0];
    var sz = 4;

    function buildInsert(idx, val, wrongForward) {
      var b = buf.slice();
      var s = sz;
      var steps = [];
      if (idx < 0 || idx > s || s >= CAP) {
        return [{
          line: 3, skelLine: 2, isBug: true,
          title: "非法下标或满表拦截",
          detail: "插入要求 0 <= idx <= size (" + s + ") 且 size < " + CAP + "。",
          vars: { idx: idx, size: s, 返回: "false" },
          state: { arr: b, size: s, ptrs: {}, tones: {} }
        }];
      }

      if (wrongForward) {
        // Show domino overwrite bug when shifting forward i = idx .. size-1!
        for (var k = idx; k < s; k++) {
          b[k + 1] = b[k];
          var tonesB = {}; tonesB[k] = "focus-amber"; tonesB[k + 1] = "focus-rose";
          var ptrsB = {}; ptrsB[k + 1] = [{ text: "💥被覆盖!", tone: "rose" }];
          steps.push({
            line: 5, skelLine: 3, isBug: true,
            title: "💥 错误方向 (从前往后 i=" + k + ")：data[" + (k + 1) + "] 被覆盖成 " + b[k] + "！",
            detail: "因为没先腾出后面格子的值就写 data[i+1] = data[i]，第一个元素 " + b[k] + " 像瘟疫一样把后面所有原始数据全覆盖掉了！",
            vars: { 错误循环: "i = " + k, 丢失原值: "永久损毁" },
            state: { arr: b.slice(), size: s + 1, ptrs: ptrsB, tones: tonesB }
          });
        }
        return steps;
      }

      for (var i = s - 1; i >= idx; i--) {
        b[i + 1] = b[i];
        var tones = {}; tones[i] = "focus-lav"; tones[i + 1] = "focus-amber";
        var ptrs = {}; ptrs[i] = [{ text: "i=" + i, tone: "" }]; ptrs[i + 1] = [{ text: "右移→", tone: "amber" }];
        steps.push({
          line: 5, skelLine: 3,
          title: "倒序右移：data[" + (i + 1) + "] = data[" + i + "] (" + b[i] + ")",
          detail: "从末尾 size - 1 倒着往 idx 搬移，确保每次写入的目标格已经提前腾空。",
          vars: { i: i, 搬移值: b[i], idx: idx },
          state: { arr: b.slice(), size: s + 1, ptrs: ptrs, tones: tones }
        });
      }

      b[idx] = val;
      s += 1;
      buf = b; sz = s;
      var fTones = {}; fTones[idx] = "focus-lime";
      var fPtrs = {}; fPtrs[idx] = [{ text: "插入 " + val, tone: "lime" }];
      steps.push({
        line: 7, skelLine: 4,
        title: "腾位完毕：写入 data[" + idx + "] = " + val + "，++size",
        detail: "新元素安全落位，原有元素无一丢失，有效长度更新为 " + s + "。",
        vars: { idx: idx, val: val, size: s },
        state: { arr: b.slice(), size: s, ptrs: fPtrs, tones: fTones }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<label style="font-size:12px">idx:</label><input id="ins-i" class="lab-inp" style="width:52px" type="number" value="1" min="0" max="7" />' +
          '<label style="font-size:12px">val:</label><input id="ins-v" class="lab-inp" style="width:62px" type="number" value="99" />' +
          '<button type="button" class="run-custom-btn" id="ins-go">倒序安全插入</button>' +
          '<button type="button" class="case-pill bug-btn" id="ins-bug">💥 错误示范：从前往后右移</button>' +
          '<button type="button" class="case-pill" id="ins-rst">重置</button>';
        bar.querySelector("#ins-go").addEventListener("click", function () {
          var i = Number(bar.querySelector("#ins-i").value) || 0;
          var v = Number(bar.querySelector("#ins-v").value) || 99;
          pl.setSteps(buildInsert(i, v, false), true);
        });
        bar.querySelector("#ins-bug").addEventListener("click", function () {
          buf = [10, 20, 30, 40, 0, 0, 0, 0]; sz = 4;
          pl.setSteps(buildInsert(1, 99, true), true);
        });
        bar.querySelector("#ins-rst").addEventListener("click", function () {
          buf = [10, 20, 30, 40, 0, 0, 0, 0]; sz = 4;
          pl.setSteps(buildInsert(1, 99, false), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderArrayCells(pl.elCanvas, { arr: st.arr, size: st.size, ptrs: st.ptrs, tones: st.tones });
      }
    });

    buf = [10, 20, 30, 40, 0, 0, 0, 0]; sz = 4;
    player.setSteps(buildInsert(1, 99, false), false);
    return player;
  };

  // ===========================================================================
  // 02-3: lists/linked
  // ===========================================================================
  DSL.LABS["lists/linked"] = function (mount, sublab) {
    var vals = [15, 28, 42];

    function makeNodes(arr, hlMap, lblMap) {
      return arr.map(function (v, i) {
        return {
          val: v,
          addr: "0x20" + ((i + 1) * 16).toString(16).toUpperCase(),
          tone: (hlMap && hlMap[i]) || "",
          label: (lblMap && lblMap[i]) || (i === 0 ? "head" : "")
        };
      });
    }

    function buildLinkedInsert(pos, val, swappedBug) {
      var cur = vals.slice();
      var steps = [];

      steps.push({
        line: 3,
        title: "在堆上 new Node(" + val + ")",
        detail: "向堆内存申请一块新节点，活跃堆块数 +1。",
        vars: { pos: pos, val: val, newNode: "0x2090" },
        heap: { active: cur.length + 1, leaked: 0 },
        state: { nodes: makeNodes(cur), floating: { val: val } }
      });

      if (pos === 0) {
        cur.unshift(val);
        vals = cur;
        steps.push({
          line: 6,
          title: "pos == 0 头插特判：newNode->next = head; head = newNode;",
          detail: "无需找前驱，先接上原头节点，再把 head 改指新节点，O(1) 完成。",
          vars: { head: val, 长度: cur.length },
          heap: { active: cur.length, leaked: 0 },
          state: { nodes: makeNodes(cur, { 0: "lime" }, { 0: "head(新)" }) }
        });
        return steps;
      }

      if (swappedBug) {
        steps.push({
          line: 11,
          title: "前驱指针 p 停在下标 0 节点 (" + cur[0] + ")",
          detail: "准备在 p 之后插入新节点 " + val + "……注意接下来两句顺序写反的灾难！",
          vars: { p: cur[0], newNode: val },
          heap: { active: cur.length + 1, leaked: 0 },
          state: { nodes: makeNodes(cur, { 0: "amber" }, { 0: "head / p" }), floating: { val: val } }
        });
        steps.push({
          line: 14,
          isBug: true,
          title: "💥 致命写反：先执行 p->next = newNode，再执行 newNode->next = p->next！",
          detail: "第一句把 p->next 改成了 newNode，原后继地址瞬间丢失！第二句 newNode->next = p->next 等于指向自己形成死循环自环，原后半截 2 个堆节点永久孤立泄漏！",
          vars: { "newNode->next": "newNode (死循环自环!)", 丢失节点数: cur.length - 1 },
          heap: { active: cur.length + 1, leaked: cur.length - 1 },
          state: {
            nodes: makeNodes([cur[0], val], { 1: "rose" }, { 0: "head/p", 1: "💥自环死循环" }),
            selfLoopAt: 1,
            leaks: cur.slice(1).map(function (v, k) { return { val: v, addr: "0x20" + ((k + 2) * 16).toString(16).toUpperCase() }; })
          }
        });
        return steps;
      }

      var pIdx = Math.min(pos - 1, cur.length - 1);
      for (var i = 0; i <= pIdx; i++) {
        var hl = {}; hl[i] = "amber";
        var lb = {}; lb[i] = i === 0 ? "head / p" : "p";
        steps.push({
          line: 11,
          title: "寻找前驱：p 移动到节点 " + cur[i] + " (i = " + i + ")",
          detail: "在单链表第 " + pos + " 位插入，p 必须停在第 " + (pos - 1) + " 位前驱节点上。",
          vars: { i: i, "p->data": cur[i] },
          heap: { active: cur.length + 1, leaked: 0 },
          state: { nodes: makeNodes(cur, hl, lb), floating: { val: val } }
        });
      }

      cur.splice(pIdx + 1, 0, val);
      vals = cur;
      var fHl = {}; fHl[pIdx] = "lav"; fHl[pIdx + 1] = "lime";
      var fLb = {}; fLb[pIdx] = "p"; fLb[pIdx + 1] = "newNode";
      steps.push({
        line: 14,
        title: "安全重连：① newNode->next = p->next; ② p->next = newNode;",
        detail: "先保护后半段链表不断裂，再把前驱牵向新节点，堆内存 0 泄漏！",
        vars: { 前驱: cur[pIdx], 新节点: val, 总节点: cur.length },
        heap: { active: cur.length, leaked: 0 },
        state: { nodes: makeNodes(cur, fHl, fLb) }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<label style="font-size:12px">pos:</label><input id="ll-p" class="lab-inp" style="width:48px" type="number" value="1" min="0" max="6" />' +
          '<label style="font-size:12px">val:</label><input id="ll-v" class="lab-inp" style="width:60px" type="number" value="33" />' +
          '<button type="button" class="run-custom-btn" id="ll-ins">插入节点</button>' +
          '<button type="button" class="case-pill" id="ll-head">头插 pos=0</button>' +
          '<button type="button" class="case-pill bug-btn" id="ll-bug">💥 写反指针后果</button>' +
          '<button type="button" class="case-pill" id="ll-rst">重置</button>';
        bar.querySelector("#ll-ins").addEventListener("click", function () {
          var p = Number(bar.querySelector("#ll-p").value) || 0;
          var v = Number(bar.querySelector("#ll-v").value) || 33;
          if (vals.length >= 6) vals = [15, 28, 42];
          pl.setSteps(buildLinkedInsert(p, v, false), true);
        });
        bar.querySelector("#ll-head").addEventListener("click", function () {
          vals = [15, 28, 42];
          pl.setSteps(buildLinkedInsert(0, 9, false), true);
        });
        bar.querySelector("#ll-bug").addEventListener("click", function () {
          vals = [15, 28, 42];
          pl.setSteps(buildLinkedInsert(1, 33, true), true);
        });
        bar.querySelector("#ll-rst").addEventListener("click", function () {
          vals = [15, 28, 42];
          pl.setSteps(buildLinkedInsert(1, 33, false), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderLinkedListSVG(pl.elCanvas, st);
      }
    });

    vals = [15, 28, 42];
    player.setSteps(buildLinkedInsert(1, 33, false), false);
    return player;
  };

  // ===========================================================================
  // 02-4: lists/list-remove
  // ===========================================================================
  DSL.LABS["lists/list-remove"] = function (mount, sublab) {
    function buildRemove(pos, forgetDelete) {
      var base = [15, 28, 42, 56];
      var nodes0 = base.map(function (v, i) {
        return { val: v, addr: "0x20" + ((i + 1) * 16).toString(16).toUpperCase(), tone: "", label: i === 0 ? "head" : "" };
      });
      var steps = [];

      if (pos === 0) {
        var n1 = DSL.clone(nodes0);
        n1[0].tone = "rose"; n1[0].label = "head / temp";
        steps.push({
          line: 4,
          title: "pos == 0 头删：temp = head; head = head->next;",
          detail: "先用 temp 抓住原头节点 15，再把 head 移向第二个节点 28。",
          vars: { temp: "15 (0x2010)", newHead: 28 },
          heap: { active: 4, leaked: 0 },
          state: { nodes: n1 }
        });
        steps.push({
          line: 6,
          title: "delete temp 归还 0x2010 堆内存",
          detail: "活跃堆节点从 4 块准确降为 3 块，0 泄漏。",
          vars: { head: 28, 已释放: "0x2010" },
          heap: { active: 3, leaked: 0 },
          state: { nodes: nodes0.slice(1).map(function (x, i) { x.label = i === 0 ? "head" : ""; return x; }) }
        });
        return steps;
      }

      var nMid = DSL.clone(nodes0);
      nMid[pos - 1].tone = "lav"; nMid[pos - 1].label = "p(前驱)";
      nMid[pos].tone = "rose"; nMid[pos].label = "temp(待删)";
      steps.push({
        line: 13,
        title: "定位前驱 p = " + base[pos - 1] + "，暂存 temp = p->next (" + base[pos] + ")",
        detail: "有了 temp 保存待删块地址，接下来跨过它才不会丢失释放句柄。",
        vars: { p: base[pos - 1], temp: base[pos] },
        heap: { active: 4, leaked: 0 },
        state: { nodes: nMid }
      });

      var after = nodes0.filter(function (_, i) { return i !== pos; });
      after[0].label = "head";
      if (forgetDelete) {
        steps.push({
          line: 14,
          isBug: true,
          title: "💥 漏写 delete temp：链表虽已跨过 " + base[pos] + "，但堆块永久泄漏！",
          detail: "p->next = p->next->next 让遍历输出看似正常，但被跳过的堆块 " + nodes0[pos].addr + " 成了无人指向的僵尸内存！",
          vars: { 表面链表长度: 3, 实际堆占用: 4 },
          heap: { active: 4, leaked: 1 },
          state: { nodes: after, leaks: [{ val: base[pos], addr: nodes0[pos].addr }] }
        });
      } else {
        steps.push({
          line: 15,
          title: "p->next = temp->next 并执行 delete temp",
          detail: "前驱直接牵向后继，同时释放 temp 所指堆块，活跃堆块降至 3。",
          vars: { 已删除: base[pos], 剩余节点: 3 },
          heap: { active: 3, leaked: 0 },
          state: { nodes: after }
        });
      }
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-m="mid">删中间节点 (pos = 2)</button>' +
          '<button type="button" class="case-pill" data-m="head">删头节点 (pos = 0)</button>' +
          '<button type="button" class="case-pill bug-btn" data-m="leak">💥 漏写 delete temp 内存泄漏</button>';
        bar.querySelectorAll("[data-m]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-m]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            var m = btn.getAttribute("data-m");
            if (m === "head") pl.setSteps(buildRemove(0, false), true);
            else if (m === "leak") pl.setSteps(buildRemove(2, true), true);
            else pl.setSteps(buildRemove(2, false), false);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        renderLinkedListSVG(pl.elCanvas, st);
      }
    });

    player.setSteps(buildRemove(2, false), false);
    return player;
  };

  // ===========================================================================
  // 03-1: stack-queue/stack
  // ===========================================================================
  DSL.LABS["stack-queue/stack"] = function (mount, sublab) {
    var stList = [30, 20, 10]; // index 0 is top!

    function makeStackSteps(action, val) {
      var cur = stList.slice();
      if (action === "push") {
        var s1 = {
          line: 2,
          title: "new Node(" + val + ") 准备头插压栈",
          detail: "链栈以单链表表头作为 top，无需遍历找尾。",
          vars: { top: cur.length ? cur[0] : "nullptr", 新元素: val },
          heap: { active: cur.length + 1, leaked: 0 },
          state: { nodes: cur.map(function (v, i) { return { val: v, tone: i === 0 ? "lav" : "", label: i === 0 ? "原 top" : "" }; }), floating: { val: val } }
        };
        cur.unshift(val);
        stList = cur;
        var s2 = {
          line: 4,
          title: "node->next = top; top = node; 入栈完成",
          detail: "新栈顶更新为 " + val + "，时间复杂度严格 O(1)。",
          vars: { top: val, 栈深: cur.length },
          heap: { active: cur.length, leaked: 0 },
          state: { nodes: cur.map(function (v, i) { return { val: v, tone: i === 0 ? "lime" : "", label: i === 0 ? "top" : "" }; }) }
        };
        return [s1, s2];
      }

      if (!cur.length) {
        return [{
          line: 7, isBug: true,
          title: "空栈保护：top == nullptr，拒绝出栈",
          detail: "pop 返回 false，防止空指针解引用。",
          vars: { top: "nullptr", 返回: "false" },
          heap: { active: 0, leaked: 0 },
          state: { nodes: [] }
        }];
      }
      var popped = cur[0];
      var p1 = {
        line: 9,
        title: "暂存 temp = top (" + popped + ")，读取栈顶值",
        detail: "out = " + popped + "，准备将 top 退向 top->next。",
        vars: { out: popped, nextTop: cur[1] !== undefined ? cur[1] : "nullptr" },
        heap: { active: cur.length, leaked: 0 },
        state: { nodes: cur.map(function (v, i) { return { val: v, tone: i === 0 ? "rose" : "", label: i === 0 ? "temp/top" : "" }; }) }
      };
      cur.shift();
      stList = cur;
      var p2 = {
        line: 11,
        title: "top 下移并 delete temp 释放堆块",
        detail: "成功弹出 " + popped + "（后进先出 LIFO），剩余 " + cur.length + " 个节点。",
        vars: { 弹出值: popped, top: cur.length ? cur[0] : "nullptr" },
        heap: { active: cur.length, leaked: 0 },
        state: { nodes: cur.map(function (v, i) { return { val: v, tone: i === 0 ? "lime" : "", label: i === 0 ? "top" : "" }; }) }
      };
      return [p1, p2];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<input id="st-v" class="lab-inp" style="width:64px" type="number" value="40" />' +
          '<button type="button" class="run-custom-btn" id="st-push">入栈 push</button>' +
          '<button type="button" class="case-pill" id="st-pop">出栈 pop</button>' +
          '<button type="button" class="case-pill" id="st-rst">重置</button>';
        bar.querySelector("#st-push").addEventListener("click", function () {
          var v = Number(bar.querySelector("#st-v").value) || 40;
          if (stList.length >= 6) stList = [30, 20, 10];
          pl.setSteps(makeStackSteps("push", v), true);
        });
        bar.querySelector("#st-pop").addEventListener("click", function () {
          pl.setSteps(makeStackSteps("pop"), true);
        });
        bar.querySelector("#st-rst").addEventListener("click", function () {
          stList = [30, 20, 10];
          pl.setSteps(makeStackSteps("push", 40), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderLinkedListSVG(pl.elCanvas, st);
      }
    });

    stList = [30, 20, 10];
    player.setSteps(makeStackSteps("push", 40), false);
    return player;
  };

  // ===========================================================================
  // 03-2: stack-queue/queue
  // ===========================================================================
  DSL.LABS["stack-queue/queue"] = function (mount, sublab) {
    function singleDequeueSteps(forgetNullRear) {
      var steps = [{
        line: 9,
        title: "队列仅剩最后 1 个节点 [99]：front 与 rear 指向同一块 0x3010",
        detail: "执行 temp = front; front = front->next 后，front 变为 nullptr。",
        vars: { front: "0x3010", rear: "0x3010", size: 1 },
        heap: { active: 1, leaked: 0 },
        state: { nodes: [{ val: 99, addr: "0x3010", tone: "amber", label: "front / rear" }] }
      }];

      if (forgetNullRear) {
        steps.push({
          line: 13,
          isBug: true,
          title: "💥 漏写 rear = nullptr：delete temp 后 rear 沦为悬垂野指针！",
          detail: "0x3010 已被 delete 释放，但 rear 仍存着 0x3010！下次调用 enqueue 判断 rear != nullptr 执行 rear->next = node 时将直接踩踏已释放内存崩溃！",
          vars: { front: "nullptr", rear: "0x3010 (已释放野指针!)" },
          heap: { active: 0, leaked: 0, dangling: "rear → 0x3010" },
          state: { nodes: [], leaks: [{ val: "已释放", addr: "rear→0x3010" }] }
        });
      } else {
        steps.push({
          line: 12,
          title: "关键守护：if (front == nullptr) rear = nullptr; 再 delete temp",
          detail: "front 与 rear 双双干净归零，下次 enqueue 能准确命中空队分支重建首尾指针！",
          vars: { front: "nullptr", rear: "nullptr", out: 99 },
          heap: { active: 0, leaked: 0 },
          state: { nodes: [] }
        });
      }
      return steps;
    }

    function normalEnqueueSteps() {
      return [
        {
          line: 4,
          title: "非空链队列尾插 enqueue(77)：rear->next = node",
          detail: "队头 front 指向 11 不动，直接在队尾 rear (22) 之后挂接新节点 77。",
          vars: { front: 11, rear: 22, 新入队: 77 },
          heap: { active: 3, leaked: 0 },
          state: { nodes: [{ val: 11, label: "front" }, { val: 22, tone: "lav", label: "原 rear" }, { val: 77, tone: "lime", label: "node" }] }
        },
        {
          line: 5,
          title: "rear = node 推进尾指针",
          detail: "入队与出队各执一端，均无需遍历全表，时间复杂度 O(1)。",
          vars: { front: 11, rear: 77 },
          heap: { active: 3, leaked: 0 },
          state: { nodes: [{ val: 11, label: "front" }, { val: 22 }, { val: 77, tone: "lime", label: "rear" }] }
        }
      ];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<button type="button" class="case-pill active" data-q="single">单节点出队置空 rear (高频考点)</button>' +
          '<button type="button" class="case-pill" data-q="enq">常规尾插 enqueue</button>' +
          '<button type="button" class="case-pill bug-btn" data-q="bug">💥 漏置空 rear 悬垂野指针</button>';
        bar.querySelectorAll("[data-q]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-q]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            var q = btn.getAttribute("data-q");
            if (q === "enq") pl.setSteps(normalEnqueueSteps(), true);
            else if (q === "bug") pl.setSteps(singleDequeueSteps(true), true);
            else pl.setSteps(singleDequeueSteps(false), false);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        renderLinkedListSVG(pl.elCanvas, st);
      }
    });

    player.setSteps(singleDequeueSteps(false), false);
    return player;
  };

  // ===========================================================================
  // 03-3: stack-queue/circular
  // ===========================================================================
  DSL.LABS["stack-queue/circular"] = function (mount, sublab) {
    var CAP = 5;
    var cq = { data: [null, null, 21, 34, 55], front: 2, rear: 0, size: 3 };

    function renderCircular(canvas, q, hlIdx, isErr) {
      var wrap = document.createElement("div");
      wrap.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:26px;width:100%;";

      // Left: Ring Dial SVG
      var svg = SVG.el("svg", { viewBox: "0 0 220 210", style: "width:215px;height:auto;" });
      var cx = 110, cy = 105, R = 70;
      svg.appendChild(SVG.el("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: "var(--border-strong)", "stroke-width": 2, "stroke-dasharray": "5 4" }));
      svg.appendChild(SVG.el("text", { x: cx, y: cy - 3, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": "10.5", class: "mono" }, "CAP = 5"));
      svg.appendChild(SVG.el("text", { x: cx, y: cy + 14, "text-anchor": "middle", fill: "var(--lavender)", "font-size": "12", "font-weight": "800", class: "mono" }, "size = " + q.size));

      for (var i = 0; i < CAP; i++) {
        var ang = (i / CAP) * Math.PI * 2 - Math.PI / 2;
        var x = cx + Math.cos(ang) * R;
        var y = cy + Math.sin(ang) * R;
        var v = q.data[i];
        var fill = "var(--bg-card)", stroke = "var(--border-strong)";
        if (isErr && hlIdx === i) { fill = "var(--rose-soft)"; stroke = "var(--rose)"; }
        else if (hlIdx === i) { fill = "var(--lime-soft)"; stroke = "#84CC16"; }
        else if (v !== null) { fill = "var(--lavender-soft)"; stroke = "var(--lavender)"; }

        var rg = SVG.el("g", v !== null ? { "data-flip-id": "cq-ring-" + i + "-" + v, "data-ghost-label": String(v) } : {});
        rg.appendChild(SVG.el("circle", { cx: x, cy: y, r: 21, fill: fill, stroke: stroke, "stroke-width": 2.2 }));
        rg.appendChild(SVG.el("text", { x: x, y: y + 5, "text-anchor": "middle", fill: "var(--text-main)", "font-size": "13", "font-weight": "800", class: "mono" }, v === null ? "·" : v));
        svg.appendChild(rg);

        var lx = cx + Math.cos(ang) * (R + 28);
        var ly = cy + Math.sin(ang) * (R + 28) + 4;
        var tag = "[" + i + "]";
        if (q.front === i && q.rear === i) tag = "F=R[" + i + "]";
        else if (q.front === i) tag = "F[" + i + "]";
        else if (q.rear === i) tag = "R[" + i + "]";
        svg.appendChild(SVG.el("text", { x: lx, y: ly, "text-anchor": "middle", fill: (q.front === i || q.rear === i) ? "var(--lavender)" : "var(--text-muted)", "font-size": "10", "font-weight": "800", class: "mono" }, tag));
      }
      wrap.appendChild(svg);

      // Right: Underlying 1D Array
      var arrHolder = document.createElement("div");
      var ptrs = {}, tones = {};
      for (var k = 0; k < CAP; k++) {
        ptrs[k] = [];
        if (q.front === k) ptrs[k].push({ text: "front", tone: "" });
        if (q.rear === k) ptrs[k].push({ text: "rear", tone: "lime" });
        if (isErr && hlIdx === k) tones[k] = "focus-rose";
        else if (hlIdx === k) tones[k] = "focus-lime";
        else if (q.data[k] !== null) tones[k] = "focus-lav";
      }
      renderArrayCells(arrHolder, { arr: q.data, size: CAP, ptrs: ptrs, tones: tones, showAddr: false });
      wrap.appendChild(arrHolder);

      canvas.innerHTML = "";
      canvas.appendChild(wrap);
    }

    function enqStep(val) {
      if (cq.size === CAP) {
        return [{
          line: 2, skelLine: 2, isBug: true,
          title: "队列已满：size == CAPACITY (5)，拒绝入队",
          detail: "虽然 front == rear == " + cq.front + "，但 size == 5 明确区分了这是“满队”而非“空队”！",
          vars: { front: cq.front, rear: cq.rear, size: cq.size, 返回: "false" },
          state: { q: DSL.clone(cq), hl: cq.rear, err: true }
        }];
      }
      var writeAt = cq.rear;
      cq.data[writeAt] = val;
      cq.rear = (cq.rear + 1) % CAP;
      cq.size += 1;
      return [{
        line: 4, skelLine: 2,
        title: "取模绕回入队：data[" + writeAt + "] = " + val + "，rear = (" + writeAt + " + 1) % 5 = " + cq.rear,
        detail: "成功复用前端出队腾出的槽位，彻底消除顺序队列的“假溢出”！",
        vars: { front: cq.front, rear: cq.rear, size: cq.size },
        state: { q: DSL.clone(cq), hl: writeAt, err: false }
      }];
    }

    function deqStep() {
      if (cq.size === 0) {
        return [{
          line: 9, skelLine: 6, isBug: true,
          title: "队列为空：size == 0，拒绝出队",
          detail: "返回 false 保护。",
          vars: { front: cq.front, rear: cq.rear, size: 0 },
          state: { q: DSL.clone(cq), hl: cq.front, err: true }
        }];
      }
      var readAt = cq.front;
      var out = cq.data[readAt];
      cq.data[readAt] = null;
      cq.front = (cq.front + 1) % CAP;
      cq.size -= 1;
      return [{
        line: 11, skelLine: 6,
        title: "队头出队：取出 data[" + readAt + "] = " + out + "，front = (" + readAt + " + 1) % 5 = " + cq.front,
        detail: "零元素搬移，O(1) 完成出队。",
        vars: { out: out, front: cq.front, rear: cq.rear, size: cq.size },
        state: { q: DSL.clone(cq), hl: readAt, err: false }
      }];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<input id="cq-v" class="lab-inp" style="width:60px" type="number" value="89" />' +
          '<button type="button" class="run-custom-btn" id="cq-enq">入队 enqueue</button>' +
          '<button type="button" class="case-pill" id="cq-deq">出队 dequeue</button>' +
          '<button type="button" class="case-pill" id="cq-rst">重置绕回态</button>';
        bar.querySelector("#cq-enq").addEventListener("click", function () {
          var v = Number(bar.querySelector("#cq-v").value) || 89;
          pl.setSteps(enqStep(v), false);
        });
        bar.querySelector("#cq-deq").addEventListener("click", function () {
          pl.setSteps(deqStep(), false);
        });
        bar.querySelector("#cq-rst").addEventListener("click", function () {
          cq = { data: [null, null, 21, 34, 55], front: 2, rear: 0, size: 3 };
          pl.setSteps(enqStep(89), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderCircular(pl.elCanvas, st.q, st.hl, st.err);
      }
    });

    cq = { data: [null, null, 21, 34, 55], front: 2, rear: 0, size: 3 };
    player.setSteps(enqStep(89), false);
    return player;
  };
})(window);
