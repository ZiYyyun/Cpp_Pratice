(() => {
  const { node, edge, frame, row, chapters } = window.studyModel;

  function example(title, explanation, focus, nodes, values, edges = []) {
    return frame(title, explanation, focus, nodes, edges, values);
  }

  function matching(title, explanation, focus, start, i, j, tone) {
    const text = row([..."ABABABC"], { start: 8, end: 92, y: 36, tones: { [i]: tone } });
    const pattern = row([..."ABABC"], {
      start: 8 + 14 * start, end: 64 + 14 * start, y: 69, prefix: "pattern", tones: { [j]: tone }
    });
    return example(title, explanation, focus,
      [...text, ...pattern, node("text", "主串", 8, 11, "pointer"), node("pattern", "模式", 8, 91, "pointer")],
      { i, j, "模式起点": start });
  }

  chapters.push({
    id: "strings", number: "04", title: "串", formula: "i / j / next[j]",
    intro: "同样一次失配，BF 会换个起点重新试，KMP 会利用前面已经匹配过的字符。两种方法用同一对串来走。",
    lessons: [
      {
        id: "kmp", title: "KMP 失配回退", diagram: "主串和模式串的对齐", function: "MyString::findKMP",
        source: "04_string/MyString.cpp", start: "int MyString::findKMP",
        frames: [
          matching("从首字符对齐", "用 ABABABC 找 ABABC。i 看主串，j 看模式串，先从 A 对 A 开始。", "空模式返回", 0, 0, 0, "active"),
          matching("第五个字符失配", "前四个字符 ABAB 已经对上。现在 i = 4 对到 A，j = 4 对到 C。停一下，哪些字母已经比过了？", "哪个下标应该保持原位", 0, 4, 4, "warn"),
          matching("把模式往右滑两格", "已匹配的 ABAB 首尾都有 AB，按这个定义 next[4] = 2。i 留在 4，j 改成 2。", "哪个下标应该保持原位", 2, 4, 2, "active"),
          matching("从现有的匹配继续", "A、B、C 依次对上。图中是最后一对，下一步 i 到 7、j 到 5，匹配结束。", "匹配结束后", 2, 6, 4, "done")
        ],
        question: "匹配结束时 i = 7，模式长度是 5。起始下标是多少？",
        options: ["0", "2", "4"], correct: 1,
        answer: "匹配覆盖了紧挨着 i 的前五个字符，所以返回 i - 5，也就是 2。",
        practice: "先手算 ABABC 的 next，再写 buildNext。让 findBF 和 findKMP 都试一遍本例、空模式、完全不匹配和模式比主串长。"
      },
      {
        id: "bf", title: "BF 逐位试探", diagram: "每次换一个起点", function: "MyString::findBF",
        source: "04_string/MyString.cpp", start: "int MyString::findBF",
        frames: [
          matching("第一个起点是下标 0", "把模式的第一位和主串下标 0 对齐。相等时继续看下一对。", "从哪几个下标出发", 0, 0, 0, "active"),
          matching("起点 0 失败了", "前四位相同，第五位 A 和 C 不同。BF 接下来要重新从模式的第 0 位比较。", "从哪几个下标出发", 0, 4, 4, "warn"),
          matching("改试主串下标 1", "主串 B、模式 A，第一对就失配。起点再往右移动一格。", "从哪几个下标出发", 1, 1, 0, "warn"),
          matching("起点 2 完整匹配", "模式的最后一位也对上时，返回本轮开始的位置 2。", "找不到返回", 2, 6, 4, "done")
        ],
        question: "主串长 7，模式长 5，还需要试起点 3 吗？",
        options: ["需要", "不用"], correct: 1,
        answer: "起点 3 右边只剩四个字符，整个模式放不下。最后一个候选起点是 7 - 5 = 2。",
        practice: "先实现 assign，再写 findBF。用主串 AAAA、模式 AA，检验它返回第一次匹配的位置 0。"
      }
    ]
  });

  const matrix = (rows, cols, active, prefix = "m", x = 26, y = 31, dx = 23, dy = 30) =>
    rows.flatMap((items, r) => items.map((value, c) =>
      node(prefix + value, value, x + c * dx, y + r * dy, active === value ? "active" : "", "[" + r + "," + c + "]")
    ));

  chapters.push({
    id: "matrix", number: "05", title: "矩阵", formula: "(row, col) → index",
    intro: "在纸上看见的是行列，在 Matrix 里保存的是一条连续的 data。把二维坐标变成一个下标后，再试着交换行和列。",
    lessons: [
      {
        id: "layout", title: "行优先与转置", diagram: "2 × 3 的六个元素", function: "Matrix::index / transpose",
        source: "05_matrix/Matrix.cpp", start: "int Matrix::index", through: "Matrix Matrix::transpose",
        frames: [
          example("看下标 [1, 2]", "第 0 行有 3 个元素。走到第 1 行开头时，前面已经跨过了 3 个位置。", "前面共有多少格", matrix([[1, 2, 3], [4, 5, 6]], 6), { row: 1, col: 2, cols: 3 }),
          example("把两行接成一排", "从第 1 行起点再前进两格。值 6 的一维下标是 3 + 2 = 5。", "前面共有多少格",
            row([1, 2, 3, 4, 5, 6], { tones: { 5: "active" } }).map((item, i) => ({ ...item, id: "m" + (i + 1) })), { index: 5 }),
          example("交换每个值的行与列", "同一个 6 在新表里到了 [2, 1]。原矩阵有三列，所以新矩阵有三行。", "给原矩阵的 (row, col) 找新坐标",
            matrix([[1, 4], [2, 5], [3, 6]], 6, "m", 38, 20, 24, 27), { rows: 3, cols: 2 })
        ],
        question: "对于原来的 2 × 3 矩阵，元素 [1, 0] 的一维下标是多少？",
        options: ["1", "2", "3"], correct: 2,
        answer: "完整越过一行就跳过 3 格。本行列号为 0，所以位置是 3。",
        practice: "先写构造和 index，让 get、set 都走 index。用 2×3 写入六个不同的值，转置两次检查坐标和值。"
      }
    ]
  });

  function nested(tone) {
    const nodes = [
      node("a", "1", 18, 22, tone.a, "原子"), node("b", "子表", 50, 22, tone.b), node("e", "()", 81, 22, tone.e, "空子表"),
      node("c", "2", 44, 51, tone.c, "原子"), node("d", "子表", 72, 51, tone.d), node("f", "3", 72, 79, tone.f, "原子")
    ];
    const edges = [edge("a", "b"), edge("b", "e"), edge("b", "c", "active"), edge("c", "d"), edge("d", "f", "active")];
    return { nodes, edges };
  }

  chapters.push({
    id: "generalized-list", number: "06", title: "广义表", formula: "child / next",
    intro: "拿到一个节点，先问它是原子还是子表。next 在同一层往右，child 会带你进入下一层。",
    lessons: [{
      id: "nest", title: "顺着 child 下探", diagram: "(1, (2, (3)), ())", function: "GeneralizedList::depth",
      source: "06_generalized_list/GeneralizedList.cpp", start: "int GeneralizedList::length", through: "int GeneralizedList::countAtoms",
      frames: [
        frame("先数外层的三项", "next 串起 1、子表、空子表。length 只看这一层，所以结果是 3。", "只数当前这一层",
          nested({ a: "active", b: "active", e: "active" }).nodes, nested({}).edges, { length: 3 }),
        frame("遇到子表就顺着 child 往下", "在第二层先见到 2，还能进入下一个子表。图中绿色连接是 child。", "深入 child",
          nested({ b: "active", c: "active", d: "active" }).nodes, nested({}).edges, { 层数: 2 }),
        frame("最深一层里有原子 3", "空子表自身算一层。这个例子最深到第三层，因此 depth 为 3。", "空表和只有原子的表",
          nested({ d: "active", f: "done" }).nodes, nested({}).edges, { depth: 3 })
      ],
      question: "对于 ((1, 2), 3)，length 应该是多少？",
      options: ["2", "3", "4"], correct: 0, answer: "外层只有一个子表和一个原子。子表里面的两个元素不计入外层长度。",
      practice: "手工连好 (1, (2, (3)), ()) 的 Node。分别验证长度 3、深度 3、原子数 3，再试只含一个空子表的情况。"
    }]
  });

  function tree(values, tones = {}) {
    const positions = [[50, 19], [26, 47], [74, 47], [15, 77], [38, 77], [62, 77], [85, 77]];
    const nodes = [];
    const edges = [];
    values.forEach((value, i) => {
      if (value === null) return;
      nodes.push(node("v" + value, value, ...positions[i], tones[value] || "round"));
      if (i > 0) edges.push(edge("v" + values[Math.floor((i - 1) / 2)], "v" + value, "", false));
    });
    return { nodes, edges };
  }

  function treeFrame(title, explanation, focus, values, tones, counters) {
    const diagram = tree(values, tones);
    return frame(title, explanation, focus, diagram.nodes, diagram.edges, counters);
  }

  chapters.push({
    id: "tree", number: "07", title: "树与堆", formula: "root / left / right",
    intro: "根、左子树、右子树永远是那三个位置。交换访问的顺序就是不同遍历，添上大小规则才有搜索树和堆。",
    lessons: [
      {
        id: "traversal", title: "中序遍历", diagram: "左子树 → 根 → 右子树", function: "BinaryTree::inOrder",
        source: "07_tree/BinaryTree.cpp", start: "void BinaryTree::inOrder",
        frames: [
          treeFrame("从 8 开始，先往左看", "从根进入递归。把输出延后，先让左子树的调用完成。", "访问顺序", [8, 3, 10], { 8: "active round" }, { 输出: "—" }),
          treeFrame("3 的左边已经空了", "走到 3 后，左孩子为空，现在才访问 3。右边也为空，随后返回上一层。", "访问顺序", [8, 3, 10], { 3: "done round" }, { 输出: "3" }),
          treeFrame("左子树返回，轮到根", "回到 8 时，先前挂起的那次调用继续，输出 8。接下来进入右子树。", "访问顺序", [8, 3, 10], { 3: "done round", 8: "active round" }, { 输出: "3, 8" }),
          treeFrame("最后访问 10", "10 的左孩子为空，因此直接输出 10，再检查右孩子并返回。", "访问顺序", [8, 3, 10], { 3: "done round", 8: "done round", 10: "done round" }, { 输出: "3, 8, 10" })
        ],
        question: "同一棵树改为先序遍历，先输出谁？",
        options: ["3", "8", "10"], correct: 1, answer: "先序是根、左、右。当前调用一进入根，就访问 8。",
        practice: "用根 8、左 3、右 10 写三种遍历。再把左右孩子的值互换，验证中序输出会变成 10、8、3。"
      },
      {
        id: "bst", title: "搜索树定位", diagram: "沿着比较结果走到空链接", function: "SearchTree::insert",
        source: "07_tree/SearchTree.cpp", start: "bool SearchTree::insert",
        frames: [
          treeFrame("先和根 8 比", "准备插入 6。因为 6 < 8，搜索范围转到 8 的左子树。", "找到空链接", [8, 3, 10, 1, null, 9, 14], { 8: "active round" }, { value: 6, 比较: "6 < 8" }),
          treeFrame("再和 3 比", "6 > 3，只需查看 3 的右孩子。那里的指针目前为空。", "找到空链接", [8, 3, 10, 1, null, 9, 14], { 3: "active round" }, { value: 6, 比较: "6 > 3" }),
          treeFrame("把新节点挂在 3 的右侧", "挂好后，从根走相同的比较路线，就能找到刚插入的 6。", "挂新节点", [8, 3, 10, 1, 6, 9, 14], { 6: "done round" }, { value: 6, 结果: "插入成功" })
        ],
        question: "插入的值已经在当前节点上时，按骨架约定返回什么？",
        options: ["true", "false"], correct: 1, answer: "返回 false。这个练习里每个值只存一份。",
        practice: "写好 insert 与 contains 后，按叶子、一个孩子、两个孩子的顺序练习 remove。每种情况都试一次删除根节点。"
      },
      {
        id: "heap", title: "小顶堆上浮", diagram: "新值和父节点交换", function: "MinHeap::siftUp",
        source: "07_tree/MinHeap.cpp", start: "void MinHeap::siftUp",
        frames: [
          treeFrame("新值先放进最后一格", "把 1 写进数组下标 4。堆的形状仍然是完全二叉树，现在要检查局部大小关系。", "父节点下标", [2, 5, 4, 9, 1], { 1: "active round" }, { pos: 4 }),
          treeFrame("和下标 1 的父节点交换", "1 比 5 小。交换后 1 在下标 1，接着检查它现在的父节点。", "先判断当前元素有没有父节点", [2, 1, 4, 9, 5], { 1: "active round" }, { pos: 1 }),
          treeFrame("到根以后停下", "1 还比原来的根 2 小，继续交换。此时下标 0 没有父节点，上浮结束。", "先判断当前元素有没有父节点", [1, 2, 4, 9, 5], { 1: "done round" }, { pos: 0 })
        ],
        question: "小顶堆里，数组中的所有值一定是升序的吗？",
        options: ["一定是", "只保证父节点不大于孩子"], correct: 1, answer: "图中下标 3 的 9 比下标 4 的 5 大，这两者仍然各自满足和父节点的大小关系。",
        practice: "先写 push 与 siftUp。补 pop 时，试空堆、一个元素、根只有左孩子，以及两个孩子时右孩子更小。"
      }
    ]
  });

  function graphFrame(title, explanation, focus, active, visited, values) {
    const layout = [[18, 47], [42, 23], [42, 77], [65, 23], [78, 66]];
    const links = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4]];
    const nodes = layout.map(([x, y], i) => node("g" + i, i, x, y,
      (i === active ? "active " : visited.includes(i) ? "done " : "") + "round"));
    return example(title, explanation, focus, nodes, values,
      links.map(([a, b]) => edge("g" + a, "g" + b, "", false)));
  }

  chapters.push({
    id: "graph", number: "08", title: "图", formula: "edges[from][to]",
    intro: "先读邻接关系，再决定下一个访问谁。从同一个起点走两遍，观察队列和递归会把脚步带向哪里。",
    lessons: [
      {
        id: "bfs", title: "BFS 广度优先", diagram: "队列按层推进", function: "Graph::bfs",
        source: "08_graph/Graph.cpp", start: "void Graph::bfs",
        frames: [
          graphFrame("把起点放入队列", "从 0 开始。放进队列时就标记 visited，以后遇到同一个点无需再放一次。", "共同邻居", 0, [0], { 队列: "[0]", 输出: "—" }),
          graphFrame("取出 0，排进它的邻居", "按编号从小到大找邻居。1、2 依次入队。", "按编号从小到大", 0, [0, 1, 2], { 队列: "[1, 2]", 输出: "0" }),
          graphFrame("取出 1，发现 3 和 4", "3、4 都首次被发现，排在 2 后面。稍后从 2 也会看到 4。", "共同邻居", 1, [0, 1, 2, 3, 4], { 队列: "[2, 3, 4]", 输出: "0, 1" }),
          graphFrame("处理 2 时跳过已标记的 4", "4 已经在队列里。继续按顺序处理 3 和 4，队列就空了。", "共同邻居", 2, [0, 1, 2, 3, 4], { 队列: "[3, 4]", 输出: "0, 1, 2" }),
          graphFrame("队列空，遍历结束", "3、4 都没发现新的顶点。整个过程的输出是 0、1、2、3、4。", "按访问顺序输出", -1, [0, 1, 2, 3, 4], { 队列: "[]", 输出: "0, 1, 2, 3, 4" })
        ],
        question: "在这个例子里，4 应该入队几次？",
        options: ["1 次", "2 次"], correct: 0, answer: "从 1 发现 4 时就标记，随后从 2 再看到 4，可以直接跳过。",
        practice: "按图添加 5 条边。再加一个孤立顶点，检查从 0 出发是否只会输出它所在连通分量里的顶点。"
      },
      {
        id: "dfs", title: "DFS 深度优先", diagram: "递归先深入，再返回", function: "Graph::visitDepthFirst",
        source: "08_graph/Graph.cpp", start: "void Graph::dfs", through: "void Graph::visitDepthFirst",
        frames: [
          graphFrame("先访问起点 0", "每轮遍历都用一份新 visited。进入递归时，标记并输出当前顶点。", "重新准备 visited", 0, [0], { 调用栈: "[0]", 输出: "0" }),
          graphFrame("从 1 进入 3", "从 0 先选编号小的邻居 1。对 1 来说，跳过已访问的 0，再选 3。", "从小到大考虑", 3, [0, 1, 3], { 调用栈: "[0, 1, 3]", 输出: "0, 1, 3" }),
          graphFrame("3 无路可走，返回 1", "1 继续看剩余邻居，找到 4。4 接着递归到 2。", "尚未访问", 4, [0, 1, 3, 4], { 调用栈: "[0, 1, 4]", 输出: "0, 1, 3, 4" }),
          graphFrame("到 2 再逐层返回", "2 的邻居 0、4 都访问过了。依次返回后，从 0 再看到 2 时，也会跳过。", "尚未访问", 2, [0, 1, 3, 4, 2], { 调用栈: "[0, 1, 4, 2]", 输出: "0, 1, 3, 4, 2" })
        ],
        question: "从 3 返回到 1 后，接着访问谁？",
        options: ["0", "2", "4"], correct: 2, answer: "1 的邻居是 0、3、4。前两个已经访问过，剩下 4。",
        practice: "把 0、1、2 连成环，再从 0 跑 DFS。手动记录进入和退出递归的顺序，确认每个点只输出一次。"
      }
    ]
  });

  function binaryFrame(title, explanation, low, high, mid, tone = "active") {
    const values = [3, 8, 14, 21, 32, 45, 60];
    const tones = Object.fromEntries(values.map((_, i) => [i,
      i === mid ? tone : i < low || i > high ? "muted" : ""]));
    return example(title, explanation, "闭区间", row(values, { tones }), { key: 32, low, mid, high });
  }

  function bucketFrame(title, explanation, focus, keys, active) {
    const nodes = row([0, 1, 2, 3, 4], { y: 25, prefix: "bucket", index: false });
    nodes.forEach(item => { item.tone = "pointer"; });
    const chain = keys.map((key, i) => node("key" + key, key, nodes[2].x, 51 + 25 * i, active === key ? "active" : ""));
    const edges = chain.map((item, i) => edge(i === 0 ? "bucket2" : chain[i - 1].id, item.id, item.text === active ? "active" : ""));
    return example(title, explanation, focus, [...nodes, ...chain], { CAPACITY: 5, 桶号: 2 }, edges);
  }

  chapters.push({
    id: "search", number: "09", title: "查找与哈希", formula: "low / mid / high",
    intro: "有序数组能直接排除半段，哈希表先把 key 送进一个桶。每次都先想清哪些位置可以跳过。",
    lessons: [
      {
        id: "binary", title: "折半查找", diagram: "闭区间 [low, high]", function: "binarySearch",
        source: "09_search/Search.cpp", start: "int binarySearch",
        frames: [
          binaryFrame("从整个有序数组开始", "low = 0、high = 6。中点下标是 3，值 21 比 key 小，所以左半和中点可以排除。", 0, 6, 3),
          binaryFrame("只留下 [4, 6]", "中点落在下标 5，值 45 比 key 大。high 移到 mid - 1。", 4, 6, 5),
          binaryFrame("区间只剩一格时还要比", "low == high == 4。此时仍有一个有效元素，等于 32，返回它的下标 4。", 4, 4, 4, "done")
        ],
        question: "用闭区间时，什么时候才能判定完全找不到？",
        options: ["low == high", "low > high", "mid == low"], correct: 1,
        answer: "low == high 还有一格可以比较。low > high 时区间才是空的。",
        practice: "写完 binarySearch 后，用空数组、单元素命中、单元素未命中和重复值来验算。确保未命中时区间严格缩小。"
      },
      {
        id: "hash", title: "哈希冲突", diagram: "同一个桶保留一条链", function: "HashTable::insert",
        source: "09_search/HashTable.cpp", start: "int HashTable::bucketIndex", through: "bool HashTable::contains",
        frames: [
          bucketFrame("先插入 7", "CAPACITY 是 5，7 落到桶 2。桶是空的，7 成为它的第一个节点。", "使用尾插", [7], 7),
          bucketFrame("12 也落到桶 2", "12 和 7 算出的桶号相同。沿着这条链检查重复，随后把 12 接在 7 后面。", "发生冲突", [7, 12], 12),
          bucketFrame("查找时只沿桶 2 的链走", "要确认表里是否有 12，先算桶号，再按顺序比较 7、12。其他桶与这次查找无关。", "先找到桶", [7, 12], 12)
        ],
        question: "如果再插入 12，按骨架约定应该怎样？",
        options: ["再加一个 12", "返回 false", "覆盖 7"], correct: 1,
        answer: "需要先在桶内查重，已经有 12 就返回 false。7 仍保留在这条链里。",
        practice: "插入 7、12、-3，检查它们能否进入同一个桶。最后删除第一个节点，验证后面的节点仍然可查。"
      }
    ]
  });

  function sortingFrame(title, explanation, focus, values, selected, finished = [], temp = undefined) {
    const nodes = values.map((value, i) => ({
      ...node("bar" + value, value, 20 + 20 * i, 76,
        "bar " + (finished.includes(value) ? "done" : selected.includes(value) ? "active" : ""), "[" + i + "]"),
      height: 26 + value * 17
    }));
    return example(title, explanation, focus, nodes, { data: values.join(", "), ...(temp ? { temp } : {}) });
  }

  chapters.push({
    id: "sort", number: "10", title: "排序", formula: "比较 → 移动",
    intro: "排序的每一步都有一个马上能检查的结果。冒泡确定末尾，快排确定基准的位置，归并把两段有序区间合成一段。",
    lessons: [
      {
        id: "bubble", title: "冒泡的一轮", diagram: "相邻比较，逐次交换", function: "bubbleSort",
        source: "10_sorting/Sort.cpp", start: "void bubbleSort",
        frames: [
          sortingFrame("从最左侧开始比较", "比较 4 和 2。左边更大，把两者交换。", "相邻元素", [4, 2, 3, 1], [4, 2]),
          sortingFrame("继续比较下一对", "交换后，4 到了下标 1。接下来比较 4 和 3。", "相邻元素", [2, 4, 3, 1], [4, 3]),
          sortingFrame("4 一直被推向末尾", "换完 4 和 3，再比较 4 和 1。这是本轮最后一对。", "相邻元素", [2, 3, 4, 1], [4, 1]),
          sortingFrame("最后一格已经确定", "4 到达末尾。剩下三个元素还可能无序，下一轮只处理前面的范围。", "哪个位置已经确定", [2, 3, 1, 4], [], [4])
        ],
        question: "这一轮结束后，哪个位置已经排好？",
        options: ["第一个", "中间两个", "最后一个"], correct: 2,
        answer: "从左向右的相邻交换，会把当前范围内的最大值送到末尾。",
        practice: "写完后用倒序、已排序、重复值和空序列验证。画一画第二轮的比较边界。"
      },
      {
        id: "quick", title: "快排分区", diagram: "以末尾元素为基准", function: "partition",
        source: "10_sorting/Sort.cpp", start: "int partition",
        frames: [
          sortingFrame("选 data[high] 当基准", "本轮以最后一格的 3 为基准。开始时，小于 3 的区段是空的。", "data[high]", [4, 1, 2, 3], [3]),
          sortingFrame("扫描到 1，放进左侧区段", "4 不小于 3，先跳过。遇到 1，交换到目前左侧区段的下一格。", "小于基准的区段", [1, 4, 2, 3], [1, 3]),
          sortingFrame("2 也进入左侧", "左侧已经有 1，2 进入它旁边。4 留在大于基准的区段。", "小于基准的区段", [1, 2, 4, 3], [2, 3]),
          sortingFrame("把基准插到两个区段之间", "交换 3 和 4。基准下标是 2，递归时两边的范围都排除它。", "最终的下标", [1, 2, 3, 4], [], [3])
        ],
        question: "partition 返回 2 时，右侧递归应该从哪里开始？",
        options: ["2", "3", "4"], correct: 1,
        answer: "下标 2 已是基准的最终位置。右段从 2 + 1 开始。",
        practice: "先单独在纸上演算 partition，再补递归停止条件。所有元素都相等时，也要保证每次递归的范围缩小。"
      },
      {
        id: "merge", title: "归并的合并", diagram: "比较两个有序区间的首项", function: "mergeRange",
        source: "10_sorting/Sort.cpp", start: "void mergeRange",
        frames: [
          sortingFrame("左右两段各自有序", "归并前左边是 [1, 4]，右边是 [2, 3]。从两段的第一项开始比较，先把 1 放入 temp。", "两段有序", [1, 4, 2, 3], [1, 2], [], "[1]"),
          sortingFrame("接着选右边的 2", "左边现在看 4，右边看 2。把 2 放进结果区，右边前进一格。", "两段有序", [1, 4, 2, 3], [4, 2], [1], "[1, 2]"),
          sortingFrame("3 也比 4 小", "取走 3 后右边用完，左边仍有 4。剩余的一段已经有序，可以直接接上。", "一边提前用完", [1, 4, 2, 3], [4, 3], [1, 2], "[1, 2, 3, 4]"),
          sortingFrame("把 temp 中的结果写回原区间", "结果是 [1, 2, 3, 4]。如果在递归里合并，回写范围只覆盖当前的 low 到 high。", "最后回写", [1, 2, 3, 4], [], [1, 2, 3, 4])
        ],
        question: "两段的当前值相等时，先取哪边能保持稳定？",
        options: ["左边", "右边", "哪边都一样"], correct: 0,
        answer: "左段里的相等元素原本排在右段元素前面。先取左边，可以保留这个相对顺序。",
        practice: "分别试左右某一段先用完的情况，最后补全递归。用奇数个元素验算 mid、左段和右段的边界。"
      }
    ]
  });
})();
