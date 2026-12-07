(() => {
  const { lesson, treeFrame } = window.studyLessonTools;
  const binary = "07_tree/BinaryTree.cpp";
  const bst = "07_tree/SearchTree.cpp";
  const heap = "07_tree/MinHeap.cpp";
  const data = [8, 3, 10, 1, 6, null, 14];

  function traversal(order, focus, explanations) {
    return order.map((value, index) => {
      const visited = order.slice(0, index);
      const tones = Object.fromEntries(visited.map(item => [item, "done"]));
      tones[value] = "active";
      return treeFrame("访问 " + value, explanations[index], focus, data, tones,
        { 输出: [...visited, value].join(" → ") });
    });
  }

  lesson("tree", ["preorder", "二叉树先序遍历", "根 → 左 → 右", "BinaryTree::preOrder", binary, "void BinaryTree::preOrder",
    traversal([8, 3, 1, 6, 10, 14], "输出 root 与递归", [
      "先在当前调用里输出根 8，再走左子树。",
      "进入左子树时，3 是这一轮调用的根，仍然先输出它。",
      "输出 1。两个孩子都是空指针，处理完就退回 3。",
      "轮到 3 的右孩子 6。完成后，8 的整个左子树就走完了。",
      "进入 8 的右子树，先输出 10。",
      "10 的左孩子为空。进入右孩子 14，输出后逐层返回。"
    ]), "整个遍历第一个输出的是谁？", ["1", "8", "14"], 1, "先序在展开左右子树前访问当前根。",
    "用一棵只有右孩子的树比较先序和后序。先写出空节点的停止条件。"]);

  lesson("tree", ["postorder", "二叉树后序遍历", "左 → 右 → 根", "BinaryTree::postOrder", binary, "void BinaryTree::postOrder",
    traversal([1, 6, 3, 14, 10, 8], "子树都完成后才处理根", [
      "8 和 3 都先等待子树。走到叶子 1，两个空孩子都处理完了，先输出 1。",
      "回到 3，左边走完，接着访问右孩子 6。",
      "3 的两个孩子都处理完，可以输出 3 并退回 8。",
      "进入右子树，10 先等右孩子 14 处理完成。",
      "14 已经输出，轮到 10。",
      "左右子树都完成。最后才访问整棵树的根 8。"
    ]), "整棵树最后访问哪个节点？", ["3", "10", "8"], 2, "只有左右子树都处理完，才轮到根 8。",
    "将输出换成释放自己拥有的节点，想想为什么两个孩子要先处理。"]);

  lesson("tree", ["level", "二叉树层序遍历", "队列从左往右推进", "BinaryTree::levelOrder", binary, "void BinaryTree::levelOrder",
    traversal([8, 3, 10, 1, 6, 14], "同一层从左往右", [
      "根先入队，然后取出 8 并访问。再按顺序把 3、10 放到队尾。",
      "取出 3。1 和 6 追加到队尾，排在 10 后面。",
      "10 先于 1 出队。它没有左孩子，只把 14 追加到末尾。",
      "取出下一层的第一个节点 1。它是叶子，队列里只剩 6 和 14。",
      "取出 6，无需追加任何孩子。",
      "访问 14 后队列变空，遍历结束。"
    ]).map((item, i) => ({ ...item, values: { ...item.values, 队列: ["[3, 10]", "[10, 1, 6]", "[1, 6, 14]", "[6, 14]", "[14]", "[]"][i] } })),
    "输出 3 后，下一项为什么是 10？", ["10 先进入队列", "10 比 1 大"], 0, "队列先取最早进入的项。1 和 6 刚追加到 10 后面。",
    "给空树、单节点以及左深右浅的树各写出一行预期结果。"]);

  lesson("tree", ["height", "计算二叉树高度", "递归返回子树高度", "BinaryTree::height", binary, "int BinaryTree::height", [
    treeFrame("从空孩子得到 0", "叶子 1 的两个孩子都为空，两个递归调用返回 0。", "空树高度为 0", [8, 3, 10, 1],
      { 1: "active" }, { left: 0, right: 0 }),
    treeFrame("从 1 的调用返回 1", "叶子自身算一层。接下来 3 会用左边的 1 和右边的 0 计算。", "哪一个决定", [8, 3, 10, 1],
      { 1: "done", 3: "active" }, { left: 1, right: 0, 高度: 2 }),
    treeFrame("根取两边较大的高度，再加一层", "根 8 的左子树高 2，右子树高 1。整棵树高 3。", "哪一个决定", [8, 3, 10, 1],
      { 3: "done", 10: "done", 8: "active" }, { left: 2, right: 1, 高度: 3 })
  ], "一棵只有根的树高度是多少？", ["0", "1"], 1, "两边都是空树，再算上根自身的一层。", "试空树、一条长链、平衡树。"]);

  const locate = [
    treeFrame("从 root 的 8 开始找 6", "6 小于 8，去左子树继续比较。", "每次比较只选一棵子树",
      data, { 8: "active" }, { value: 6 }),
    treeFrame("6 大于 3，走右边", "沿比较结果走，不需要查看 3 左边的 1。", "每次比较只选一棵子树",
      data, { 3: "active" }, { value: 6 }),
    treeFrame("遇到相同值，查找成功", "当前节点保存 6，返回 true。", "每次比较只选一棵子树",
      data, { 6: "done" }, { 返回: "true" })
  ];
  const missing = [
    treeFrame("找 11 时先向右走", "11 大于 8，进入右子树。到了 10 仍然向右。", "每次比较只选一棵子树",
      data, { 10: "active" }, { value: 11 }),
    treeFrame("在 14 处转向空左孩子", "11 小于 14，14 的左指针为空。走到 nullptr，返回 false。", "走到 nullptr",
      data, { 14: "warn" }, { 返回: "false" })
  ];
  lesson("tree", ["bst-contains", "搜索树查找", "沿一个分支查找", "SearchTree::contains", bst, "bool SearchTree::contains", locate,
    "在当前节点比较后，最多继续找几棵子树？", ["一棵", "两棵"], 0, "树的大小关系排除了另一边。",
    "试空树、查到根、命中叶子和查到空链接。",
    { scenarios: [{ label: "找 6 · 命中", frames: locate }, { label: "找 11 · 未命中", frames: missing }] }]);

  const leaf = [
    treeFrame("找到叶子 1", "沿根到 3 再到 1。1 没有孩子，保存它之前先看哪条链接指着它。", "删除叶子",
      data, { 1: "warn" }, { value: 1 }),
    treeFrame("把 3 的左链接置空", "原叶子从树上摘掉，释放它，其他节点保持原位。", "删除叶子",
      [8, 3, 10, null, 6, null, 14], { 3: "active" }, { 返回: "true" })
  ];
  const single = [
    treeFrame("找到只有右孩子的 10", "旧节点要删，14 需要留在树上。先把父节点的右链接接到 14。", "单孩子",
      data, { 10: "warn", 14: "active" }, { value: 10 }),
    treeFrame("14 接到根的右侧", "新链接接好以后再释放 10。14 仍然比根 8 大。", "单孩子",
      [8, 3, 14, 1, 6], { 14: "done" }, { 返回: "true" })
  ];
  const double = [
    treeFrame("删除有两个孩子的根 8", "一种做法是选右子树的最小值作替代。这里右子树的最小值是 10。", "双孩子",
      data, { 8: "warn", 10: "active" }, { value: 8 }),
    treeFrame("用 10 替代根，移除原位置的 10", "左子树仍全部小于 10，原位置的 10 有右孩子 14，让它接回到右侧。", "双孩子",
      [10, 3, 14, 1, 6], { 10: "done", 14: "active" }, { 返回: "true" })
  ];
  lesson("tree", ["bst-remove", "搜索树删除", "三种孩子数量", "SearchTree::remove", bst, "bool SearchTree::remove", leaf,
    "删除只有一个孩子的节点，要把孩子接到哪里？", ["接到原先指向被删节点的链接", "一并删除孩子"], 0,
    "接回那个入口后，原来继续向下搜索的路径就不会断。",
    "分别试删叶子、一个孩子、两个孩子和空树，再单独用仅一个节点的树试删根。",
    { scenarios: [{ label: "叶子", frames: leaf }, { label: "一个孩子", frames: single }, { label: "两个孩子 · 删根", frames: double }] }]);

  lesson("tree", ["bst-lifetime", "构造与释放搜索树", "root 与后序释放", "SearchTree::SearchTree / ~SearchTree", bst, "SearchTree::SearchTree", [
    treeFrame("root 从 nullptr 开始", "空树没有节点。insert 第一次找到的空链接就是 root。", "初始化空树", [], {}, { root: "nullptr" }),
    treeFrame("析构先释放孩子", "用三节点树示意。先处理 3 和 10，根还保留着子树的入口。", "复习后序遍历", [8, 3, 10], { 3: "warn", 10: "warn" }, { 顺序: "3 → 10" }),
    treeFrame("最后释放根", "两个孩子都处理完后再释放 8，不再解引用它。", "复习后序遍历", [8], { 8: "warn" }, { 顺序: "3 → 10 → 8" }),
    treeFrame("整棵树释放完毕", "每个由树申请的节点都要恰好释放一次。空树直接结束。", "释放自己拥有的节点", [], {}, { 尚有节点: 0 })
  ], "可以先释放 8，然后再通过 8 找它的孩子吗？", ["可以", "不可以"], 1, "释放后，原来的地址已不能再用来读取孩子。",
  "用空树和两层树画出析构顺序。", { through: "SearchTree::~SearchTree" }]);

  lesson("tree", ["heap-api", "小顶堆构造、入堆与读取", "先写末尾，再读堆顶", "MinHeap::MinHeap / push / peek", heap, "MinHeap::MinHeap", [
    treeFrame("初始化空堆", "size 是有效元素个数，一开始为 0。空堆 peek 应返回 false 并保留参数。", "初始化有效元素个数",
      [], {}, { size: 0 }),
    treeFrame("把新值 1 放在末尾", "示意当前堆已有 2、5、4。新值先占下标 3，接下来才向上修复。", "新元素先占哪个位置",
      [2, 5, 4, 1], { 1: "active" }, { size: 4, pos: 3 }),
    treeFrame("修复后 peek 读取根", "上浮后小值 1 到了下标 0。peek 通过引用写回 value，堆里仍有四个元素。", "最小值在哪个下标",
      [1, 2, 4, 5], { 1: "done" }, { size: 4, value: 1, 返回: "true" })
  ], "peek 成功后，有效元素数量会减少吗？", ["会", "不会"], 1, "peek 只读取。pop 才会取走元素。",
  "试空堆、一个值、直到 CAPACITY 填满。", { through: "bool MinHeap::peek" }]);

  const heapPop = [
    treeFrame("先记住旧堆顶 1", "成功 pop 要把最小值通过 value 带回调用者。树最后一个值是 9。", "用哪一个元素补空位",
      [1, 4, 2, 8, 5, 9], { 1: "warn", 9: "active" }, { size: 6 }),
    treeFrame("用 9 补根，缩短有效区", "由末尾补上堆顶以保持完全二叉树形状。现在有两个孩子，需要选更小的 2。", "跟哪个孩子交换",
      [9, 4, 2, 8, 5], { 9: "warn", 2: "active" }, { size: 5, pos: 0, value: 1 }),
    treeFrame("交换 9 与更小的孩子 2", "9 到了下标 2。它没有孩子，下沉结束。", "左右孩子可能只存在一个",
      [2, 4, 9, 8, 5], { 2: "done", 9: "active" }, { size: 5, pos: 2, value: 1 })
  ];
  const heapSingle = [
    treeFrame("只剩堆顶 1", "保存值以后，待删除的这一项也是数组最后一项。", "单元素时",
      [1], { 1: "active" }, { size: 1 }),
    treeFrame("有效区变为空", "size 变成 0，不再调用 siftDown。value 得到 1。", "单元素时",
      [], {}, { size: 0, value: 1, 返回: "true" })
  ];
  lesson("tree", ["heap-pop", "小顶堆出堆与下沉", "补根，再修复局部关系", "MinHeap::pop / siftDown", heap, "bool MinHeap::pop", heapPop,
    "两个孩子都存在时，应该先和谁比较？", ["较小的孩子", "较大的孩子"], 0,
    "父节点需要不大于两个孩子。先选较小孩子才能保证交换后的新父满足这个关系。",
    "加一个只剩左孩子的局部例子，再单独测试空堆保持 value。",
    { through: "void MinHeap::siftDown", scenarios: [{ label: "从多元素堆取出", frames: heapPop }, { label: "只剩一个元素", frames: heapSingle }] }]);
})();
