(function (global) {
  "use strict";

  var DSL = global.DSL;
  var SVG = DSL.SVG;
  var esc = DSL.esc;

  // ===========================================================================
  // Helper: KMP next table computation (next[0] = -1 convention)
  // ===========================================================================
  function computeNext(pat) {
    var m = pat.length;
    var next = new Array(m).fill(-1);
    var j = 0, k = -1;
    while (j < m - 1) {
      if (k === -1 || pat[j] === pat[k]) {
        j++; k++;
        next[j] = k;
      } else {
        k = next[k];
      }
    }
    return next;
  }

  function countBFComparisons(S, P) {
    if (!P.length) return 0;
    var i = 0, j = 0, cnt = 0;
    while (i < S.length && j < P.length) {
      cnt++;
      if (S[i] === P[j]) { i++; j++; }
      else { i = i - j + 1; j = 0; }
    }
    return cnt;
  }

  // Dual-rail Sliding Pattern Ruler Renderer (for BF & KMP)
  function renderStringAlignment(canvas, st) {
    var S = st.S || "";
    var P = st.P || "";
    var alignOffset = st.offset || 0; // P[0] aligns under S[offset]
    var cellW = 42;

    var wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;display:flex;flex-direction:column;align-items:flex-start;gap:12px;overflow-x:auto;padding:4px 8px;";

    if (st.bannerHtml) {
      var bn = document.createElement("div");
      bn.style.cssText = "align-self:center;font-size:12.5px;font-weight:700;padding:5px 12px;border-radius:8px;background:var(--bg-subtle);";
      bn.innerHTML = st.bannerHtml;
      wrap.appendChild(bn);
    }

    var trackWrap = document.createElement("div");
    trackWrap.style.cssText = "margin:0 auto;display:flex;flex-direction:column;gap:10px;";

    // Main string row
    var sRow = document.createElement("div");
    sRow.style.cssText = "display:flex;align-items:center;gap:4px;";
    var sLbl = document.createElement("span");
    sLbl.className = "mono";
    sLbl.style.cssText = "width:54px;font-size:12px;font-weight:800;color:var(--text-muted);";
    sLbl.textContent = "主串 S";
    sRow.appendChild(sLbl);

    for (var idx = 0; idx < S.length; idx++) {
      var box = document.createElement("div");
      var cls = "slot-box";
      if (st.i === idx) cls += st.mismatch ? " focus-rose" : " focus-lime";
      else if (st.matchedRange && idx >= st.matchedRange[0] && idx < st.matchedRange[1]) cls += " focus-lav";
      box.className = cls;
      box.style.cssText = "width:38px;height:40px;font-size:15px;position:relative;";
      box.innerHTML = "<span>" + esc(S[idx]) + '</span><span style="position:absolute;top:-17px;font-size:10px;color:var(--lavender);font-weight:800">' + (st.i === idx ? "i=" + idx : idx) + "</span>";
      sRow.appendChild(box);
    }
    trackWrap.appendChild(sRow);

    // Sliding Pattern row (single FLIP rail container so KMP glides smoothly!)
    var pRow = document.createElement("div");
    pRow.style.cssText = "display:flex;align-items:center;gap:4px;";
    var pLbl = document.createElement("span");
    pLbl.className = "mono";
    pLbl.style.cssText = "width:54px;font-size:12px;font-weight:800;color:var(--lavender);flex-shrink:0;";
    pLbl.textContent = "模式 P";
    pRow.appendChild(pLbl);

    var rail = document.createElement("div");
    rail.setAttribute("data-flip-id", "kmp-pattern-rail");
    rail.style.cssText = "display:flex;align-items:center;gap:4px;margin-left:" + (alignOffset * 42) + "px;";

    for (var j = 0; j < P.length; j++) {
      var pBox = document.createElement("div");
      var pCls = "slot-box";
      if (st.j === j) pCls += st.mismatch ? " focus-rose" : " focus-lime";
      else if (st.reuseLen && j < st.reuseLen) pCls += " focus-amber";
      else if (st.j !== undefined && j < st.j) pCls += " focus-lav";
      pBox.className = pCls;
      pBox.style.cssText = "width:38px;height:40px;font-size:15px;position:relative;";
      var subTxt = st.next ? ("n=" + st.next[j]) : ("[" + j + "]");
      pBox.innerHTML = "<span>" + esc(P[j]) + '</span><span style="position:absolute;bottom:-17px;font-size:9.5px;color:var(--text-muted)">' + (st.j === j ? "j=" + j : subTxt) + "</span>";
      rail.appendChild(pBox);
    }
    pRow.appendChild(rail);
    trackWrap.appendChild(pRow);
    wrap.appendChild(trackWrap);

    canvas.innerHTML = "";
    canvas.appendChild(wrap);
  }

  // ===========================================================================
  // 04-1: strings/assign
  // ===========================================================================
  DSL.LABS["strings/assign"] = function (mount, sublab) {
    function buildAssign(str, missingNull) {
      var chars = str.split("");
      var n = chars.length;
      if (missingNull) {
        var leakArr = chars.concat(["#", "@", "?", "\\0"]);
        var tonesB = {};
        for (var k = 0; k < leakArr.length; k++) tonesB[k] = k < n ? "focus-lav" : "focus-rose";
        return [{
          line: 5, skelLine: 2, isBug: true,
          title: "💥 漏写 buf[n] = '\\0'：输出流越界狂奔直到偶遇内存中的 0x00！",
          detail: "只申请了 n=" + n + " 字节且未写 '\\0'，cout << data 会越界把相邻堆块里的垃圾字节 #@? 一并打印出来！",
          vars: { length: n, 实际打印: str + "#@?", 状态: "缓冲区越界读" },
          heap: { active: 1, leaked: 0 },
          state: { arr: leakArr, tones: tonesB, msg: "⚠ 缺少 '\\0' 哨兵，字符串边界彻底失守！" }
        }];
      }

      var arr1 = new Array(n + 1).fill("·");
      var steps = [{
        line: 5, skelLine: 2,
        title: "统计长度 n = " + n + "，在堆上申请 new char[" + (n + 1) + "]",
        detail: "必须预留 n + 1 字节，最后一格专门留给终止符 '\\0'。",
        vars: { n: n, 分配字节: n + 1 },
        heap: { active: 1, leaked: 0 },
        state: { arr: arr1, tones: {}, msg: "已分配 " + (n + 1) + " 字节连续字符缓冲区" }
      }];

      var arr2 = chars.concat(["·"]);
      var t2 = {};
      for (var i = 0; i < n; i++) t2[i] = "focus-lav";
      steps.push({
        line: 6, skelLine: 3,
        title: "逐字节拷贝有效字符 0 .. " + (n - 1),
        detail: "前 " + n + " 格写入 \"" + str + "\"。",
        vars: { 已拷贝: n, 待封口下标: n },
        heap: { active: 1, leaked: 0 },
        state: { arr: arr2, tones: t2, msg: "有效字符写入完毕，准备写入结尾 '\\0'" }
      });

      var arr3 = chars.concat(["\\0"]);
      var t3 = Object.assign({}, t2);
      t3[n] = "focus-lime";
      steps.push({
        line: 7, skelLine: 3,
        title: "封口终止符：buf[" + n + "] = '\\0'，并 delete[] 旧 data",
        detail: "有了 '\\0' (ASCII 0) 守门，任何 C/C++ 字符串函数都能在下标 " + n + " 精准停下。",
        vars: { length: n, "buf[n]": "'\\0'", 堆状态: "旧块已释放" },
        heap: { active: 1, leaked: 0 },
        state: { arr: arr3, tones: t3, msg: "✓ 顺序串构造完成：有效长 " + n + "，物理占 " + (n + 1) + " 字节" }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<input id="as-s" class="lab-inp" style="width:110px" type="text" value="CPP11" maxlength="8" />' +
          '<button type="button" class="run-custom-btn" id="as-run">构造顺序串</button>' +
          '<button type="button" class="case-pill bug-btn" id="as-bug">💥 漏写 \\0 越界乱码</button>';
        bar.querySelector("#as-run").addEventListener("click", function () {
          var s = bar.querySelector("#as-s").value || "CPP11";
          pl.setSteps(buildAssign(s, false), true);
        });
        bar.querySelector("#as-bug").addEventListener("click", function () {
          var s = bar.querySelector("#as-s").value || "CPP11";
          pl.setSteps(buildAssign(s, true), false);
        });
      },
      renderCanvas: function (st, step, pl) {
        var wrap = document.createElement("div");
        wrap.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:12px;";
        var strip = document.createElement("div");
        strip.className = "arr-strip";
        st.arr.forEach(function (ch, idx) {
          var slot = document.createElement("div");
          slot.className = "arr-slot";
          var flipAttr = (ch && ch !== "·") ? (' data-flip-id="str-ch-' + idx + '" data-ghost-label="' + esc(ch) + '"') : "";
          slot.innerHTML =
            '<div class="slot-box ' + (st.tones[idx] || "") + '" style="width:50px;height:48px;font-size:15px;"' + flipAttr + ">" + esc(ch) + "</div>" +
            '<div class="slot-idx">[' + idx + "]</div>";
          strip.appendChild(slot);
        });
        wrap.appendChild(strip);
        var m = document.createElement("div");
        m.style.cssText = "font-size:12.5px;font-weight:700;color:var(--text-sec);";
        m.textContent = st.msg;
        wrap.appendChild(m);
        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    player.setSteps(buildAssign("CPP11", false), false);
    return player;
  };

  // ===========================================================================
  // 04-2: strings/bf
  // ===========================================================================
  DSL.LABS["strings/bf"] = function (mount, sublab) {
    function buildBFSteps(S, P) {
      S = (S || "ABABABC").toUpperCase().slice(0, 12);
      P = (P || "ABABC").toUpperCase().slice(0, 8);
      var steps = [];
      var i = 0, j = 0, comps = 0, rewinds = 0;

      while (i < S.length && j < P.length) {
        comps++;
        var offset = i - j;
        if (S[i] === P[j]) {
          steps.push({
            line: 6, skelLine: 2,
            title: "字符相等：S[" + i + "] == P[" + j + "] ('" + S[i] + "')，双指针右移",
            detail: "本轮起点 offset = " + offset + "，已连续匹配 " + (j + 1) + " 位。",
            vars: { i: i, j: j, 比较次数: comps, 回退次数: rewinds },
            state: { S: S, P: P, offset: offset, i: i, j: j, mismatch: false, matchedRange: [offset, i + 1] }
          });
          i++; j++;
        } else {
          var nextI = i - j + 1;
          rewinds++;
          steps.push({
            line: 8, skelLine: 2,
            title: "失配！S[" + i + "] ('" + S[i] + "') != P[" + j + "] ('" + P[j] + "') → 主串回退 i = " + nextI,
            detail: "BF 丢弃本轮已匹配的 " + j + " 个字符，主串 i 从 " + i + " 倒退回 " + nextI + "，模式串 j 归 0！",
            vars: { 失配处: "i=" + i + ", j=" + j, 回退至: "i=" + nextI, 累计回退: rewinds },
            state: { S: S, P: P, offset: offset, i: i, j: j, mismatch: true, matchedRange: [offset, i] }
          });
          i = nextI;
          j = 0;
        }
      }

      var hit = (j === P.length) ? (i - j) : -1;
      steps.push({
        line: 12, skelLine: 2,
        title: hit >= 0 ? "匹配成功！起始下标 = " + hit : "匹配失败，返回 -1",
        detail: "BF 共执行了 " + comps + " 次字符比较，发生了 " + rewinds + " 次主串回退。",
        vars: { 返回值: hit, 总比较: comps, 总回退: rewinds },
        state: { S: S, P: P, offset: hit >= 0 ? hit : Math.max(0, S.length - P.length), matchedRange: hit >= 0 ? [hit, hit + P.length] : null, bannerHtml: "BF 结果：<strong class='mono'>" + hit + "</strong>（总比较 " + comps + " 次，回退 " + rewinds + " 次）" }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<label style="font-size:12px">S:</label><input id="bf-s" class="lab-inp" style="width:96px" value="ABABABC" maxlength="11" />' +
          '<label style="font-size:12px">P:</label><input id="bf-p" class="lab-inp" style="width:76px" value="ABABC" maxlength="7" />' +
          '<button type="button" class="run-custom-btn" id="bf-go">运行 BF</button>' +
          '<button type="button" class="case-pill" id="bf-worst">最坏退化 AAAAAAB</button>';
        bar.querySelector("#bf-go").addEventListener("click", function () {
          pl.setSteps(buildBFSteps(bar.querySelector("#bf-s").value, bar.querySelector("#bf-p").value), true);
        });
        bar.querySelector("#bf-worst").addEventListener("click", function () {
          bar.querySelector("#bf-s").value = "AAAAAAB";
          bar.querySelector("#bf-p").value = "AAAB";
          pl.setSteps(buildBFSteps("AAAAAAB", "AAAB"), true);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderStringAlignment(pl.elCanvas, st);
      }
    });

    player.setSteps(buildBFSteps("ABABABC", "ABABC"), false);
    return player;
  };

  // ===========================================================================
  // 04-3: strings/next-table
  // ===========================================================================
  DSL.LABS["strings/next-table"] = function (mount, sublab) {
    function buildNextSteps(P) {
      P = (P || "ABABC").toUpperCase().slice(0, 9);
      var m = P.length;
      var next = new Array(m).fill("?");
      next[0] = -1;
      var j = 0, k = -1;

      var steps = [{
        line: 3, skelLine: 2,
        title: "初始化哨兵 next[0] = -1",
        detail: "j = 0, k = -1。当模式串连第 0 位都失配时，-1 提示主串与模式串携手整体右移 1 格。",
        vars: { j: 0, k: -1, "next[0]": -1 },
        state: { P: P, next: next.slice(), j: 0, k: -1 }
      }];

      while (j < m - 1) {
        if (k === -1 || P[j] === P[k]) {
          var matchedChar = k === -1 ? "k==-1 起点起步" : ("P[" + j + "]==P[" + k + "]=='" + P[j] + "'");
          j++; k++;
          next[j] = k;
          steps.push({
            line: 7, skelLine: 2,
            title: matchedChar + " → 写入 next[" + j + "] = " + k,
            detail: k > 0
              ? "子串 P[0.." + (j - 1) + "] (\"" + P.slice(0, j) + "\") 的最长相等真前缀与真后缀均为 \"" + P.slice(0, k) + "\"，长度为 " + k + "！"
              : "无相等真前后缀，next[" + j + "] = 0（失配时退回模式串首字符）。",
            vars: { j: j, k: k, "next[j]": k },
            state: { P: P, next: next.slice(), j: j, prefLen: k }
          });
        } else {
          var oldK = k;
          k = next[k];
          steps.push({
            line: 9, skelLine: 2,
            title: "P[" + j + "] ('" + P[j] + "') != P[" + oldK + "] ('" + P[oldK] + "') → k 回退到 next[" + oldK + "] = " + k,
            detail: "求 next 本身就是模式串自己与自己做 KMP 递推回退！",
            vars: { j: j, 原k: oldK, 新k: k },
            state: { P: P, next: next.slice(), j: j, prefLen: Math.max(0, k) }
          });
        }
      }
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<label style="font-size:12px">模式串 P:</label>' +
          '<input id="nx-p" class="lab-inp" style="width:100px" value="ABABC" maxlength="9" />' +
          '<button type="button" class="run-custom-btn" id="nx-go">推导 next 表</button>' +
          '<button type="button" class="case-pill" data-p="ABACABAB">ABACABAB</button>' +
          '<button type="button" class="case-pill" data-p="AAAA">AAAA</button>';
        bar.querySelector("#nx-go").addEventListener("click", function () {
          pl.setSteps(buildNextSteps(bar.querySelector("#nx-p").value), true);
        });
        bar.querySelectorAll("[data-p]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var p = btn.getAttribute("data-p");
            bar.querySelector("#nx-p").value = p;
            pl.setSteps(buildNextSteps(p), true);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        var wrap = document.createElement("div");
        wrap.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:12px;";
        var strip = document.createElement("div");
        strip.className = "arr-strip";
        for (var i = 0; i < st.P.length; i++) {
          var tone = "";
          if (i === st.j) tone = "focus-lime";
          else if (st.prefLen > 0 && (i < st.prefLen || (i >= st.j - st.prefLen && i < st.j))) tone = "focus-lav";
          var slot = document.createElement("div");
          slot.className = "arr-slot";
          slot.innerHTML =
            '<div class="ptr-pill-stack">' + (i === st.j ? '<span class="ptr-tag lime">j=' + i + "</span>" : "") + "</div>" +
            '<div class="slot-box ' + tone + '" style="width:48px;height:46px">' + esc(st.P[i]) + "</div>" +
            '<div class="slot-idx">next[' + i + '] = <strong>' + st.next[i] + "</strong></div>";
          strip.appendChild(slot);
        }
        wrap.appendChild(strip);
        if (st.prefLen > 0) {
          var tip = document.createElement("div");
          tip.style.cssText = "font-size:12.5px;color:var(--lavender);font-weight:700;";
          tip.textContent = "对称高亮：前缀 \"" + st.P.slice(0, st.prefLen) + "\" == 后缀 \"" + st.P.slice(st.j - st.prefLen, st.j) + "\" (长 " + st.prefLen + ")";
          wrap.appendChild(tip);
        }
        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    player.setSteps(buildNextSteps("ABABC"), false);
    return player;
  };

  // ===========================================================================
  // 04-4: strings/kmp
  // ===========================================================================
  DSL.LABS["strings/kmp"] = function (mount, sublab) {
    function buildKMPSteps(S, P) {
      S = (S || "ABABABC").toUpperCase().slice(0, 12);
      P = (P || "ABABC").toUpperCase().slice(0, 8);
      var next = computeNext(P);
      var bfComps = countBFComparisons(S, P);
      var steps = [];
      var i = 0, j = 0, kmpComps = 0;

      steps.push({
        line: 3, skelLine: 2,
        title: "预计算模式串 \"" + P + "\" 的 next 表 = [" + next.join(", ") + "]",
        detail: "准备好失配跳转表后，主串指针 i 将单向推进，永不后退！",
        vars: { next: "[" + next.join(",") + "]", i: 0, j: 0 },
        state: { S: S, P: P, next: next, offset: 0, i: 0, j: 0 }
      });

      while (i < S.length && j < P.length) {
        if (j === -1) {
          i++; j++;
          steps.push({
            line: 8, skelLine: 2,
            title: "j == -1 哨兵触发：连首字符都不匹配，i 与 j 同步 +1 跨过当前格",
            detail: "模式串滑到主串新起点 i = " + i + "，j 回到 0。",
            vars: { i: i, j: j, KMP比较: kmpComps },
            state: { S: S, P: P, next: next, offset: i, i: i, j: j }
          });
          continue;
        }
        kmpComps++;
        var offset = i - j;
        if (S[i] === P[j]) {
          steps.push({
            line: 8, skelLine: 2,
            title: "命中 S[" + i + "] == P[" + j + "] ('" + S[i] + "')，++i, ++j",
            detail: "主串 i 前进到 " + (i + 1) + "。",
            vars: { i: i, j: j, KMP比较: kmpComps, "对比BF总比较": bfComps },
            state: { S: S, P: P, next: next, offset: offset, i: i, j: j, matchedRange: [offset, i + 1] }
          });
          i++; j++;
        } else {
          var nextJ = next[j];
          steps.push({
            line: 10, skelLine: 2,
            title: "失配 S[" + i + "]('" + S[i] + "') != P[" + j + "]('" + P[j] + "') → i 锁定不动，模式串右滑 j = next[" + j + "] = " + nextJ,
            detail: nextJ > 0
              ? "琥珀色前缀 \"" + P.slice(0, nextJ) + "\" 直接滑过来复用已匹配后缀，免去 " + nextJ + " 次重复比较！"
              : "模式串滑到当前 i 位置重新比对首字符，主串 i 绝不倒退！",
            vars: { "i(零回退!)": i, 原j: j, 新j: nextJ },
            state: { S: S, P: P, next: next, offset: i - Math.max(0, nextJ), i: i, j: Math.max(0, nextJ), mismatch: true, reuseLen: Math.max(0, nextJ) }
          });
          j = nextJ;
        }
      }

      var hit = (j === P.length) ? (i - j) : -1;
      steps.push({
        line: 13, skelLine: 2,
        title: hit >= 0 ? "KMP 匹配成功！下标 = " + hit : "未命中，返回 -1",
        detail: "同台竞速结果：KMP 仅比较 " + kmpComps + " 次（主串回退 0 次），而 BF 需要比较 " + bfComps + " 次！",
        vars: { 返回下标: hit, KMP比较: kmpComps, BF比较: bfComps, 主串回退: "0 次" },
        state: {
          S: S, P: P, next: next,
          offset: hit >= 0 ? hit : Math.max(0, S.length - P.length),
          matchedRange: hit >= 0 ? [hit, hit + P.length] : null,
          bannerHtml: "⚔️ 同台对比：<strong>KMP 比较 " + kmpComps + " 次 (0 回退)</strong> vs <strong>BF 比较 " + bfComps + " 次</strong>"
        }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<label style="font-size:12px">S:</label><input id="kmp-s" class="lab-inp" style="width:96px" value="ABABABC" maxlength="11" />' +
          '<label style="font-size:12px">P:</label><input id="kmp-p" class="lab-inp" style="width:76px" value="ABABC" maxlength="7" />' +
          '<button type="button" class="run-custom-btn" id="kmp-go">运行 KMP</button>' +
          '<button type="button" class="case-pill" id="kmp-crush">⚔️ 碾压用例 AAAAAAAAB</button>';
        bar.querySelector("#kmp-go").addEventListener("click", function () {
          pl.setSteps(buildKMPSteps(bar.querySelector("#kmp-s").value, bar.querySelector("#kmp-p").value), true);
        });
        bar.querySelector("#kmp-crush").addEventListener("click", function () {
          bar.querySelector("#kmp-s").value = "AAAAAAAAB";
          bar.querySelector("#kmp-p").value = "AAAAB";
          pl.setSteps(buildKMPSteps("AAAAAAAAB", "AAAAB"), true);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderStringAlignment(pl.elCanvas, st);
      }
    });

    player.setSteps(buildKMPSteps("ABABABC", "ABABC"), false);
    return player;
  };

  // ===========================================================================
  // 05-1: matrix/access
  // ===========================================================================
  DSL.LABS["matrix/access"] = function (mount, sublab) {
    var ROWS = 3, COLS = 4;
    var data = [11, 12, 13, 14, 21, 22, 23, 24, 31, 32, 33, 34];

    function stepForCell(r, c) {
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) {
        return [{
          line: 3, skelLine: 2, isBug: true,
          title: "💥 越界拦截：(" + r + ", " + c + ") 超出 3×4 矩阵范围，抛出 std::out_of_range",
          detail: "如果只检查 1D 下标 r*cols+c < 12，像 (1, 5) 算出来是 9 虽没超 12，却串行到了下一行！必须分别检查 r 和 c！",
          vars: { r: r, c: c, rows: ROWS, cols: COLS, 异常: "out_of_range" },
          state: { r: -1, c: -1, idx: -1 }
        }];
      }
      var idx = r * COLS + c;
      return [{
        line: 4, skelLine: 2,
        title: "行优先寻址：(" + r + ", " + c + ") → " + r + " × " + COLS + " + " + c + " = data[" + idx + "] (" + data[idx] + ")",
        detail: "跨过前面 " + r + " 整行（每行 " + COLS + " 列，共 " + (r * COLS) + " 格），再加列偏移 " + c + "。直接点击画布任意二维格子即可实时透视！",
        vars: { row: r, col: c, cols: COLS, "1D index": idx, 值: data[idx] },
        state: { r: r, c: c, idx: idx }
      }];
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<span style="font-size:12px;font-weight:700;color:var(--text-muted)">点击矩阵任意格，或测试预设：</span>' +
          '<button type="button" class="case-pill active" data-rc="2,1">(2, 1) → data[9]</button>' +
          '<button type="button" class="case-pill" data-rc="0,3">(0, 3) → data[3]</button>' +
          '<button type="button" class="case-pill bug-btn" data-rc="1,4">💥 列越界 (1, 4) 串行陷阱</button>';
        bar.querySelectorAll("[data-rc]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            bar.querySelectorAll("[data-rc]").forEach(function (b) { b.classList.toggle("active", b === btn); });
            var parts = btn.getAttribute("data-rc").split(",").map(Number);
            pl.setSteps(stepForCell(parts[0], parts[1]), false);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        var wrap = document.createElement("div");
        wrap.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:14px;width:100%;";

        var grid = document.createElement("div");
        grid.className = "mat-grid";
        grid.style.gridTemplateColumns = "repeat(" + COLS + ", 52px)";
        for (var r = 0; r < ROWS; r++) {
          for (var c = 0; c < COLS; c++) {
            var k = r * COLS + c;
            var cell = document.createElement("div");
            var isTarget = (r === st.r && c === st.c);
            var isSameRow = (r < st.r);
            cell.className = "mat-cell" + (isTarget ? " hl" : isSameRow ? " peer" : "");
            cell.innerHTML = "<span>" + data[k] + '</span><span style="font-size:9px;color:var(--text-muted)">(' + r + "," + c + ")</span>";
            (function (rr, cc) {
              cell.addEventListener("click", function () {
                pl.setSteps(stepForCell(rr, cc), false);
                DSL.Audio.step(rr * COLS + cc);
                var flatIdx = rr * COLS + cc;
                DSL.emit("canvasInteract", {
                  tag: "矩阵行优先透视",
                  mood: "eureka",
                  html: "你点中了二维坐标 <code>(" + rr + ", " + cc + ")</code>！跨过前 <strong>" + rr + "</strong> 整行（<code>" + rr + " × 4 = " + (rr * 4) + "</code> 格）再加上列偏移 <code>" + cc + "</code>，精准命中一维内存 <code>data[" + flatIdx + "] = " + data[flatIdx] + "</code>！"
                });
              });
            })(r, c);
            grid.appendChild(cell);
          }
        }
        wrap.appendChild(grid);

        // 1D Linear Memory Ribbon
        var ribbon = document.createElement("div");
        ribbon.style.cssText = "display:flex;flex-wrap:wrap;justify-content:center;gap:4px;";
        data.forEach(function (v, i) {
          var b = document.createElement("div");
          var hl = i === st.idx ? "focus-lime" : (st.idx >= 0 && i < st.r * COLS ? "focus-lav" : "");
          b.className = "slot-box " + hl;
          b.style.cssText = "width:42px;height:40px;font-size:13px;flex-direction:column;";
          b.innerHTML = "<span>" + v + '</span><span style="font-size:8.5px;opacity:0.75">[' + i + "]</span>";
          ribbon.appendChild(b);
        });
        wrap.appendChild(ribbon);

        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    player.setSteps(stepForCell(2, 1), false);
    return player;
  };

  // ===========================================================================
  // 05-2: matrix/layout (Transpose 2x3 -> 3x2 + 1D memory reshuffle)
  // ===========================================================================
  DSL.LABS["matrix/layout"] = function (mount, sublab) {
    var src = [10, 20, 30, 40, 50, 60]; // 2 rows x 3 cols

    function buildTransposeSteps() {
      var dst = new Array(6).fill("·");
      var steps = [{
        line: 2, skelLine: 2,
        title: "构造转置结果矩阵 out(cols=3, rows=2)",
        detail: "原矩阵 2×3，转置后变为 3×2，准备把每个 (r, c) 搬往 (c, r)。",
        vars: { 原维度: "2 × 3", 新维度: "3 × 2" },
        state: { dst: dst.slice(), ar: -1, ac: -1 }
      }];

      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 3; c++) {
          var val = src[r * 3 + c];
          var dstIdx = c * 2 + r;
          dst[dstIdx] = val;
          steps.push({
            line: 5, skelLine: 2,
            title: "映射原 (" + r + ", " + c + ") [1D:" + (r * 3 + c) + "] → 新 (" + c + ", " + r + ") [1D:" + dstIdx + "] = " + val,
            detail: "不仅二维行列互换，观察下方两个一维数组：元素在连续内存中的相对次序也彻底重排了！",
            vars: { "(r,c)": "(" + r + "," + c + ")", "→(c,r)": "(" + c + "," + r + ")", 值: val },
            state: { dst: dst.slice(), ar: r, ac: c, dstIdx: dstIdx }
          });
        }
      }
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      renderCanvas: function (st, step, pl) {
        var wrap = document.createElement("div");
        wrap.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;";

        var dual = document.createElement("div");
        dual.className = "mat-dual";

        // Left 2x3
        var g1 = document.createElement("div");
        g1.className = "mat-grid";
        g1.style.gridTemplateColumns = "repeat(3, 46px)";
        for (var r = 0; r < 2; r++) {
          for (var c = 0; c < 3; c++) {
            var c1 = document.createElement("div");
            c1.className = "mat-cell" + (r === st.ar && c === st.ac ? " peer" : "");
            c1.innerHTML = "<span>" + src[r * 3 + c] + '</span><span style="font-size:8.5px;color:var(--text-muted)">(' + r + "," + c + ")</span>";
            g1.appendChild(c1);
          }
        }
        dual.appendChild(g1);

        var arrow = document.createElement("div");
        arrow.className = "mono";
        arrow.style.cssText = "font-weight:900;color:var(--lavender);font-size:15px;";
        arrow.textContent = "transpose ➔";
        dual.appendChild(arrow);

        // Right 3x2
        var g2 = document.createElement("div");
        g2.className = "mat-grid";
        g2.style.gridTemplateColumns = "repeat(2, 46px)";
        for (var nr = 0; nr < 3; nr++) {
          for (var nc = 0; nc < 2; nc++) {
            var dVal = st.dst[nr * 2 + nc];
            var c2 = document.createElement("div");
            c2.className = "mat-cell" + (nr === st.ac && nc === st.ar ? " hl" : "");
            if (dVal !== "·") {
              c2.setAttribute("data-flip-id", "tr-cell-" + nr + "-" + nc);
              c2.setAttribute("data-ghost-label", String(dVal));
            }
            c2.innerHTML = "<span>" + dVal + '</span><span style="font-size:8.5px;color:var(--text-muted)">(' + nr + "," + nc + ")</span>";
            g2.appendChild(c2);
          }
        }
        dual.appendChild(g2);
        wrap.appendChild(dual);

        // 1D comparison strip
        var memCmp = document.createElement("div");
        memCmp.style.cssText = "font-size:11.5px;font-family:var(--font-mono);color:var(--text-sec);text-align:center;";
        memCmp.innerHTML =
          "原 1D 内存: [" + src.join(", ") + "]<br/>" +
          "新 1D 内存: [" + st.dst.join(", ") + "]";
        wrap.appendChild(memCmp);

        pl.elCanvas.innerHTML = "";
        pl.elCanvas.appendChild(wrap);
      }
    });

    player.setSteps(buildTransposeSteps(), false);
    return player;
  };

  // ===========================================================================
  // Helper: Generalized List Expression Parser & 2D Box-Pointer SVG Renderer
  // Parses strings like "(a, (), (b, (c, d)), e)" into AST nodes with unique IDs
  // ===========================================================================
  function parseGenList(input) {
    var s = String(input || "(a, (), (b, (c)))").replace(/\s+/g, "");
    if (!s.startsWith("(")) s = "(" + s + ")";
    var pos = 0, uid = 1;

    function parseListInner() {
      var items = [];
      if (s[pos] === "(") pos++;
      while (pos < s.length && s[pos] !== ")") {
        if (s[pos] === ",") { pos++; continue; }
        if (s[pos] === "(") {
          var children = parseListInner();
          items.push({ id: uid++, isSublist: true, child: children });
        } else {
          var tok = "";
          while (pos < s.length && s[pos] !== "," && s[pos] !== "(" && s[pos] !== ")") {
            tok += s[pos++];
          }
          if (tok) items.push({ id: uid++, isSublist: false, val: tok });
        }
      }
      if (s[pos] === ")") pos++;
      return items;
    }
    return parseListInner();
  }

  function renderGenListSVG(canvas, rootItems, hlId, doneIds, summaryText) {
    // Layout recursively: horizontal next gap, vertical child depth
    var boxes = [];
    var links = [];
    var cursorX = 24;

    function layoutLevel(items, depth) {
      var y = 26 + depth * 66;
      if (!items.length) {
        var emptyX = cursorX;
        cursorX += 58;
        var emptyId = "empty_" + emptyX + "_" + depth;
        boxes.push({ id: emptyId, x: emptyX, y: y, w: 46, h: 32, empty: true });
        return emptyId;
      }
      var prevBox = null;
      var firstId = null;
      items.forEach(function (it) {
        var bx = cursorX;
        var b = { id: it.id, x: bx, y: y, w: 66, h: 36, isSublist: it.isSublist, val: it.val };
        boxes.push(b);
        if (!firstId) firstId = it.id;
        if (prevBox) {
          links.push({ from: prevBox, to: b, type: "next" });
        }
        prevBox = b;

        if (it.isSublist) {
          var childFirstId = layoutLevel(it.child, depth + 1);
          var childBox = boxes.find(function (z) { return z.id === childFirstId; });
          if (childBox) links.push({ from: b, to: childBox, type: "child" });
          cursorX = Math.max(cursorX, bx + 84);
        } else {
          cursorX += 84;
        }
      });
      return firstId;
    }

    layoutLevel(rootItems, 0);
    var maxY = boxes.reduce(function (m, b) { return Math.max(m, b.y + b.h); }, 80);
    var W = Math.max(460, cursorX + 24);
    var H = maxY + 26;

    var svg = SVG.el("svg", { viewBox: "0 0 " + W + " " + H, class: "lab-svg" });
    svg.appendChild(SVG.defs());

    links.forEach(function (lk) {
      if (lk.type === "next") {
        svg.appendChild(SVG.el("line", {
          x1: lk.from.x + lk.from.w, y1: lk.from.y + 18,
          x2: lk.to.x - 3, y2: lk.to.y + 18,
          stroke: "var(--lavender)", "stroke-width": 1.9, "marker-end": "url(#arr-lav)"
        }));
      } else {
        svg.appendChild(SVG.el("path", {
          d: "M " + (lk.from.x + 22) + " " + (lk.from.y + lk.from.h) + " L " + (lk.to.x + 22) + " " + (lk.to.y - 3),
          fill: "none", stroke: "#84CC16", "stroke-width": 2.2, class: "svg-flow-edge", "marker-end": "url(#arr-lime)"
        }));
      }
    });

    boxes.forEach(function (b) {
      if (b.empty) {
        svg.appendChild(SVG.el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 8, fill: "var(--bg-subtle)", stroke: "var(--border-strong)", "stroke-dasharray": "4 3" }));
        svg.appendChild(SVG.el("text", { x: b.x + b.w / 2, y: b.y + 20, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": "11", "font-weight": "700", class: "mono" }, "()∅"));
        return;
      }
      var isCur = b.id === hlId;
      var isDone = doneIds && doneIds.indexOf(b.id) >= 0;
      var fill = isCur ? "var(--lime-soft)" : isDone ? "var(--lavender-soft)" : "var(--bg-card)";
      var stroke = isCur ? "#84CC16" : isDone ? "var(--lavender)" : "var(--border-strong)";

      svg.appendChild(SVG.el("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 9, fill: fill, stroke: stroke, "stroke-width": 2 }));
      svg.appendChild(SVG.el("line", { x1: b.x + 44, y1: b.y, x2: b.x + 44, y2: b.y + b.h, stroke: stroke, "stroke-width": 1.2 }));
      svg.appendChild(SVG.el("text", {
        x: b.x + 22, y: b.y + 23, "text-anchor": "middle",
        fill: b.isSublist ? "var(--emerald)" : "var(--text-main)",
        "font-size": b.isSublist ? "11" : "14", "font-weight": "800", class: "mono"
      }, b.isSublist ? "LIST↓" : b.val));
      svg.appendChild(SVG.el("text", { x: b.x + 55, y: b.y + 22, "text-anchor": "middle", fill: "var(--text-muted)", "font-size": "10", class: "mono" }, "→"));
    });

    var wrap = document.createElement("div");
    wrap.style.cssText = "width:100%;display:flex;flex-direction:column;align-items:center;gap:10px;";
    if (summaryText) {
      var sm = document.createElement("div");
      sm.style.cssText = "font-size:12.5px;font-weight:700;color:var(--text-sec);";
      sm.innerHTML = summaryText;
      wrap.appendChild(sm);
    }
    wrap.appendChild(svg);
    canvas.innerHTML = "";
    canvas.appendChild(wrap);
  }

  // ===========================================================================
  // 06-1: generalized-list/nest (Depth along child)
  // ===========================================================================
  DSL.LABS["generalized-list/nest"] = function (mount, sublab) {
    function buildDepthSteps(expr) {
      var ast = parseGenList(expr);
      var steps = [];
      var topLen = ast.length;

      function measure(items, level) {
        if (!items.length) {
          steps.push({
            line: 2, skelLine: 2,
            title: "遇到空表 ()：head == nullptr，直接返回深度 1",
            detail: "空表本身带一对括号 ()，按照定义深度为 1。",
            vars: { 当前嵌套层: level, 空表返回: 1, 顶层表长: topLen },
            state: { ast: ast, hl: null, done: [], txt: "绿色箭头为 <strong class='mono'>child ↓</strong> 下探（决定深度），紫色箭头为 <strong class='mono'>next →</strong> 横移（决定长度）" }
          });
          return 1;
        }
        var maxSub = 0;
        items.forEach(function (it) {
          if (it.isSublist) {
            steps.push({
              line: 5, skelLine: 2,
              title: "发现子表节点 LIST↓：顺着 child 指针向下潜入第 " + (level + 1) + " 层",
              detail: "子表会增加嵌套深度，递归调用 depthNode(p->child)。",
              vars: { 潜入层数: level + 1, 当前maxSub: maxSub },
              state: { ast: ast, hl: it.id, done: [], txt: "顺 child 潜入子表..." }
            });
            var d = measure(it.child, level + 1);
            if (d > maxSub) maxSub = d;
          } else {
            steps.push({
              line: 5, skelLine: 2,
              title: "同层横移经过原子 '" + it.val + "'：原子自身子深度为 0",
              detail: "原子没有 child 分支，继续沿 next 检查同层右侧兄弟。",
              vars: { 原子: it.val, 子深度: 0, maxSub: maxSub },
              state: { ast: ast, hl: it.id, done: [], txt: "原子深度记 0，沿 next 横移" }
            });
          }
        });
        return 1 + maxSub;
      }

      var finalDepth = measure(ast, 1);
      steps.push({
        line: 8, skelLine: 2,
        title: "递归回升完毕：广义表总深度 depth = " + finalDepth + "，顶层表长 length = " + topLen,
        detail: "1 + 最深子表深度 = " + finalDepth + "（恰好等于表达式中最深的一处括号重数）！",
        vars: { depth: finalDepth, length: topLen },
        state: { ast: ast, hl: null, done: [], txt: "✓ 计算结果：<strong>depth = " + finalDepth + "</strong> · <strong>length = " + topLen + "</strong>" }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<input id="gl-e" class="lab-inp" style="width:170px" value="(a, (), (b, (c)))" />' +
          '<button type="button" class="run-custom-btn" id="gl-go">解析并求深度</button>' +
          '<button type="button" class="case-pill" data-e="((()))">纯空表嵌套 ((()))</button>' +
          '<button type="button" class="case-pill" data-e="(a,b,c)">扁平表 (a,b,c)</button>';
        bar.querySelector("#gl-go").addEventListener("click", function () {
          pl.setSteps(buildDepthSteps(bar.querySelector("#gl-e").value), true);
        });
        bar.querySelectorAll("[data-e]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var e = btn.getAttribute("data-e");
            bar.querySelector("#gl-e").value = e;
            pl.setSteps(buildDepthSteps(e), true);
          });
        });
      },
      renderCanvas: function (st, step, pl) {
        renderGenListSVG(pl.elCanvas, st.ast, st.hl, st.done, st.txt);
      }
    });

    player.setSteps(buildDepthSteps("(a, (), (b, (c)))"), false);
    return player;
  };

  // ===========================================================================
  // 06-2: generalized-list/count (Count Atoms)
  // ===========================================================================
  DSL.LABS["generalized-list/count"] = function (mount, sublab) {
    function buildCountSteps(expr) {
      var ast = parseGenList(expr);
      var steps = [];
      var foundIds = [];
      var foundNames = [];

      function walk(items) {
        items.forEach(function (it) {
          if (it.isSublist) {
            steps.push({
              line: 5, skelLine: 2,
              title: it.child.length ? "进入子表 LIST↓ 递归累加内部原子" : "遇到空子表 ()：内部无节点，贡献 0 个原子",
              detail: "空表 () 是表而不是原子，绝不计入原子总数！",
              vars: { 已统计原子: foundIds.length, 原子列表: foundNames.join(",") || "(空)" },
              state: { ast: ast, hl: it.id, done: foundIds.slice(), txt: "当前累计原子数: <strong>" + foundIds.length + "</strong>" }
            });
            walk(it.child);
          } else {
            foundIds.push(it.id);
            foundNames.push(it.val);
            steps.push({
              line: 7, skelLine: 2,
              title: "命中原子 '" + it.val + "' → total + 1 (当前共 " + foundIds.length + " 个)",
              detail: "记录原子 '" + it.val + "' 并继续沿 next 扫描同层。",
              vars: { 命中原子: it.val, total: foundIds.length },
              state: { ast: ast, hl: it.id, done: foundIds.slice(), txt: "已命中原子: <strong>" + foundNames.join(", ") + "</strong>" }
            });
          }
        });
      }

      walk(ast);
      steps.push({
        line: 10, skelLine: 2,
        title: "全表扫描结束：countAtoms = " + foundIds.length,
        detail: "所有嵌套层级中的原子均已统计完毕，空子表全部被正确跳过。",
        vars: { countAtoms: foundIds.length, 原子集合: "{" + foundNames.join(", ") + "}" },
        state: { ast: ast, hl: null, done: foundIds.slice(), txt: "✓ 统计完成：共 <strong>" + foundIds.length + "</strong> 个原子" }
      });
      return steps;
    }

    var player = new DSL.Player({
      sublab: sublab,
      mount: mount,
      setupToolbar: function (bar, pl) {
        bar.innerHTML =
          '<input id="gc-e" class="lab-inp" style="width:175px" value="((), (a, ()), b, (c, d))" />' +
          '<button type="button" class="run-custom-btn" id="gc-go">统计原子</button>';
        bar.querySelector("#gc-go").addEventListener("click", function () {
          pl.setSteps(buildCountSteps(bar.querySelector("#gc-e").value), true);
        });
      },
      renderCanvas: function (st, step, pl) {
        renderGenListSVG(pl.elCanvas, st.ast, st.hl, st.done, st.txt);
      }
    });

    player.setSteps(buildCountSteps("((), (a, ()), b, (c, d))"), false);
    return player;
  };
})(window);
