(() => {
  const { frame, node, edge } = window.studyModel;
  const { lesson, cells, listFrame } = window.studyLessonTools;
  const strings = "04_string/MyString.cpp";
  const matrix = "05_matrix/Matrix.cpp";
  const generalized = "06_generalized_list/GeneralizedList.cpp";
  const graph = "08_graph/Graph.cpp";
  const search = "09_search/Search.cpp";
  const hash = "09_search/HashTable.cpp";
  const sort = "10_sorting/Sort.cpp";

  const initialString = ["\\0", null, null, null, null];
  lesson("strings", ["assign", "构造与写入顺序串", "字符与结束符", "MyString::MyString / assign", strings, "MyString::MyString", [
    cells("先写空串的结束符", "空串的 length 为 0。data[0] 留给结束符，图里只画前五格。", "空串的 length", initialString, 0, { length: 0 }),
    cells("写入 A、B、C，后面放结束符", "assign 先确认 text 合法且装得下，再更新 data 和 length。结束符占一格，长度只数三个字符。",
      "给 '\\0' 留一个位置", ["A", "B", "C", "\\0", null], 3, { length: 3, 返回: "true" }),
    cells("遇到 nullptr，原串还在", "换一个非法参数 text。按约定直接报告失败，data 和 length 保留上一次成功写入的内容。",
      "返回 false 并保留原串", ["A", "B", "C", "\\0", null], null, { length: 3, 返回: "false" })
  ], "数组容量是 64，最长能装几个字符？", ["63", "64"], 0, "需要为结束符额外留一格。", "试空串、63 个字符、64 个字符和 nullptr。失败前后各查看一次原串。",
  { through: "bool MyString::assign" }]);

  const pattern = [..."ABABC"];
  const nextTable = [-1, 0, 0, 1, 2];
  lesson("strings", ["next-table", "计算 KMP 的 next", "模式串 ABABC", "MyString::buildNext", strings, "void MyString::buildNext",
    [
      ["next[0] 从 -1 开始", "模式第一位就失配，当前起点没有更短的候选。-1 是这一套写法的哨兵。"],
      ["前面的 A 没有非空相同前后缀", "处理 j = 1 时只看 j 前面的 A，所以回到模式下标 0。"],
      ["前缀 AB 也没有相同的非空首尾", "处理 j = 2 时，A 和 B 不同，next[2] 还是 0。"],
      ["ABA 的头尾都有 A", "处理 j = 3 时，最长相同首尾长度为 1，失配后可从模式下标 1 继续。"],
      ["ABAB 的头尾都有 AB", "处理 j = 4 时，最长相同首尾长度为 2，失配后回到模式下标 2。"]
    ].map(([title, detail], i) => {
      const current = cells(title, detail, i ? "data[j] 失配" : "next[0] = -1", pattern, i, { j: i, "next[j]": nextTable[i] }, { y: 32 });
      const table = cells("", "", "", nextTable.map((value, j) => j <= i ? value : null), i, {},
        { y: 72, prefix: "next", captions: false });
      current.nodes.push(...table.nodes);
      return current;
    }), "计算 next[4] 时，参与比较的是哪段？", ["ABAB", "ABABC"], 0, "只看下标 4 前面已经匹配的那一段。", "手算 ABABC 和 AAAA。再拿手算的 next 去对照 findKMP 的失配动画。"]);

  function grid(title, detail, focus, data, active, values) {
    return frame(title, detail, focus, data.flatMap((items, r) => items.map((value, c) =>
      node("m" + r + c, value, 22 + c * 28, 23 + r * 29, active.some(([a, b]) => a === r && b === c) ? "active" : "",
        "[" + r + "," + c + "]"))), [], values);
  }

  lesson("matrix", ["access", "构造、写入和读取矩阵", "同一套行列边界", "Matrix::Matrix / set / get", matrix, "Matrix::Matrix", [
    grid("构造 2 × 3 的矩阵", "先检查维度和 CAPACITY，再将六个合法元素初始为 0。", ["两个维度都要大于", "合法元素初值为 0"],
      [[0, 0, 0], [0, 0, 0]], [], { rows: 2, cols: 3 }),
    grid("用 set 在 [1, 2] 写入 9", "行列均合法。通过 index 对应一维 data[5]，写完返回 true。", "再通过 index 找到存储位置",
      [[0, 0, 0], [0, 0, 9]], [[1, 2]], { row: 1, col: 2, 返回: "true" }),
    grid("用 get 读取同一个位置", "get 复用同一个 index，所以读到的也是刚刚写入的 9。", "用同一个 index",
      [[0, 0, 0], [0, 0, 9]], [[1, 2]], { row: 1, col: 2, 返回: 9 }),
    grid("列号等于 cols 时越界", "尝试访问 [1, 3]。set 返回 false，get 按骨架约定抛 out_of_range。", ["越界返回 false", "越界抛 out_of_range"],
      [[0, 0, 0], [0, 0, 9]], [], { row: 1, col: 3 })
  ], "对 2 × 3 的矩阵，哪个坐标有效？", ["[1, 2]", "[2, 1]", "[1, 3]"], 0, "合法行号是 0、1，合法列号是 0、1、2。",
  "分别用非法维度、最后一行最后一列、负下标验证。", { through: "int Matrix::get" }]);

  const base = window.studyModel.chapters.find(chapter => chapter.id === "generalized-list").lessons[0].frames[0];
  const atomFrames = [
    ["先数外层的 1", "遇到原子贡献 1。沿 next 遇到子表时，先看它里面有几个原子。", ["a"], 1],
    ["沿 child 收集 2 和 3", "里面的两个原子分别贡献 1。子表节点本身没有原子值，别把包装节点算进去。", ["a", "c", "f"], 3],
    ["遇到空子表贡献 0", "空子表的 child 是 nullptr，最后总数仍为 3。", ["a", "c", "f"], 3]
  ].map(([title, explanation, reached, total]) => ({ ...base, title, explanation,
    focus: "区分原子、子表和 nullptr", values: { 原子数: total },
    nodes: base.nodes.map(item => ({ ...item, tone: reached.includes(item.id) ? "done" : "" })) }));
  lesson("generalized-list", ["count", "统计广义表原子", "区分原子和子表", "GeneralizedList::countAtoms", generalized, "int GeneralizedList::countAtoms",
    atomFrames, "空子表对原子总数贡献多少？", ["0", "1"], 0, "里面没有原子。只有 length 才会把这个子表算作外层的一项。", "对照 length 和 countAtoms，用 ((1, 2), (), 3) 验证输出。"]);

  const empty = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const oneEdge = [[0, 1, 0], [1, 0, 0], [0, 0, 0]];
  lesson("graph", ["edge", "建立邻接矩阵与加边", "无向图的对称关系", "Graph::Graph / addEdge", graph, "Graph::Graph", [
    grid("先建立三个顶点", "顶点编号从 0 开始。这里用 0 画 false，矩阵一开始没有边。", "初始每对顶点之间都没有边", empty, [], { size: 3 }),
    grid("添加 0 到 1 的边", "无向边可以从 0 到 1，也可以从 1 到 0。两个格子一起写成 true，图中记为 1。",
      "更新邻接矩阵", oneEdge, [[0, 1], [1, 0]], { from: 0, to: 1, 返回: "true" }),
    grid("反向再加也是重复边", "addEdge(1, 0) 检查到这条边已经存在，矩阵保持原样。自环和越界也返回 false。",
      "自环及重复边", oneEdge, [[1, 0]], { from: 1, to: 0, 返回: "false" })
  ], "addEdge(0, 2) 成功后哪两个格子变为 true？", ["[0, 2] 和 [2, 0]", "[0, 0] 和 [2, 2]"], 0,
  "写入的一对坐标以主对角线为界互换行列。", "试 size = 0、重复反向边、自环和越界顶点。", { through: "bool Graph::addEdge" }]);

  const searchData = [8, 3, 14, 3, 32];
  function scan(key) {
    const result = [];
    for (const [i, value] of searchData.entries()) {
      const found = value === key;
      result.push(cells("比较下标 " + i, found ? "这一格命中，立刻返回当前下标。" : "这一格的值是 " + value + "，继续找下一格。",
        "从下标 0 开始找", searchData, i, found ? { key, i, 返回: i } : { key, i }, { done: searchData.slice(0, i).map((_, j) => j) }));
      if (found) return result;
    }
    result.push(cells("扫描结束", "所有有效格都比过了，返回 -1。", "找不到返回", searchData, null, { key, 返回: -1 }));
    return result;
  }
  const hits = scan(3);
  lesson("search", ["linear", "顺序查找", "遇到第一个匹配就停", "linearSearch", search, "int linearSearch", hits,
    "数组 [8, 3, 14, 3, 32] 中找 3，返回什么？", ["1", "3"], 0, "按下标从小到大找，第一次命中在下标 1。",
    "验证重复值、空序列以及不在数组里的 key。", { scenarios: [{ label: "找 3 · 命中", frames: hits }, { label: "找 7 · 未命中", frames: scan(7) }] }]);

  const bucket = listFrame;
  const bucketItems = [["a", 7, 24], ["b", 12, 51], ["c", -3, 78]];
  lesson("search", ["hash-find", "计算桶号与查找", "只看对应的链", "HashTable::bucketIndex / contains", hash, "int HashTable::bucketIndex", [
    bucket("先算 key 的桶号", "CAPACITY 为 5。C++ 中 -3 % 5 得 -3，需要调整到合法桶号 2。", "key 可以是负数",
      bucketItems, [["buckets[2]", "a", 24]], { key: -3, 桶号: 2 }),
    bucket("先与桶内的 7 和 12 比较", "两者的桶号相同，值却不同。沿 next 继续向后找。", "对应链表中比较 data",
      bucketItems, [["当前", "b", 51]], { key: -3 }),
    bucket("找到 -3", "到第三个节点时 data 与 key 相等，contains 结束并返回 true。", "对应链表中比较 data",
      bucketItems, [["当前", "c", 78]], { 返回: "true" })
  ], "同一个桶里的节点，其 key 一定相等吗？", ["一定", "不一定"], 1, "7、12、-3 都对应桶 2。命中要比较 data。",
  "查 -3、12、17，记录在何处停止。", { through: "bool HashTable::contains" }]);

  lesson("search", ["hash-remove", "删除哈希表里的键", "桶首与链内删除", "HashTable::remove", hash, "bool HashTable::remove", [
    bucket("先找桶 2 里的 7", "要删的是桶的第一个节点。先保存这个节点和它的后继。", "删除桶的第一个节点",
      bucketItems, [["buckets[2]", "a", 24], ["待删节点", "a", 14, 85]], { key: 7 }),
    bucket("把桶入口移到 12，再释放 7", "桶头变了，仍能找到之后的 12 和 -3。", "删除桶的第一个节点",
      bucketItems.slice(1), [["buckets[2]", "b", 51]], { 返回: "true" }),
    bucket("若删除中间的 12", "从原链重新开始。保留桶头 7，改 7 的 next 指向 -3，再释放 12。", "其中间节点",
      [["a", 7, 24], ["c", -3, 78]], [["buckets[2]", "a", 24]], { 返回: "true" })
  ], "删除链中间的 12 要改哪一处？", ["桶入口", "前驱 7 的 next"], 1, "桶入口仍是 7，先跳过 12 再释放它。", "试删桶头、桶尾、不存在的键，再查询留下的键。"]);

  lesson("search", ["hash-lifetime", "初始化与释放哈希表", "逐桶管理单链表", "HashTable::HashTable / ~HashTable", hash, "HashTable::HashTable", [
    cells("每个桶从空链开始", "五个桶起初都应是 nullptr。这里只初始化指针，节点在插入时才创建。", "初始都为空",
      [null, null, null, null, null], null, { CAPACITY: 5 }),
    bucket("析构时从有节点的桶开始走", "若桶 2 有 7 → 12 → -3，先存好 7 的后继，再 delete 7。其余有元素的桶也要各走一遍。",
      "先想清用哪个指针", bucketItems, [["当前", "a", 24], ["下一个", "b", 51]], { 桶号: 2 }),
    bucket("用保存的后继继续", "释放 7 后，从 12 继续，直到该桶到达 nullptr。", "逐桶释放链表",
      bucketItems.slice(1), [["当前", "b", 51]], { 桶号: 2 })
  ], "要在什么时候读取待释放节点的 next？", ["delete 之前", "delete 之后"], 0, "释放后再解引用会访问已经失效的对象。",
  "画两个非空桶，列出所有节点各自释放一次的顺序。", { through: "HashTable::~HashTable" }]);

  lesson("sort", ["quick-recursion", "快速排序的递归", "基准两边分别处理", "quickSort / quickSortRange", sort, "void quickSortRange", [
    cells("先交给 [0, 3]", "入口收到 size = 4，从整个闭区间开始。空序列或单元素在入口结束。", "quickSortRange 的初始区间", [4, 1, 2, 3], [0, 1, 2, 3], { low: 0, high: 3 }),
    cells("分区后基准留在下标 2", "分区把 3 放到最终位置。左区间是 [0, 1]，右区间是 [3, 3]。", "分区后的两个递归范围", [1, 2, 3, 4], 2, { 基准下标: 2 }),
    cells("右区间只剩一项", "遇到 low == high 时不再分区。左区间按同样规则继续缩小，直到只剩一项或空区间。", "先写停止条件",
      [1, 2, 3, 4], 3, { low: 3, high: 3 })
  ], "分区返回 2 后，左区间的 high 是多少？", ["1", "2"], 0, "基准已经归位。左递归只处理基准之前的位置。",
  "用一种全相等的输入，画出每次闭区间缩短的位置。", { through: "void quickSort(" }]);

  lesson("sort", ["merge-recursion", "归并排序的递归", "先分开，再逐层合并", "mergeSort / mergeSortRange", sort, "void mergeSortRange", [
    cells("先准备临时数组", "size = 4，入口准备本轮排序需要的 temp，并把 [0, 3] 交给递归。", "临时数组的长度及释放位置",
      [4, 1, 2, 3], [0, 1, 2, 3], { low: 0, high: 3 }),
    cells("把 [0, 3] 分成两段", "mid = 1，左段为 [0, 1]，右段为 [2, 3]。递归直到每段只剩一项。", "分成两半",
      [4, 1, 2, 3], [0, 1], { low: 0, mid: 1, high: 3 }),
    cells("等两边各自排好，再合并", "左边合成 [1, 4]，右边合成 [2, 3]。接下来合并这两段，写回 [0, 3]。", "再调用 mergeRange",
      [1, 4, 2, 3], [1, 2], { mid: 1 }),
    cells("根区间合并完成", "结果写回原数组后，入口可以回收 temp。", "临时数组的长度及释放位置",
      [1, 2, 3, 4], null, { 结果: "已排序" })
  ], "对 [0, 4]，mid = 2 时右区间从哪开始？", ["2", "3"], 1, "下标 2 已经在左段内。右边从 mid + 1 开始。",
  "在纸上画出长度 5 的分割树，再观察临时数组怎样被不同层复用。", { through: "void mergeSort(" }]);
})();
