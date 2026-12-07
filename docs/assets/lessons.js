(() => {
  const node = (id, text, x, y, tone = "", caption = "") => ({ id, text, x, y, tone, caption });
  const edge = (from, to, tone = "", arrow = true) => ({ from, to, tone, arrow });
  const frame = (title, explanation, focus, nodes, edges = [], values = {}) =>
    ({ title, explanation, focus, nodes, edges, values });

  function row(values, options = {}) {
    const { y = 56, prefix = "cell", start = 9, end = 91, tones = {}, index = true } = options;
    const spacing = (end - start) / Math.max(values.length - 1, 1);
    return values.map((value, i) => node(
      prefix + i, value === null ? "·" : value, start + spacing * i, y,
      tones[i] || (value === null ? "empty" : ""), index ? "[" + i + "]" : ""
    ));
  }

  function chain(values, y = 57, tone = {}) {
    const nodes = values.map((value, i) => node("n" + value, value, 22 + 23 * i, y, tone[value]));
    const edges = nodes.slice(1).map((item, i) => edge(nodes[i].id, item.id));
    return { nodes, edges };
  }

  function pointerFrame(title, explanation, focus, target, values) {
    const cells = row([10, 20, 30, 40, 50], { tones: { [target]: "active" } });
    const marker = node("p", "p", cells[1].x, 21, "pointer");
    const links = [edge("p", "cell1", "active")];
    if (target !== 1) {
      cells[1].tone = "origin";
      cells.push(node("expr", "p + " + (target - 1), cells[target].x, 21, "pointer"));
      links.push(edge("expr", "cell" + target, "active"));
    }
    return frame(title, explanation, focus, [...cells, marker], links, values);
  }

  function arrayFrame(title, explanation, focus, contents, size, active, values = {}) {
    const data = Array.from({ length: 10 }, (_, i) => contents[i] ?? null);
    const cells = row(data, { start: 5, end: 95, tones: Object.fromEntries(
      data.map((value, i) => [i, i === active ? "active" : i >= size ? (value === null ? "empty" : "muted") : ""])
    ) });
    return frame(title, explanation, focus, cells, [], { size, ...values });
  }

  const linear = "02_linear_list/";
  const queues = "03_stack_queue/";
  const chapters = [
    {
      id: "pointers", number: "01", title: "指针与数组", formula: "*(p + 1)",
      intro: "先画出 p 指着哪一格，再读星号。沿着同一组数组走一遍，看看括号放在哪里，输出就会在哪里变。",
      lessons: [
        {
          id: "offset", title: "指针偏移", diagram: "数组与指针", function: "run_arr_pp_demo()",
          source: "01_pointer_array/arr_pp_demo.cpp", start: "int run_arr_pp_demo",
          frames: [
            pointerFrame("先把 p 放到第二格", "数组下标从 0 开始。arr + 1 指向 arr[1]，这里存着 20。", "int *p = arr + 1", 1, { "p 指向": "arr[1]", 输出: "—" }),
            pointerFrame("读出 *p", "星号表示取出 p 所指位置里的值。它读到 20，这一步没有改动 p。", "cout << *p <<", 1, { "p 指向": "arr[1]", 输出: "20" }),
            pointerFrame("先加 1，再解引用", "括号里的 p + 1 得到下一格的地址，外面的星号读出 30。变量 p 仍指着 arr[1]。", "cout << *(p + 1)", 2, { "p 指向": "arr[1]", 输出: "30" }),
            pointerFrame("偏移两格", "从 arr[1] 再走两个 int 的位置，走到 arr[3]，读出 40。", "cout << *(p + 2)", 3, { "p 指向": "arr[1]", 输出: "40" }),
            pointerFrame("先解引用，再给值加 2", "这一次 *p 先求值，随后做 20 + 2。箭头留在原地，输出变成 22。", "cout << *p + 2", 1, { "p 指向": "arr[1]", 输出: "22" })
          ],
          question: "运行到最后一条 cout 时，*p + 2 会输出什么？",
          options: ["22", "30", "40"], correct: 0,
          answer: "先从 arr[1] 读出 20，再加 2。40 对应上一条 *(p + 2)。",
          practice: "在 app/main.cpp 里声明并调用 run_arr_pp_demo。分别试着写 *(p + 2) 和 *p + 2，先写下预计输出，再运行。"
        },
        {
          id: "walk", title: "遍历数组", diagram: "循环中的下标", function: "printArray",
          source: "01_pointer_array/ptr_for_arr.cpp", start: "void printArray",
          frames: [
            frame("从 i = 0 开始", "p 指向数组第一格。i 是偏移量，本次调用的 size 等于 5。", "for(size_t", row([10, 20, 30, 40, 50]), [], { i: 0, size: 5 }),
            ...[10, 20, 30, 40, 50].map((value, i) => frame(
              "读第 " + i + " 格", "p + i 到达下标 " + i + "，解引用后输出 " + value + "。每次循环只更新 i。",
              "cout << *(p + i)", row([10, 20, 30, 40, 50], { tones: { [i]: "active" } }),
              [], { i, 输出: value }
            )),
            frame("到 5 时停下", "现在 i == size，循环条件失败。数组的最后一个合法下标是 4。", "for(size_t",
              row([10, 20, 30, 40, 50]), [], { i: 5, size: 5 })
          ],
          question: "最后一次循环体使用的 i 是多少？",
          options: ["3", "4", "5"], correct: 1,
          answer: "条件是 i < size。size 等于 5 时，i = 4 是最后一次通过检查。",
          practice: "用同一个长度为 5 的数组，分别传入 size = 3 和 size = 0。先预测各会打印几行。"
        }
      ]
    },
    {
      id: "lists", number: "02", title: "线性表", formula: "p → next",
      intro: "在顺序表里盯住下标和有效长度，在单链表里盯住那根 next。先用图演一遍，再看哪一行改变了它。",
      lessons: [
        {
          id: "sequential", title: "顺序表尾插", diagram: "MyArray 的十格存储", function: "MyArray::pushBack",
          source: linear + "sequential_list/Dynamic_arr.cpp", start: "void MyArray::pushBack",
          frames: [
            arrayFrame("size 指向下一格", "arr[10] 一直有十个位置。例子里有两个有效元素，下一个位置的下标正好等于 size。", "if (size >= 10)", [10, 20], 2, 2),
            arrayFrame("先把值写进 arr[size]", "把 value = 30 写到下标 2。这一行刚执行完，size 仍然是 2。", "arr[size] = value", [10, 20, 30], 2, 2, { value: 30 }),
            arrayFrame("再增加有效长度", "现在 size 变成 3，下标 2 的值正式属于顺序表。下次尾插从下标 3 开始。", "size++", [10, 20, 30], 3, 2),
            arrayFrame("数组满时在检查处返回", "换到一个装满十格的状态。size == 10，试图继续尾插会输出错误并返回，不会写 arr[10]。", ["if (size >= 10)", "return;"],
              [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 10, -1, { value: 110 })
          ],
          question: "arr[size] = value 刚执行完，size 自动增加了吗？",
          options: ["增加了", "还没增加"], correct: 1,
          answer: "这条语句只写数组。随后执行的 size++ 才修改有效长度。",
          practice: "试着补 MyArray::insert。用 [10, 20, 30] 在 pos = 1 插入 99，先画图判断移动方向，再处理满表和越界。"
        },
        {
          id: "linked", title: "单链表插入", diagram: "两根 next 的更新顺序", function: "List::insertElem",
          source: linear + "linked_list/List.cpp", start: "void List::insertElem",
          frames: [
            frame("先找到插入位置的前驱", "在 [10, 30] 的 pos = 1 插入 20。p 从 head 出发，这个例子 pos - 1 为 0，循环一次也不用走。", ["Node* p = head", "i < pos - 1"],
              [...chain([10, 30]).nodes, node("new", 20, 45, 25, "active", "newNode"), node("p", "p", 22, 86, "pointer")],
              [...chain([10, 30]).edges, edge("p", "n10", "active")], { pos: 1, length: 2 }),
            frame("让新节点先接住 30", "newNode->next = p->next。这时旧链还连着 30，新节点也有了通向 30 的指针。", "newNode->next = p->next",
              [...chain([10, 30]).nodes.map(item => item.id === "n30" ? { ...item, x: 68 } : item), node("new", 20, 45, 25, "active", "newNode"), node("p", "p", 22, 86, "pointer")],
              [...chain([10, 30]).edges, edge("new", "n30", "active"), edge("p", "n10")], { "newNode->next": 30, length: 2 }),
            frame("把 10 的 next 接到新节点", "执行 p->next = newNode。现在从 head 顺着 next，能走到 10、20、30。", "p->next = newNode",
              [node("n10", 10, 22, 57), node("new", 20, 45, 57, "active"), node("n30", 30, 68, 57), node("p", "p", 22, 86, "pointer")],
              [edge("n10", "new", "active"), edge("new", "n30"), edge("p", "n10")], { "p->next": 20, length: 2 }),
            frame("最后更新 length", "三根节点都能从 head 访问到，再把 length 从 2 加到 3。pos = 0 走的是头插分支，看看那里改了哪个入口。", "length++",
              [node("n10", 10, 22, 57), node("new", 20, 45, 57, "done"), node("n30", 30, 68, 57), node("head", "head", 8, 24, "pointer")],
              [edge("head", "n10"), edge("n10", "new"), edge("new", "n30")], { length: 3 })
          ],
          question: "把两条 next 赋值反过来，newNode->next 会指向哪里？",
          options: ["原来的 30", "newNode 自己", "nullptr"], correct: 1,
          answer: "先让 p->next 指向 newNode 后，读回的 p->next 就是 newNode，第二条赋值会把它指向自己。",
          practice: "打开 List::removeElem，给 [10, 20, 30] 的 pos = 1 画图。标出保存 temp、跳过节点和 delete 的顺序，再想空链应该怎样处理。"
        }
      ]
    },
    {
      id: "stack-queue", number: "03", title: "栈与队列", formula: "top / front / rear",
      intro: "给每个入口画一根指针。观察栈的 top、队列的 front 和 rear，最后试着让数组里的队列绕回开头。",
      lessons: [
        {
          id: "stack", title: "链栈入栈", diagram: "top 指针与新节点", function: "Stack::push",
          source: queues + "Stack.cpp", start: "void Stack::push",
          frames: [
            frame("新节点还在栈外", "原来的 top 指向 20。先创建 node、存入 value = 30。", ["Node* node = new Node", "node->data = value"],
              [node("top", "top", 19, 26, "pointer"), node("n20", 20, 56, 56), node("n10", 10, 79, 56), node("n30", 30, 35, 56, "active", "node")],
              [edge("top", "n20"), edge("n20", "n10")], { size: 2 }),
            frame("用 node->next 接住旧栈顶", "把原来的 top 存进新节点的 next。这样拓展出来的链还能找到原来的 20。", "node->next = top",
              [node("top", "top", 19, 26, "pointer"), node("n20", 20, 56, 56), node("n10", 10, 79, 56), node("n30", 30, 35, 56, "active", "node")],
              [edge("top", "n20"), edge("n30", "n20", "active"), edge("n20", "n10")], { top: 20, size: 2 }),
            frame("把入口移到 30", "top = node 后，30 成为第一个能取出的值。原来的两个节点仍可沿 next 访问。", "top = node",
              [node("top", "top", 19, 26, "pointer"), node("n20", 20, 56, 56), node("n10", 10, 79, 56), node("n30", 30, 35, 56, "active")],
              [edge("top", "n30", "active"), edge("n30", "n20"), edge("n20", "n10")], { top: 30, size: 2 }),
            frame("栈现在有三个元素", "最后执行 size++。接下来如果调用 pop，先拿走的是刚进来的 30。", "size++",
              [node("top", "top", 19, 26, "pointer"), node("n20", 20, 56, 56), node("n10", 10, 79, 56), node("n30", 30, 35, 56, "done")],
              [edge("top", "n30"), edge("n30", "n20"), edge("n20", "n10")], { top: 30, size: 3 })
          ],
          question: "接下来执行一次 pop，top 指向哪个节点？",
          options: ["10", "20", "30"], correct: 1, answer: "pop 先把 top 移到 top->next，也就是 20，再释放旧栈顶。",
          practice: "用 Stack 依次 push(10)、push(20)、pop()，再用 peek 取值。补一个空栈用例，确认 bool 和引用参数各发生了什么。"
        },
        {
          id: "queue", title: "链队列出队", diagram: "front 和 rear 的变化", function: "Queue::dequeue",
          source: queues + "Queue.cpp", start: "void Queue::dequeue",
          frames: [
            frame("只剩一个节点时先保存它", "例子里 front 和 rear 都指着 40。用 node 保存 front，之后还能找到要释放的旧节点。", ["if (front == nullptr) return", "Node* node = front"],
              [node("front", "front", 26, 26, "pointer"), node("rear", "rear", 74, 26, "pointer"), node("n40", 40, 50, 58, "active", "node")],
              [edge("front", "n40", "active"), edge("rear", "n40")], { size: 1 }),
            frame("front 越过旧队首", "40 的 next 是 nullptr，更新后 front 已经为空。此刻 rear 还留在旧节点上。", "front = front->next",
              [node("front", "front", 26, 26, "pointer"), node("rear", "rear", 74, 26, "pointer"), node("n40", 40, 58, 58, "warn", "node"),
                node("null", "nullptr", 19, 60, "muted")],
              [edge("front", "null", "active"), edge("rear", "n40")], { front: "nullptr", size: 1 }),
            frame("把 rear 一并置空", "front 为 nullptr 说明队列已空。先把 rear 置空，再释放 node。", "rear = nullptr",
              [node("front", "front", 26, 26, "pointer"), node("rear", "rear", 74, 26, "pointer"), node("n40", 40, 75, 72, "warn", "node"),
                node("null", "nullptr", 45, 60, "muted")],
              [edge("front", "null"), edge("rear", "null", "active")], { front: "nullptr", rear: "nullptr" }),
            frame("释放旧节点，再更新 size", "delete node 回收原来 40 的空间。size-- 后，三个成员都回到空队列的状态。", ["delete node", "size--"],
              [node("front", "front", 26, 26, "pointer"), node("rear", "rear", 74, 26, "pointer"), node("null", "nullptr", 50, 60, "muted")],
              [edge("front", "null"), edge("rear", "null")], { size: 0 })
          ],
          question: "出队后 front 变成 nullptr，还需要更新谁？",
          options: ["只更新 node", "把 rear 也置空", "把 rear 指回旧队首"], correct: 1,
          answer: "队列空了，rear 也要置空，否则释放旧节点后它就成了悬空指针。",
          practice: "用 Queue 分别走一遍空队列、只有一个节点、还有两个节点的 dequeue。手写每次操作后 front、rear 和 size 的值。"
        },
        {
          id: "circular", title: "循环队列调试", diagram: "容量为 5 的环形缓冲区", function: "Circular_Queue",
          mode: "draft", source: queues + "Circular_Queue.h", start: "class Circular_Queue",
          extraSource: queues + "Circular_Queue.cpp",
          frames: [
            frame("先区分容量和元素个数", "按目标行为演示。front 是队首下标，rear 是下一次要写入的位置。现在已有 4 项，空位只剩下标 4。", ["CAPACITY = 5", "int size"],
              [node("c0", 10, 50, 14, "", "[0]"), node("c1", 20, 73, 38, "", "[1]"), node("c2", 30, 64, 74, "", "[2]"), node("c3", 40, 36, 74, "", "[3]"), node("c4", "·", 27, 38, "empty", "[4]"), node("front", "front", 31, 13, "pointer"), node("rear", "rear", 12, 59, "pointer")],
              [edge("front", "c0"), edge("rear", "c4", "active")], { front: 0, rear: 4, size: 4 }),
            frame("写满后 rear 绕回 0", "把 50 写到下标 4，下一格越过数组末尾，要按 CAPACITY 绕回 0。size 加到 5 后，队列满了。", "bool Circular_enqueue",
              [node("c0", 10, 50, 14, "", "[0]"), node("c1", 20, 73, 38, "", "[1]"), node("c2", 30, 64, 74, "", "[2]"), node("c3", 40, 36, 74, "", "[3]"), node("c4", 50, 27, 38, "done", "[4]"), node("front", "front", 31, 13, "pointer"), node("rear", "rear", 69, 13, "pointer")],
              [edge("front", "c0"), edge("rear", "c0", "active")], { front: 0, rear: 0, size: 5 }),
            frame("出队只推进 front", "取走下标 0 的 10。front 前移，rear 留在空出来的下标 0，size 少一个。", "bool Circular_dequeue",
              [node("c0", "·", 50, 14, "empty", "[0]"), node("c1", 20, 73, 38, "active", "[1]"), node("c2", 30, 64, 74, "", "[2]"), node("c3", 40, 36, 74, "", "[3]"), node("c4", 50, 27, 38, "", "[4]"), node("front", "front", 88, 14, "pointer"), node("rear", "rear", 29, 13, "pointer")],
              [edge("front", "c1", "active"), edge("rear", "c0")], { front: 1, rear: 0, size: 4 }),
            frame("复用数组开头的空位", "60 写到下标 0，下一次写入位置变成 1。现在最先能取出的仍是下标 1 的 20。", "bool Circular_enqueue",
              [node("c0", 60, 50, 14, "done", "[0]"), node("c1", 20, 73, 38, "", "[1]"), node("c2", 30, 64, 74, "", "[2]"), node("c3", 40, 36, 74, "", "[3]"), node("c4", 50, 27, 38, "", "[4]"), node("front", "front", 89, 14, "pointer"), node("rear", "rear", 91, 61, "pointer")],
              [edge("front", "c1"), edge("rear", "c1", "active")], { front: 1, rear: 1, size: 5 })
          ],
          question: "有 size 成员时，用哪条条件判满？",
          options: ["front == rear", "size == CAPACITY", "rear == CAPACITY"], correct: 1,
          answer: "front == rear 同时会出现在装空和装满的状态。size == CAPACITY 才表示所有位置都在用。",
          practice: "打开草稿，先让构造、入队、出队的定义和头文件对齐。接着依次检查满/空、取模用的分母，以及出队后应该减少哪个成员。"
        }
      ]
    }
  ];

  window.studyModel = { node, edge, frame, row, chain, chapters };
})();
