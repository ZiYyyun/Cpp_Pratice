(() => {
  const { chapters, edge } = window.studyModel;
  const { lesson, cells, listFrame } = window.studyLessonTools;
  const lists = "02_linear_list/";
  const stacks = "03_stack_queue/";
  const array = lists + "sequential_list/Dynamic_arr.cpp";
  const arrayHeader = lists + "sequential_list/Dynamic_arr.hpp";
  const list = lists + "linked_list/List.cpp";
  const stack = stacks + "Stack.cpp";
  const queue = stacks + "Queue.cpp";
  const circular = stacks + "Circular_Queue.h";
  const circleDraft = stacks + "Circular_Queue.cpp";

  const walk = chapters[0].lessons.find(item => item.id === "walk");
  const data = [10, 20, 30, 40, 50];
  function walkFrames(size) {
    const result = [cells("从 i = 0 开始", "p 指向第一格。size 决定这次最多读到哪里。点一个有效格，可以直接看那一轮。",
      "for(size_t", data, null, { i: 0, size, 输出: "—" }, { done: [], marker: size ? ["i", 0] : null })];
    for (let i = 0; i < size; i++) {
      result.push(cells("读第 " + i + " 格", "p + i 到达下标 " + i + "，本轮输出 " + data[i] + "。原来的 p 留在第一格。",
        "cout << *(p + i)", data, i, { i, size, 输出: data.slice(0, i + 1).join(" → ") },
        { done: data.slice(0, i).map((_, j) => j), marker: ["p + i", i] }));
    }
    result.push(cells("i == size，循环停下", size ? "现在 i < size 为假，循环体不再执行。" : "第一次检查就是 0 < 0，连第一格都不会读取。",
      "for(size_t", data, null, { i: size, size, 输出: size ? data.slice(0, size).join(" → ") : "—" },
      { done: data.slice(0, size).map((_, i) => i) }));
    for (const current of result) {
      current.nodes = current.nodes.map((item, i) => i < size ? { ...item, step: i + 1, label: "查看 i = " + i + "，值 " + item.text } : item);
    }
    return result;
  }
  walk.scenarios = [5, 3, 0].map(size => ({ label: "size = " + size, frames: walkFrames(size) }));
  walk.frames = walk.scenarios[0].frames;
  walk.question = "在 size = 5 的用例里，最后一次循环体使用的 i 是多少？";

  function arr(title, detail, focus, data, size, active, values = {}, options = {}) {
    const full = Array.from({ length: 10 }, (_, i) => data[i] ?? null);
    const current = cells(title, detail, focus, full, active, { size, ...values }, { start: 5, end: 95, ...options });
    for (let i = size; i < data.length; i++) {
      if (i !== active) current.nodes[i].tone = "muted";
    }
    return current;
  }

  lesson("lists", ["array-start", "初始化顺序表", "容量与有效长度", "MyArray::MyArray", array, "MyArray::MyArray", [
    arr("先分出十格容量", "成员 arr 有十个位置。刚构造时先别读这些格子，里面没有已写入的有效元素。", "MyArray::MyArray", [], "—", null),
    arr("size 从 0 开始", "size = 0 表示有效区是空的。第一次 pushBack 可以从下标 0 写起。", "size = 0", [], 0, 0)
  ], "刚构造的表里有多少个有效元素？", ["0", "10"], 0, "容量是 10，有效长度由 size 决定。", "构造 MyArray 后先 print，再 pushBack 一项并 print，数一数两次输出。"]);

  lesson("lists", ["array-insert", "顺序表插入", "从右向左腾出空位", "MyArray::insert", array, "void MyArray::insert", [
    arr("先检查 pos 与剩余容量", "在 [10, 20, 30] 的下标 1 插入 99。当前 insert 是空函数，图里演示要实现的状态变化。", "void MyArray::insert", [10, 20, 30], 3, 3, { pos: 1, value: 99 }),
    arr("先把 30 搬到右边", "先保存右端的 30，才有余地搬 20。若从 20 开始搬，会把原来的 30 覆盖。", "void MyArray::insert", [10, 20, 30, 30], 3, 3, { "移动": "2 → 3" }),
    arr("再把 20 向右移一格", "下标 2 可以被覆盖了。把 20 搬过去，下标 1 便腾出来。", "void MyArray::insert", [10, 20, 20, 30], 3, 2, { "移动": "1 → 2" }),
    arr("写入 99，再增加 size", "有效区变为 [10, 99, 20, 30]。同样的规则也允许 pos == size，那时无需挪动任何旧元素。", "void MyArray::insert", [10, 99, 20, 30], 4, 1, { pos: 1 })
  ], "给中间位置腾空时，先搬哪一个？", ["20", "30"], 1, "先搬最右端的 30，可以保护还没被读取的值。", "实现后试 pos = 0、pos = size、满表和负下标。检查失败时长度和值是否保持原样。", { mode: "practice" }]);

  lesson("lists", ["array-remove", "顺序表删除", "从左向右补上空位", "MyArray::remove", arrayHeader, "class MyArray", [
    arr("定位到下标 1", "删除 [10, 20, 30, 40] 中的 20。这个函数目前只有声明，先画出目标行为。", "void remove", [10, 20, 30, 40], 4, 1, { pos: 1 }),
    arr("右边的 30 和 40 依次补位", "先用 30 覆盖下标 1，再用 40 覆盖下标 2。此时最后一个 40 还是旧的存储值。", "void remove", [10, 30, 40, 40], 4, 2, { "移动": "2 → 1，3 → 2" }),
    arr("缩小有效区", "size 减为 3。灰掉的一格在有效区之外，遍历时不会再读取它。", "int size", [10, 30, 40, 40], 3, 2)
  ], "删除最后一项，还需要移动几个元素？", ["0", "1"], 0, "删除位置后面没有元素，直接缩短有效区就可以。", "先试删第一项、最后一项，再给空表和 pos == size 定下失败处理方式。", { mode: "practice" }]);

  lesson("lists", ["array-get", "顺序表读取", "先检查有效下标", "MyArray::get", arrayHeader, "class MyArray", [
    arr("读有效区里的最后一格", "size = 3 时，get(2) 对应 30。当前只有函数声明，边界策略由你实现。", "int get", [10, 20, 30], 3, 2, { pos: 2 }),
    arr("直接读 arr[pos]", "下标有效时直接读这一格，所以取值不需要挪动元素或扫描整个表。", ["int get", "int arr[10]"], [10, 20, 30], 3, 2, { 返回: 30 }),
    arr("pos == size 时越界", "下标 3 落在物理数组内，但已经离开有效区。先定义失败时怎样报告，再决定读取。", ["int get", "int size"], [10, 20, 30], 3, 3, { pos: 3, 状态: "无有效元素" })
  ], "size = 3 时，最大的有效下标是？", ["2", "3", "9"], 0, "有效下标从 0 到 size - 1。", "为 get 写出合法范围与失败规则，试 pos = -1、0、size - 1、size。", { mode: "practice" }]);

  lesson("lists", ["array-pop", "顺序表尾删", "改变有效长度", "MyArray::popBack", array, "void MyArray::popBack", [
    arr("先检查还有没有元素", "size = 3 通过检查，尾元素是 arr[2]。", "if (size > 0)", [10, 20, 30], 3, 2),
    arr("执行 size--", "内存中的 30 仍然在原处，但已经离开有效区。下次 pushBack 会覆盖这一格。", "size--", [10, 20, 30], 2, null),
    arr("空表时不减少", "换成空表时，size > 0 为假，长度保持 0。", "if (size > 0)", [], 0, null)
  ], "尾删后，代码有没有把旧格写成 0？", ["有", "没有"], 1, "这段代码只减少 size，旧格不再被视为表的一部分。", "对只有一项的表连续 popBack 两次，再插入新值。"]);

  lesson("lists", ["array-print", "打印顺序表", "遍历有效区", "MyArray::print", array, "void MyArray::print", [
    ...[10, 20, 30].map((value, i) => arr("打印 arr[" + i + "]", "循环读取有效区的当前一格。本轮打印 " + value + "。",
      "std::cout << arr[i]", [10, 20, 30, 99], 3, i, { i, 输出: [10, 20, 30].slice(0, i + 1).join(" → ") })),
    arr("i 到 size 就退出", "99 可能是尾删留下的旧值，只要下标在有效区外，就不会输出。", "i < size", [10, 20, 30, 99], 3, null, { i: 3 })
  ], "灰掉的 99 会出现在输出里吗？", ["会", "不会"], 1, "循环条件是 i < size。", "构造后打印一次。插入两项、尾删一项之后再打印，比较输出。"]);

  const linked = listFrame;
  const oldList = [["a", 10, 23], ["b", 20, 51], ["c", 30, 79]];
  const head = [["head", "a", 23]];
  const removeNormal = [
    linked("先停在目标的前一个节点", "删 pos = 1。p 从 head 出发，这次循环不用走，p->next 正好是 20。", "Node* p = head", oldList, [["p", "a", 23]], { pos: 1, length: 3 }),
    linked("用 temp 先保存 20", "等会儿要改 next。现在保存旧目标的地址，改完之后还能 delete 它。", "Node* temp = p->next",
      oldList, [["p", "a", 23], ["temp", "b", 51]], { temp: 20, length: 3 }),
    linked("让 10 直接连到 30", "p->next 跳过 20。temp 仍指着旧节点，旧节点自己的 next 也还在。", "p->next = p->next->next",
      [["a", 10, 23], ["b", 20, 51, "warn", 75], ["c", 30, 79]], [["temp", "b", 51, 39]], { "p->next": 30 }, [["a", "c", "active"], ["b", "c"]]),
    linked("删掉旧节点并减少 length", "delete temp 后不要再解引用 temp。链上只剩 10 → 30。", ["delete temp", "length--"],
      [["a", 10, 23], ["c", 30, 79]], head, { length: 2 })
  ];
  const removeHead = [
    linked("先用 temp 保存头节点", "pos = 0 走单独分支，旧入口还指着 10。", "Node* temp = head", oldList,
      [...head, ["temp", "a", 10, 83]], { pos: 0, length: 3 }),
    linked("head 越过旧头", "head = head->next 后，20 成为新头。temp 继续保留 10 的地址。", "head = head->next", oldList,
      [["head", "b", 51], ["temp", "a", 23, 83]], { head: 20 }),
    linked("释放原来的头", "delete temp 后，链从 20 开始。最后 length 减 1。", ["delete temp", "length--"], oldList.slice(1),
      [["head", "b", 51]], { length: 2 })
  ];
  lesson("lists", ["list-remove", "单链表删除", "保存、改链、释放", "List::removeElem", list, "void List::removeElem", removeNormal,
    "为什么改 next 前要保存 temp？", ["保留旧节点地址", "让新节点向前移动"], 0, "改链后，从 head 已经找不到要释放的那个节点。",
    "对照两条分支，再用单节点模拟删除。当前代码假设 pos 有效，自己补边界前先想空链会在哪里出错。",
    { scenarios: [{ label: "删除中间", frames: removeNormal }, { label: "删除表头", frames: removeHead }] }]);

  lesson("lists", ["list-walk", "单链表遍历", "p 沿 next 找下一项", "List::ListallElem", list, "void List::ListallElem", [
    ...oldList.map(([id, value, x], i) => linked("访问 " + value, "先读取 p->data，再让 p 指向下一项。传入的 head 保持在起点。",
      ["p->data", "p = p->next"], oldList, [["p", id, x]], { 输出: [10, 20, 30].slice(0, i + 1).join(" → ") })),
    linked("p 到达 nullptr", "末节点的 next 是 nullptr。while 条件为假，遍历结束。", "p != nullptr", oldList,
      [["p", null, 86]], { p: "nullptr" })
  ], "循环里前进的是哪个变量？", ["head", "p"], 1, "p 是当前游标。函数参数 head 保持原值。", "用空链、一个节点和三个节点手算输出。当前 Node 是私有类型，准备链时可在类内部练这个函数。"]);

  lesson("lists", ["list-start", "初始化单链表", "空链的入口", "List::List", list, "List::List", [
    linked("head 从 nullptr 开始", "这个实现的 head 直接指向首个实际节点。还没有节点时给它赋 nullptr。", "head = nullptr",
      [["nil", "nullptr", 56, "muted"]], [["head", "nil", 32]], { head: "nullptr" }),
    linked("length 也设为 0", "两个成员一起描述空链。后续头插会先改入口，再增加长度。", "length = 0",
      [["nil", "nullptr", 56, "muted"]], [["head", "nil", 32]], { head: "nullptr", length: 0 })
  ], "构造函数需要先 new 一个头节点吗？", ["需要", "当前实现不需要"], 1, "这里的 head 会直接指向首个实际节点。", "读 insertElem 的 pos == 0 分支，画出第一次头插后这两个成员的值。"]);

  const stackItems = [["a", 30, 26], ["b", 20, 50], ["c", 10, 74]];
  const pop = [
    linked("先检查 empty()", "top 指向 30，可以弹出。temp 保留旧 top 的地址。", ["if (empty()) return", "Node* temp = top"],
      stackItems, [["top", "a", 26], ["temp", "a", 12, 84]], { size: 3 }),
    linked("让 top 指向 20", "top->next 是旧栈顶下面的节点。更新 top 后，仍需要释放 temp 指向的 30。", "top = top->next",
      stackItems, [["top", "b", 50], ["temp", "a", 26, 84]], { top: 20 }),
    linked("释放 30，更新 size", "delete temp 之后，20 是新的栈顶。size 从 3 减为 2。", ["delete temp", "size--"],
      stackItems.slice(1), [["top", "b", 50]], { size: 2 })
  ];
  const emptyPop = [
    linked("top 是 nullptr", "空栈调用 pop，empty() 返回 true。", "if (empty()) return",
      [["nil", "nullptr", 53, "muted"]], [["top", "nil", 35]], { size: 0 }),
    linked("直接从函数返回", "没有节点可访问，也没有任何成员需要减少。", "if (empty()) return",
      [["nil", "nullptr", 53, "muted"]], [["top", "nil", 35]], { size: 0, 结果: "提前返回" })
  ];
  lesson("stack-queue", ["stack-pop", "链栈出栈", "弹出旧 top", "Stack::pop", stack, "void Stack::pop", pop,
    "为什么先移 top 再 delete temp？", ["还需要读取旧 top 的 next", "delete 会自动移动 top"], 0,
    "释放旧节点前先读取它的 next，才能接回剩余栈。", "用三个值验证后进先出，再用空栈走提前返回分支。",
    { scenarios: [{ label: "三个节点", frames: pop }, { label: "空栈", frames: emptyPop }] }]);

  const peek = [
    linked("确认栈里还有值", "empty() 检查 top 是否为空。这里 top 指向 30，可以读取。", "if (empty()) return false",
      stackItems, [["top", "a", 26]], { size: 3, value: -1 }),
    linked("通过引用写回 value", "value = top->data 把 30 写回调用者的变量。节点没有被移除。", "value = top->data",
      stackItems, [["top", "a", 26]], { size: 3, value: 30 }),
    linked("返回 true", "调用者用返回值判断是否读成功。top 和 size 都没动。", "return true", stackItems, [["top", "a", 26]], { 返回: "true", value: 30 })
  ];
  const emptyPeek = [
    linked("empty() 准备返回 true", "top 为 nullptr。传给 peek 的 value 起初等于 -1。", "return top == nullptr",
      [["nil", "nullptr", 53, "muted"]], [["top", "nil", 35]], { size: 0, value: -1 }),
    linked("peek 返回 false", "没有执行写回那一行，调用者的 value 保持 -1。", "if (empty()) return false",
      [["nil", "nullptr", 53, "muted"]], [["top", "nil", 35]], { 返回: "false", value: -1 })
  ];
  lesson("stack-queue", ["stack-peek", "读栈顶与判空", "引用参数和返回值", "Stack::peek / empty", stack, "bool Stack::peek", peek,
    "空栈调用 peek，传入的 value 会变吗？", ["变成 0", "保持原值"], 1, "提前返回 false，跳过了 value 的赋值。",
    "连续 peek 两次，再 pop。用同一个输出变量对照成功和失败两条路径。",
    { through: "bool Stack::empty", scenarios: [{ label: "非空栈", frames: peek }, { label: "空栈", frames: emptyPeek }] }]);

  lesson("stack-queue", ["stack-start", "初始化栈", "空栈的 top 和 size", "Stack::Stack", stack, "Stack::Stack", [
    linked("top 指向 nullptr", "刚构造时还没有可取出的节点。", "top = nullptr", [["nil", "nullptr", 56, "muted"]], [["top", "nil", 36]], { top: "nullptr" }),
    linked("size 从 0 开始", "此时调用 empty 得 true，第一次 push 会把新节点的 next 接到 nullptr。", "size = 0",
      [["nil", "nullptr", 56, "muted"]], [["top", "nil", 36]], { size: 0 })
  ], "第一次 push 后，新节点的 next 是？", ["自己", "nullptr"], 1, "它接住的是构造后为 nullptr 的旧 top。", "手算构造、push(8)、pop() 前后 top 的变化。"]);

  const queueItems = [["a", 10, 23], ["b", 20, 50], ["c", 30, 77]];
  const nonemptyEnqueue = [
    linked("创建新节点 30", "node->next = nullptr，准备让 30 当新的队尾。它还没连进队列。", ["node->data = value", "node->next = nullptr"],
      queueItems.map(item => item[0] === "c" ? [...item, "active"] : item),
      [["front", "a", 23], ["rear", "b", 50]], { size: 2 }, [["a", "b"]]),
    linked("旧队尾接上 30", "先让 rear->next 指向 node，原链有了通往新节点的路。", "rear->next = node", queueItems,
      [["front", "a", 23], ["rear", "b", 50]], { "rear->next": 30 }),
    linked("更新入口 rear", "rear = node 后，新队尾是 30。队首仍是 10，最后 size++。", ["rear = node", "size++"], queueItems,
      [["front", "a", 23], ["rear", "c", 77]], { size: 3 })
  ];
  const emptyEnqueue = [
    linked("size 为 0", "刚创建的队列只有两个空指针。创建 node 后进入空队列分支。", "if (size == 0)",
      [["nil", "nullptr", 50, "muted"], ["c", 30, 80, "active"]], [["front", "nil", 24], ["rear", "nil", 68]], { size: 0 }, []),
    linked("front 和 rear 指向同一个节点", "首个节点既是队首也是队尾。size++ 后队列里只有它。", ["front = rear = node", "size++"],
      [["c", 30, 50, "done"]], [["front", "c", 29], ["rear", "c", 70]], { size: 1 })
  ];
  lesson("stack-queue", ["queue-enqueue", "链队列入队", "旧队尾与新队尾", "Queue::enqueue", queue, "void Queue::enqueue", nonemptyEnqueue,
    "空链队列第一次入队，哪些指针要指向新节点？", ["只有 rear", "front 和 rear"], 1, "这一个节点同时是第一个和最后一个。",
    "从空队列开始入队两次。画出第一次入队与第二次入队各改了哪几根指针。",
    { scenarios: [{ label: "非空队列", frames: nonemptyEnqueue }, { label: "空队列", frames: emptyEnqueue }] }]);

  lesson("stack-queue", ["queue-start", "初始化链队列", "两个空入口", "Queue::Queue", queue, "Queue::Queue", [
    linked("front 和 rear 都为空", "赋值从右往左，front 先接到 nullptr，rear 随后接到同一个值。", "rear = front = nullptr",
      [["nil", "nullptr", 50, "muted"]], [["front", "nil", 24], ["rear", "nil", 76]], { front: "nullptr", rear: "nullptr" }),
    linked("size 从 0 开始", "下一次 enqueue 会进入 size == 0 的分支。", "size = 0", [["nil", "nullptr", 50, "muted"]],
      [["front", "nil", 24], ["rear", "nil", 76]], { size: 0 })
  ], "构造结束后 size 等于多少？", ["0", "1"], 0, "还没有节点入队。", "刚构造就 dequeue，再 enqueue 一个值，按源码逐句检查会进入的分支。"]);

  const dequeue = chapters[2].lessons.find(item => item.id === "queue");
  const dequeueMany = [
    linked("先留住旧队首 10", "node 保存 front。rear 还指着队尾 30。", "Node* node = front",
      queueItems, [["front", "a", 23], ["rear", "c", 77]], { size: 3 }),
    linked("front 前移到 20", "20 还在队列里，front 并非 nullptr。跳过置空 rear 的语句。", ["front = front->next", "if (front == nullptr) rear"],
      queueItems, [["front", "b", 50], ["rear", "c", 77], ["node", "a", 23, 86]], { front: 20, rear: 30 }),
    linked("释放 10，队尾保持 30", "delete node 后 size 减一。剩余值仍按 20、30 的顺序出队。", ["delete node", "size--"],
      queueItems.slice(1), [["front", "b", 50], ["rear", "c", 77]], { size: 2 })
  ];
  const dequeueEmpty = [
    linked("front 已经为空", "空队列通过 front == nullptr 检查。下面的取值、移动和释放都不执行。", "if (front == nullptr) return",
      [["nil", "nullptr", 50, "muted"]], [["front", "nil", 24], ["rear", "nil", 76]], { size: 0 }),
    linked("直接返回", "空队列的 front 和 rear 都保持 nullptr，size 仍为 0。", "if (front == nullptr) return",
      [["nil", "nullptr", 50, "muted"]], [["front", "nil", 24], ["rear", "nil", 76]], { 结果: "提前返回" })
  ];
  dequeue.scenarios = [
    { label: "只剩一个节点", frames: dequeue.frames },
    { label: "多个节点", frames: dequeueMany },
    { label: "空队列", frames: dequeueEmpty }
  ];

  const circularOriginal = chapters[2].lessons.find(item => item.id === "circular");
  const ring = circularOriginal.frames;
  const ringEnqueue = [ring[0], ring[1], { ...ring[1], title: "再入队时拒绝写入", explanation: "现在五格都有效。按目标规则返回 false，front、rear 和 size 保持原样。",
    focus: "bool Circular_enqueue", values: { ...ring[1].values, 返回: "false" } }];
  const emptyRing = {
    ...ring[0], nodes: ring[0].nodes.map(item => item.id.startsWith("c") ? { ...item, text: "·", tone: "empty" } : item),
    edges: [edge("front", "c0", "active"), edge("rear", "c0", "active")], values: { front: 0, rear: 0, size: 0 }
  };
  const circularMode = { mode: "draft", extraSource: circleDraft };
  lesson("stack-queue", ["circular-start", "初始化循环队列", "起点相同，元素数为零", "Circular_Queue::Circular_Queue", circular, "class Circular_Queue", [
    { ...emptyRing, title: "front 和 rear 都从 0 开始", explanation: "草稿里构造函数只有声明。图中给出空队列的初始状态，下一次写在下标 0。", focus: "Circular_Queue();" },
    { ...emptyRing, title: "用 size 表示空队列", explanation: "此时 front == rear。后面装满一圈时也可能相等，size 才能区分这两种状态。", focus: "int size" }
  ], "初始化后用哪个值确认队列为空？", ["size == 0", "rear == CAPACITY"], 0,
  "两个下标相等时也可能是装满。size 为 0 才表示没有有效项。", "先只补构造函数，把三个成员的起始状态写出来。", circularMode]);

  lesson("stack-queue", ["circular-enqueue", "循环队列入队", "写入后让 rear 绕回", "Circular_Queue::Circular_enqueue", circular, "class Circular_Queue",
    ringEnqueue, "rear 的回绕要对谁取模？", ["当前 size", "固定 CAPACITY"], 1,
    "rear 在固定的五格之间转动，size 只记录已经用了几格。", "对照 .cpp 草稿，检查函数名、判满、取模和 size++。", circularMode]);

  const ringDequeue = [ring[1], ring[2]];
  const ringEmptyDequeue = [
    { ...emptyRing, title: "下标相等且 size = 0", explanation: "缓冲区没有可取元素。front 目前也指向下标 0。", focus: "int size" },
    { ...emptyRing, title: "返回 false 并保留状态", explanation: "空队列直接返回。下一次正常入队仍然从 rear = 0 写入。", focus: "bool Circular_dequeue",
      values: { ...emptyRing.values, 返回: "false" } }
  ];
  lesson("stack-queue", ["circular-dequeue", "循环队列出队", "移动 front，减少 size", "Circular_Queue::Circular_dequeue", circular, "class Circular_Queue",
    ringDequeue, "从满队列出队后，哪个下标保持原样？", ["front", "rear"], 1,
    "front 越过旧队首。rear 继续指向下一次写入的位置。", "对照 .cpp 草稿，检查出队时移动的是哪个下标、递减的是哪个成员。",
    { ...circularMode, scenarios: [{ label: "从满队列出队", frames: ringDequeue }, { label: "从空队列出队", frames: ringEmptyDequeue }] }]);
})();
