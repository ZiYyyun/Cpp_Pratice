(function (global) {
  "use strict";

  var DSL = global.DSL;

  DSL.MODULES = [
    { id: "mod-a", title: "模块 A · 指针、线性表与受限容器 (01–03)" },
    { id: "mod-b", title: "模块 B · 串、矩阵、广义表、树图与查找排序 (04–10)" }
  ];

  DSL.CHAPTERS = [
    // =========================================================================
    // 01 指针与数组
    // =========================================================================
    {
      id: "pointers",
      num: "01",
      moduleId: "mod-a",
      title: "指针与数组",
      motto: "数组名在表达式里会退化为首元素地址。看清“先偏移地址再解引用 *(p + k)”与“先取值再算术运算 *p + k”的优先级分水岭。",
      emblem: "*(p + 1)",
      sublabs: [
        {
          id: "offset",
          title: "指针偏移",
          stageTitle: "数组内存地址与指针解引用优先级",
          badgeType: "仓库原码 · C++11",
          funcName: "run_arr_pp_demo()",
          fileName: "arr_pp_demo.cpp",
          code: [
            "void run_arr_pp_demo() {",
            "    int arr[5] = {10, 20, 30, 40, 50};",
            "    int* p = arr + 1;           // p 指向 arr[1] (0x1004)",
            "    cout << *p << endl;         // 输出 20",
            "    cout << *(p + 2) << endl;   // 先偏移 2 格到 arr[3]，输出 40",
            "    cout << *p + 2 << endl;     // 先解引用得 20，再加 2，输出 22",
            "}"
          ],
          quiz: {
            q: "当 p 指向 arr[1]（值为 20，arr[3] 为 40）时，表达式 *p + 2 的结果是多少？",
            options: ["40（等同于 *(p + 2)）", "22（先读出 *p 为 20，再加 2）", "编译报错（指针不能加整数）"],
            answer: 1,
            rightFeedback: "答对了！解引用运算符 * 的优先级高于加法 +，因此 *p + 2 等价于 (*p) + 2 = 20 + 2 = 22；而 40 对应 *(p + 2)。",
            wrongFeedback: "再试一次：对比代码第 5 行与第 6 行，注意 * 的优先级比 + 更高，没有括号时会先取出 p 指向的值。"
          },
          practice: [
            "在本地验证 sizeof(int) 字节步长：打印 reinterpret_cast<uintptr_t>(p) 与 reinterpret_cast<uintptr_t>(p + 1)，观察地址差值恒为 4 字节。",
            "辨析 *(p++)、*p++ 与 (*p)++：哪一个修改了指针指向，哪一个修改了数组原地元素？",
            "切记 arr + 5 仅能作为尾后哨兵地址比较，绝对不可解引用 *(arr + 5)。"
          ]
        },
        {
          id: "walk",
          title: "遍历数组",
          stageTitle: "指针步进遍历与空数组边界 (点格子可直接跳轮次)",
          badgeType: "仓库原码 · C++11",
          funcName: "printArray(const int*, int)",
          fileName: "ptr_for_arr.cpp",
          code: [
            "void printArray(const int* arr, int size) {",
            "    if (arr == nullptr || size <= 0) {",
            "        return; // 空表或非法长度直接安全返回",
            "    }",
            "    for (int i = 0; i < size; ++i) {",
            "        cout << *(arr + i) << ' ';",
            "    }",
            "}"
          ],
          quiz: {
            q: "当底层数组总容量为 5，但传入参数 size = 3 时，for 循环应当访问哪些下标？",
            options: ["[0], [1], [2] 共 3 格", "[0], [1], [2], [3] 共 4 格", "全部 5 格直到遇到 0"],
            answer: 0,
            rightFeedback: "答对了！半开区间 [0, size) 严格访问 0, 1, 2 三格，超出 size 的物理槽位属于未受控区域，绝不读取。",
            wrongFeedback: "再看看循环条件 i < size：当 i 变成 3 时循环立即结束，不会触碰 arr[3]。"
          },
          practice: [
            "切换画布上方 size = 5 / size = 3 / size = 0 以及 💥 越界读取示范，观察有效区与灰显无效区的边界。",
            "尝试改写为双指针遍历：for (const int* p = arr; p < arr + size; ++p) cout << *p;",
            "测试传入 nullptr 且 size = 3 时的防御逻辑，确保不会触发段错误 (Segmentation Fault)。"
          ]
        }
      ]
    },

    // =========================================================================
    // 02 线性表
    // =========================================================================
    {
      id: "lists",
      num: "02",
      moduleId: "mod-a",
      title: "线性表",
      motto: "顺序表靠下标连续存放，插删需要成片搬移元素并严守有效区 size；单链表靠 next 指针牵线，插删的核心是“不断链、不漏删、记得 delete”。",
      emblem: "data[i] · p→next",
      sublabs: [
        {
          id: "sequential",
          title: "顺序表构造与尾插尾删",
          stageTitle: "定长顺序表 MyArray (CAPACITY = 8) 有效区管理",
          badgeType: "仓库原码 · C++11",
          funcName: "MyArray::pushBack / popBack",
          fileName: "Dynamic_arr.cpp",
          code: [
            "bool MyArray::pushBack(int val) {",
            "    if (size >= CAPACITY) {",
            "        return false; // 容量已满，拒绝越界写入",
            "    }",
            "    data[size] = val; // 写入当前尾后第一格",
            "    ++size;           // 有效长度加 1",
            "    return true;",
            "}",
            "bool MyArray::popBack() {",
            "    if (size == 0) return false;",
            "    --size;           // 逻辑收缩有效区，O(1) 尾删",
            "    return true;",
            "}"
          ],
          quiz: {
            q: "顺序表执行 popBack() 尾删时，为什么只需要执行 --size 而不需要把原格清零？",
            options: [
              "因为 C++ 不允许把数组元素赋值为 0",
              "因为顺序表以 [0, size) 界定有效区，>= size 的旧值在逻辑上已不可见，下次 pushBack 会直接覆盖",
              "因为 --size 会自动释放该格的物理内存"
            ],
            answer: 1,
            rightFeedback: "完全正确！size 就是顺序表的“生命线”，所有读取和打印都只认 i < size，因此 --size 即可在 O(1) 内完成逻辑删除。",
            wrongFeedback: "想一想：顺序表底层是一整块连续内存，单格无法单独释放，而读取操作都会先检查 index < size。"
          },
          practice: [
            "构造函数 MyArray() 必须将 size 初始化为 0，否则栈上未初始化的垃圾值会导致 pushBack 直接越界崩溃。",
            "测试边界：对空表连续调用 popBack() 应返回 false 且 size 保持为 0（不可变成 -1）。",
            "进阶思考：若将静态数组改为 new int[capacity] 动态扩容，满表时应申请 2 倍新空间、拷贝并 delete[] 旧数组。"
          ]
        },
        {
          id: "array-insert",
          title: "顺序表插入、删除与读取",
          stageTitle: "顺序表任意位置搬移 & 方向写反灾难透视",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "MyArray::insert(int idx, int val)",
          fileName: "Dynamic_arr.cpp",
          code: [
            "bool MyArray::insert(int idx, int val) {",
            "    if (idx < 0 || idx > size || size >= CAPACITY)",
            "        return false;",
            "    for (int i = size - 1; i >= idx; --i) {",
            "        data[i + 1] = data[i]; // 从后往前右移腾位",
            "    }",
            "    data[idx] = val;",
            "    ++size;",
            "    return true;",
            "}"
          ],
          skeletonCode: [
            "bool MyArray::insert(int idx, int val) {",
            "    // TODO: 1. 校验 idx 范围 [0, size] 以及是否满表",
            "    // TODO: 2. 从 size - 1 倒序向 idx 右移元素",
            "    // TODO: 3. 写入 data[idx] = val 并递增 size",
            "    throw std::logic_error(\"TODO: MyArray::insert\");",
            "}"
          ],
          quiz: {
            q: "在顺序表下标 idx 处插入元素时，合法的 idx 取值范围是什么？",
            options: ["0 <= idx < size", "0 <= idx <= size（允许等于 size 即等价于尾插）", "0 < idx <= CAPACITY"],
            answer: 1,
            rightFeedback: "答对了！插入允许 idx == size（在末尾追加），而读取 get(idx) 和删除 remove(idx) 才要求 0 <= idx < size。",
            wrongFeedback: "注意区分“插入”和“读取/删除”：当空表 size = 0 时，我们必须允许在 idx = 0 处插入第一个元素！"
          },
          practice: [
            "点击画布上方「💥 错误示范：从前往后右移」，亲眼观察同一个值如何像多米诺骨牌一样把后续数据全部覆盖丢失！",
            "对称练习 MyArray::remove(int idx)：删除时搬移方向恰好相反，必须从前往后 data[i] = data[i + 1]（i 从 idx 到 size - 2）。",
            "实现 MyArray::get(int idx) 时，若 idx < 0 || idx >= size 应抛出 std::out_of_range。"
          ]
        },
        {
          id: "linked",
          title: "单链表插入",
          stageTitle: "单链表前驱定位与指针重连 (含写反自环泄漏透视)",
          badgeType: "仓库原码 · C++11",
          funcName: "List::insertElem(int pos, int val)",
          fileName: "List.cpp",
          code: [
            "bool List::insertElem(int pos, int val) {",
            "    if (pos < 0) return false;",
            "    Node* newNode = new Node(val);",
            "    if (pos == 0) {                // 头插特判",
            "        newNode->next = head;",
            "        head = newNode;",
            "        return true;",
            "    }",
            "    Node* p = head;",
            "    for (int i = 0; i < pos - 1 && p != nullptr; ++i)",
            "        p = p->next;               // 停在插入点前驱",
            "    if (p == nullptr) { delete newNode; return false; }",
            "    newNode->next = p->next;       // ① 先接后继！",
            "    p->next = newNode;             // ② 再改前驱！",
            "    return true;",
            "}"
          ],
          quiz: {
            q: "如果在找到前驱 p 后，不小心先写了 p->next = newNode; 再写 newNode->next = p->next; 会发生什么？",
            options: [
              "效果完全一样，只是顺序不同",
              "newNode->next 会指向它自己形成死循环自环，且原后半段链表彻底丢失造成内存泄漏！",
              "编译器会直接报错拒绝编译"
            ],
            answer: 1,
            rightFeedback: "太精准了！编译器完全不会报错，但运行时 p->next 已被覆盖为 newNode，导致自环死循环 + 后半截堆节点孤立泄漏！可点击画布上方「💥 演示写反后果」直观查看。",
            wrongFeedback: "点击上方红色的「💥 写反指针后果」按钮看看：第一句执行完后，原来的 p->next 地址还在吗？"
          },
          practice: [
            "注意第 12 行细节：当 pos 越界导致 p == nullptr 时，提前分配的 newNode 必须立刻 delete newNode 再 return false，否则每次越界调用都会泄漏一块内存！",
            "验证空链表（head == nullptr）下执行 pos = 0 头插与 pos = 1 越界拒绝的两种分支。",
            "思考：如果给链表增加一个不存数据的虚拟头节点 dummyHead，第 4~8 行的头插特判还能省掉吗？"
          ]
        },
        {
          id: "list-remove",
          title: "单链表删除与释放",
          stageTitle: "单链表摘除节点与 delete 堆内存回收",
          badgeType: "仓库原码 · C++11",
          funcName: "List::removeElem(int pos)",
          fileName: "List.cpp",
          code: [
            "bool List::removeElem(int pos) {",
            "    if (head == nullptr || pos < 0) return false;",
            "    if (pos == 0) {",
            "        Node* temp = head;",
            "        head = head->next;",
            "        delete temp;               // 释放原头节点堆内存",
            "        return true;",
            "    }",
            "    Node* p = head;",
            "    for (int i = 0; i < pos - 1 && p->next != nullptr; ++i)",
            "        p = p->next;",
            "    if (p->next == nullptr) return false;",
            "    Node* temp = p->next;          // ① 暂存待删节点",
            "    p->next = temp->next;          // ② 跨过待删节点",
            "    delete temp;                   // ③ 归还堆内存！",
            "    return true;",
            "}"
          ],
          quiz: {
            q: "删除 p 后面的节点时，为什么必须先用 Node* temp = p->next 暂存，而不能直接 p->next = p->next->next？",
            options: [
              "因为 C++ 语法不允许连续写两个 ->next",
              "直接跨过会导致被摘除节点的地址永久丢失，再也无法对它调用 delete，造成堆内存泄漏",
              "为了加快遍历速度"
            ],
            answer: 1,
            rightFeedback: "答对了！C++ 没有垃圾回收器（GC），一旦没有任何指针指向那块 new 出来的 Node，它就会在进程存活期间永久泄漏。",
            wrongFeedback: "C++ 语法允许写 p->next->next，但写完之后，被跨过去的那个节点由谁来 delete 呢？"
          },
          practice: [
            "切换画布上方「💥 漏写 delete temp」用例，观察右下角硅基堆内存雷达如何触发红色泄漏警报。",
            "检查单节点链表删除 pos = 0 后，head 是否准确变为 nullptr。",
            "在析构函数 ~List() 中循环摘除所有节点，确保对象销毁时活跃堆块清零。"
          ]
        }
      ]
    },

    // =========================================================================
    // 03 栈与队列
    // =========================================================================
    {
      id: "stack-queue",
      num: "03",
      moduleId: "mod-a",
      title: "栈与队列",
      motto: "栈只动一端 top（后进先出 LIFO）；队列一端进 rear、一端出 front（先进先出 FIFO）。链队列删空时别忘同步置空 rear，循环队列靠取模把数组掰成圆环。",
      emblem: "top / front / rear",
      sublabs: [
        {
          id: "stack",
          title: "链栈入栈出栈与读栈顶",
          stageTitle: "链栈 Stack · O(1) 头插压栈与头删弹栈",
          badgeType: "仓库原码 · C++11",
          funcName: "Stack::push / pop / peek",
          fileName: "Stack.cpp",
          code: [
            "void Stack::push(int val) {",
            "    Node* node = new Node(val);",
            "    node->next = top;          // 新节点挂在原栈顶之前",
            "    top = node;                // top 上移到新节点",
            "}",
            "bool Stack::pop(int& out) {",
            "    if (top == nullptr) return false;",
            "    Node* temp = top;",
            "    out = temp->data;",
            "    top = top->next;           // top 退回下一层",
            "    delete temp;",
            "    return true;",
            "}"
          ],
          quiz: {
            q: "链栈为什么选择单链表的“表头”而不是“表尾”作为栈顶 top？",
            options: [
              "单链表表头插入和删除都是 O(1)；若选表尾，每次出栈找前驱需要 O(n)",
              "因为单链表表尾不能存放整数",
              "为了占用更多堆内存"
            ],
            answer: 0,
            rightFeedback: "一针见血！单链表顺着 next 只能单向往后走，把表头当 top，push 即头插、pop 即头删，全部严格 O(1)。",
            wrongFeedback: "想一想：如果 top 在单链表末尾，弹出 top 之后，谁知道它的前一个节点在哪里？"
          },
          practice: [
            "对比 peek(int& out) 与 pop(int& out)：peek 只读取 top->data 而不移动 top、也不 delete 节点。",
            "测试空栈边界：初始化 top = nullptr 后立刻调用 peek 或 pop，应安全返回 false。",
            "观察连续 push(10), push(20), push(30) 后连续 pop 的逆序输出 30 → 20 → 10。"
          ]
        },
        {
          id: "queue",
          title: "链队列出入队边界",
          stageTitle: "链队列 Queue · 单节点出队同步置空 rear 关键边界",
          badgeType: "仓库原码 · C++11",
          funcName: "Queue::enqueue / dequeue",
          fileName: "Queue.cpp",
          code: [
            "void Queue::enqueue(int val) {",
            "    Node* node = new Node(val);",
            "    if (rear == nullptr) { front = rear = node; return; }",
            "    rear->next = node;",
            "    rear = node;",
            "}",
            "bool Queue::dequeue(int& out) {",
            "    if (front == nullptr) return false;",
            "    Node* temp = front;",
            "    out = temp->data;",
            "    front = front->next;",
            "    if (front == nullptr) rear = nullptr; // ★ 删空时同步置空 rear！",
            "    delete temp;",
            "    return true;",
            "}"
          ],
          quiz: {
            q: "当链队列中仅剩最后 1 个节点时执行 dequeue，如果漏掉了第 12 行 `if (front == nullptr) rear = nullptr;`，会发生什么严重后果？",
            options: [
              "没有任何影响，因为 front 已经是 nullptr 了",
              "rear 仍指向刚被 delete 的堆内存（变成悬垂野指针），下次再 enqueue 时执行 rear->next = node 会直接引发 Use-After-Free 内存崩溃！",
              "队列会自动变成循环队列"
            ],
            answer: 1,
            rightFeedback: "答对了！这是 C++ 链队列最经典的致命 Bug。点击画布上方「💥 漏置空 rear 灾难」即可亲眼看到悬垂野指针告警！",
            wrongFeedback: "看看代码第 3 行：enqueue 是靠判断 `rear == nullptr` 来识别空队列的！如果 rear 没置空且指向已释放内存呢？"
          },
          practice: [
            "在画布中切换「最后一个节点出队」与「💥 漏置空 rear 野指针」，观察 front 与 rear 的协同变化。",
            "验证空队列先 enqueue(42) 再 dequeue() 再 enqueue(99) 的完整生命周期。",
            "确保析构函数 ~Queue() 循环释放所有残留节点并将 front、rear 双双置空。"
          ]
        },
        {
          id: "circular",
          title: "循环队列调试",
          stageTitle: "循环队列 Circular_Queue (CAPACITY = 5) · 环形拨盘与线性数组联动",
          badgeType: "完整实现 ⇄ 草稿接口",
          funcName: "Circular_Queue::enqueue / dequeue",
          fileName: "Circular_Queue.h",
          code: [
            "bool Circular_Queue::Circular_enqueue(int val) {",
            "    if (size == CAPACITY) return false; // 用 size 精确判满",
            "    data[rear] = val;",
            "    rear = (rear + 1) % CAPACITY;       // 触底自动绕回 0",
            "    ++size;",
            "    return true;",
            "}",
            "bool Circular_Queue::Circular_dequeue(int& out) {",
            "    if (size == 0) return false;",
            "    out = data[front];",
            "    front = (front + 1) % CAPACITY;     // 队头同样取模前移",
            "    --size;",
            "    return true;",
            "}"
          ],
          skeletonCode: [
            "bool Circular_Queue::Circular_enqueue(int val) {",
            "    // TODO: 判满 -> 写入 data[rear] -> 取模推进 rear -> ++size",
            "    throw std::logic_error(\"TODO: Circular_enqueue\");",
            "}",
            "bool Circular_Queue::Circular_dequeue(int& out) {",
            "    // TODO: 判空 -> 读出 data[front] -> 取模推进 front -> --size",
            "    throw std::logic_error(\"TODO: Circular_dequeue\");",
            "}"
          ],
          quiz: {
            q: "当 CAPACITY = 5，当前 front = 3, rear = 0, size = 2 时，再入队 3 个元素后，rear 和 size 分别是多少？",
            options: ["rear = 3, size = 5（队满时 front 与 rear 重合！）", "rear = 5, size = 5", "rear = 2, size = 4"],
            answer: 0,
            rightFeedback: "完全正确！入队 3 次后 rear 依次从 0 → 1 → 2 → 3，此时 front == rear == 3。正因为空队和满队时 front 都等于 rear，维护独立的 size 字段能让全部 5 格都被充分利用！",
            wrongFeedback: "算一算：rear 从 0 出发走 3 步 (0 + 3) % 5 = 3，size 从 2 增加 3 变为 5。"
          },
          practice: [
            "对比两种判满方案：① 维护 `size` 变量（可存满 CAPACITY 个元素）；② 不存 `size`，牺牲一格用 `(rear + 1) % cap == front` 判满。",
            "在画布中运行「假溢出绕回演示」，观察下标 `[4]` 写满后 `rear` 如何丝滑跳回 `[0]` 复用前面出队腾出的空位。"
          ]
        }
      ]
    },

    // =========================================================================
    // 04 串
    // =========================================================================
    {
      id: "strings",
      num: "04",
      moduleId: "mod-b",
      title: "串",
      motto: "C 风格顺序串靠 '\\0' 守住边界。模式匹配时，BF 一失配就把主串指针退回起点重来；KMP 则利用已匹配部分的最长公共前后缀 next[j]，让主串 i 永不后退。",
      emblem: "i / j / next[j]",
      sublabs: [
        {
          id: "assign",
          title: "构造与写入顺序串",
          stageTitle: "顺序串 MyString · 容量预留 (len + 1) 与 '\\0' 终止符",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "MyString::assign(const char* s)",
          fileName: "MyString.cpp",
          code: [
            "void MyString::assign(const char* s) {",
            "    if (s == nullptr) s = \"\";",
            "    int n = 0;",
            "    while (s[n] != '\\0') ++n;       // 统计有效字符数",
            "    char* buf = new char[n + 1];    // ★ 必须多申请 1 字节存 '\\0'",
            "    for (int i = 0; i < n; ++i) buf[i] = s[i];",
            "    buf[n] = '\\0';                  // 封口终止符",
            "    delete[] data;",
            "    data = buf; length = n;",
            "}"
          ],
          skeletonCode: [
            "void MyString::assign(const char* s) {",
            "    // TODO: 统计长度 n，申请 n + 1 字节新缓冲区",
            "    // TODO: 拷贝字符并在末尾写入 '\\0'，释放旧 data",
            "    throw std::logic_error(\"TODO: MyString::assign\");",
            "}"
          ],
          quiz: {
            q: "存储字符串 \"HELLO\"（长度 length = 5）时，底层 char* 数组至少需要申请多少字节？",
            options: ["5 字节", "6 字节（5 个字符 + 末尾 1 个 '\\0'）", "8 字节"],
            answer: 1,
            rightFeedback: "答对了！C/C++ 字符串操作依赖末尾字节 '\\0' (0x00) 识别结束，少申请 1 字节会导致越界写或打印出乱码。",
            wrongFeedback: "别忘了字符串结尾隐藏的 '\\0' 哨兵字节！"
          },
          practice: [
            "为什么代码先申请并填好 `buf`，最后再 `delete[] data`？思考自赋值 `str.assign(str.c_str())` 时若先 delete[] 会发生什么！",
            "点击画布上方「💥 漏写 '\\0' 后果」，观察输出流如何冲出有效区一直读到内存垃圾字节。"
          ]
        },
        {
          id: "bf",
          title: "BF 逐位试探",
          stageTitle: "BF 朴素匹配 · 失配时主串回退 i = i - j + 1",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "MyString::findBF(const MyString& pat)",
          fileName: "MyString.cpp",
          code: [
            "int MyString::findBF(const MyString& pat) const {",
            "    if (pat.length == 0) return 0;",
            "    int i = 0, j = 0;",
            "    while (i < length && j < pat.length) {",
            "        if (data[i] == pat.data[j]) {",
            "            ++i; ++j;               // 当前位命中，携手右移",
            "        } else {",
            "            i = i - j + 1;          // ★ 失配：主串回退到本轮起点下一格",
            "            j = 0;                  // 模式串退回开头",
            "        }",
            "    }",
            "    return (j == pat.length) ? (i - j) : -1;",
            "}"
          ],
          skeletonCode: [
            "int MyString::findBF(const MyString& pat) const {",
            "    // TODO: 双指针 i, j 逐位比对；失配时 i 回退到 i - j + 1, j 归零",
            "    throw std::logic_error(\"TODO: MyString::findBF\");",
            "}"
          ],
          quiz: {
            q: "BF 算法在本轮从主串下标 start 开始连续匹配了 j 个字符后在 i 处失配，下一轮主串应该从哪个下标重新试探？",
            options: ["i + 1", "i - j + 1（即 start + 1）", "j + 1"],
            answer: 1,
            rightFeedback: "完全正确！因为本轮已经同步走了 j 步（i == start + j），所以 start + 1 就是 i - j + 1。",
            wrongFeedback: "算一算：本轮开始时主串在 start，成功匹配 j 次后 i = start + j，要回到 start + 1 应该怎么用 i 和 j 表示？"
          },
          practice: [
            "在上方输入框自定义主串如 `AAAAAAB`、模式串 `AAAB`，观察 BF 每次到末尾失配都要大幅回退的最坏 O(n×m) 现象！",
            "验证空模式串 `pat.length == 0` 返回 `0`、以及主串比模式串更短直接返回 `-1` 的边界。"
          ]
        },
        {
          id: "next-table",
          title: "计算 KMP 的 next",
          stageTitle: "KMP next 表构造器 (next[0] = -1 哨兵约定)",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "MyString::buildNext(const char* p, int m)",
          fileName: "MyString.cpp",
          code: [
            "void buildNext(const char* p, int m, int* next) {",
            "    int j = 0, k = -1;",
            "    next[0] = -1;                   // 首字符失配哨兵",
            "    while (j < m - 1) {",
            "        if (k == -1 || p[j] == p[k]) {",
            "            ++j; ++k;",
            "            next[j] = k;            // 记录 p[0..j-1] 最长相等前后缀长度",
            "        } else {",
            "            k = next[k];            // 自身当模式串继续向前回退",
            "        }",
            "    }",
            "}"
          ],
          skeletonCode: [
            "void buildNext(const char* p, int m, int* next) {",
            "    // TODO: 以 next[0] = -1 起步，递推计算每个失配位置 j 的回退下标 next[j]",
            "    throw std::logic_error(\"TODO: buildNext\");",
            "}"
          ],
          quiz: {
            q: "按照 next[0] = -1 约定，模式串 \"ABABC\" 的 next[0..4] 数组依次是什么？",
            options: ["[-1, 0, 0, 1, 2]", "[-1, 0, 1, 2, 3]", "[0, 0, 1, 2, 0]"],
            answer: 0,
            rightFeedback: "答对了！j=4 ('C') 前面的子串是 \"ABAB\"，其最长真前缀 \"AB\" 等于真后缀 \"AB\"，长度为 2，故 next[4] = 2！",
            wrongFeedback: "看下标 4 ('C') 之前的子串 \"ABAB\"：它的最长相等真前缀和真后缀是 \"AB\"，长度是 2。"
          },
          practice: [
            "输入任意模式串（如 `ABACABAB` 或 `AAAA`），逐步播放查看绿色前缀框与紫色后缀框如何对齐推导出每一个 `next[j]`。",
            "理解 `k = -1` 的精妙之处：它把“退无可退，j 归 0 且主串往前走一步”和“正常前后缀扩展”统一进了同一个 `++j; ++k` 分支！"
          ]
        },
        {
          id: "kmp",
          title: "KMP 失配回退",
          stageTitle: "KMP 零回退滑尺匹配 & BF 步数同台对决",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "MyString::findKMP(const MyString& pat)",
          fileName: "MyString.cpp",
          code: [
            "int MyString::findKMP(const MyString& pat) const {",
            "    if (pat.length == 0) return 0;",
            "    vector<int> next(pat.length);",
            "    buildNext(pat.data, pat.length, next.data());",
            "    int i = 0, j = 0;",
            "    while (i < length && j < pat.length) {",
            "        if (j == -1 || data[i] == pat.data[j]) {",
            "            ++i; ++j;               // ★ 主串 i 只增不减！",
            "        } else {",
            "            j = next[j];            // 模式串右滑对齐公共前缀",
            "        }",
            "    }",
            "    return (j == pat.length) ? (i - j) : -1;",
            "}"
          ],
          skeletonCode: [
            "int MyString::findKMP(const MyString& pat) const {",
            "    // TODO: 先调 buildNext，匹配循环中失配时令 j = next[j]，j == -1 时同步 ++i, ++j",
            "    throw std::logic_error(\"TODO: MyString::findKMP\");",
            "}"
          ],
          quiz: {
            q: "主串 \"ABABABC\" 匹配 \"ABABC\" 时，在 i = 4 ('A') 与 j = 4 ('C') 失配，KMP 下一步会把 j 设为多少，i 变成多少？",
            options: ["i 退回 1，j 设为 0", "i 保持 4 不动，j 跳到 next[4] = 2（模式串前缀 \"AB\" 直接对齐！）", "i 变成 5，j 设为 0"],
            answer: 1,
            rightFeedback: "完全正确！因为前面已匹配 \"ABAB\"，后缀 \"AB\" 直接复用为前缀 \"AB\"，i 停在 4 继续与 pat[2] ('A') 比对并一举命中！",
            wrongFeedback: "KMP 的灵魂是主串指针 i 绝不后退！查一下 \"ABABC\" 在 j=4 处的 next[4] 是多少？"
          },
          practice: [
            "在画布中观察对比仪表盘：同一组输入下 KMP 的总比较次数 vs BF 的回退浪费次数。",
            "试试输入主串 `AAAAAAAAB` 与模式串 `AAAAB`，感受 KMP 线性 O(n + m) 碾压 BF O(n×m) 的震撼差距！"
          ]
        }
      ]
    },

    // =========================================================================
    // 05 矩阵
    // =========================================================================
    {
      id: "matrix",
      num: "05",
      moduleId: "mod-b",
      title: "矩阵",
      motto: "二维矩阵在物理内存里其实是一条一维长带。行优先公式 index = row * cols + col 是连接二维坐标与一维连续内存的唯一桥梁。",
      emblem: "(r, c) → r·cols+c",
      sublabs: [
        {
          id: "access",
          title: "构造、写入和读取矩阵",
          stageTitle: "二维坐标 (row, col) ↔ 一维内存条交互寻址 (点击任意格子)",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "Matrix::index / set / get",
          fileName: "Matrix.cpp",
          code: [
            "int Matrix::index(int r, int c) const {",
            "    if (r < 0 || r >= rows || c < 0 || c >= cols)",
            "        throw std::out_of_range(\"矩阵下标越界\");",
            "    return r * cols + c;            // 行优先展开：跨过 r 整行 + 列偏移 c",
            "}",
            "void Matrix::set(int r, int c, int val) {",
            "    data[index(r, c)] = val;",
            "}",
            "int Matrix::get(int r, int c) const {",
            "    return data[index(r, c)];",
            "}"
          ],
          skeletonCode: [
            "int Matrix::index(int r, int c) const {",
            "    // TODO: 越界抛出 std::out_of_range；返回行优先一维下标",
            "    throw std::logic_error(\"TODO: Matrix::index\");",
            "}"
          ],
          quiz: {
            q: "在一个 3 行 4 列（rows = 3, cols = 4）的行优先矩阵中，元素 (row = 2, col = 1) 存放在一维数组的哪个下标？",
            options: ["2 * 3 + 1 = 7", "2 * 4 + 1 = 9", "1 * 4 + 2 = 6"],
            answer: 1,
            rightFeedback: "答对了！每行有 cols = 4 个元素，前 2 行共占 2 × 4 = 8 格，再加上列偏移 1，正好是 data[9]！",
            wrongFeedback: "小心别把乘数写成 rows！跨过一整行跳过的是“列数 cols”个元素。"
          },
          practice: [
            "直接用鼠标点击画布左侧二维矩阵中的任意格子，实时观察右侧一维连续内存条对应的 `r * cols + c` 槽位点亮！",
            "构造函数校验细节：若 `rows <= 0 || cols <= 0` 应抛 `std::invalid_argument`，且计算 `rows * cols` 时注意大整数乘法溢出检查。"
          ]
        },
        {
          id: "layout",
          title: "行优先与转置",
          stageTitle: "矩阵转置 Matrix::transpose · 维度互换与跨对角线映射",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "Matrix::transpose() const",
          fileName: "Matrix.cpp",
          code: [
            "Matrix Matrix::transpose() const {",
            "    Matrix out(cols, rows);         // ★ 新矩阵维度变为 cols 行 × rows 列",
            "    for (int r = 0; r < rows; ++r) {",
            "        for (int c = 0; c < cols; ++c) {",
            "            out.set(c, r, get(r, c)); // (r, c) 映射到 (c, r)",
            "        }",
            "    }",
            "    return out;",
            "}"
          ],
          skeletonCode: [
            "Matrix Matrix::transpose() const {",
            "    // TODO: 构造 (cols, rows) 结果矩阵，将原 (r, c) 写入新 (c, r)",
            "    throw std::logic_error(\"TODO: Matrix::transpose\");",
            "}"
          ],
          quiz: {
            q: "对一个 2 × 3（2 行 3 列）的非方阵执行转置后，新矩阵的维度以及原 (1, 2) 元素的去向分别是？",
            options: ["仍是 2 × 3，去往 (2, 1) 越界", "变为 3 × 2，原 (1, 2) 写入新矩阵的 (2, 1)", "变为 3 × 2，一维数组内容顺序完全不变"],
            answer: 1,
            rightFeedback: "完全正确！非方阵不能简单在原二维坐标上就地 swap(r,c)，必须构造 cols × rows 新矩阵，且一维内存排布顺序会发生重排！",
            wrongFeedback: "2 行 3 列转置后变成 3 行 2 列，而且按行展开的一维内存顺序也会随之改变哦。"
          },
          practice: [
            "观察画布中 2×3 矩阵转置为 3×2 矩阵时，不仅二维形状翻转，下方的一维连续数组元素次序也发生了洗牌重排！",
            "思考缓存性能：外层循环 `r`、内层循环 `c` 时，`get(r, c)` 是连续顺序读，而 `out.set(c, r)` 是跨步写。"
          ]
        }
      ]
    },

    // =========================================================================
    // 06 广义表
    // =========================================================================
    {
      id: "generalized-list",
      num: "06",
      moduleId: "mod-b",
      title: "广义表",
      motto: "广义表打破了线性表元素只能是原子的限制：同层靠 next 向右串联决定“长度”，遇到子表节点顺着 child 向下潜入决定“深度”。",
      emblem: "child ↓ · next →",
      sublabs: [
        {
          id: "nest",
          title: "顺着 child 下探求深度",
          stageTitle: "广义表二维指针网 (支持输入任意表达式如 (a,(b,(c)),()) 实时解析!)",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "GeneralizedList::depth(const GNode*)",
          fileName: "GeneralizedList.cpp",
          code: [
            "int GeneralizedList::depthNode(const GNode* head) {",
            "    if (head == nullptr) return 1;  // ★ 空表 () 的深度定义为 1",
            "    int maxSub = 0;",
            "    for (const GNode* p = head; p != nullptr; p = p->next) {",
            "        int d = (p->isSublist) ? depthNode(p->child) : 0;",
            "        if (d > maxSub) maxSub = d;",
            "    }",
            "    return 1 + maxSub;              // 当前层括弧 +1",
            "}"
          ],
          skeletonCode: [
            "int GeneralizedList::depthNode(const GNode* head) {",
            "    // TODO: 空表返回 1；原子深 0，子表递归 depthNode(p->child)，返回 1 + maxSub",
            "    throw std::logic_error(\"TODO: GeneralizedList::depth\");",
            "}"
          ],
          quiz: {
            q: "对于广义表 L = (a, (), (b, (c)))，它的表长 length 与深度 depth 分别是多少？",
            options: ["length = 3, depth = 3", "length = 4, depth = 2", "length = 3, depth = 4"],
            answer: 0,
            rightFeedback: "答对了！顶层由 a、()、(b,(c)) 三个元素通过 next 串联，所以表长 = 3；最深分支 (b,(c)) 含两层子表，算上外层共 3 对括号嵌套，深度 = 3！",
            wrongFeedback: "数括号层数即可验证深度：外层 1 层 → (b, ...) 第 2 层 → (c) 第 3 层；空子表 () 深度也是 1，不会超过 3。"
          },
          practice: [
            "在画布输入框中亲自输入 `()`、`(a,b,c)`、`(a,(b,(c,d)),())` 或 `((()))`，实时观察二维 `child ↓ / next →` 盒式指针图与深度递归回升！",
            "特别注意边界：空子表节点 `p->isSublist == true` 但 `p->child == nullptr`，递归进入 `depthNode(nullptr)` 返回 1，使 `(() )` 深度正确算为 2。"
          ]
        },
        {
          id: "count",
          title: "统计广义表原子",
          stageTitle: "广义表全树原子脉冲扫描 countAtoms",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "GeneralizedList::countAtoms(const GNode*)",
          fileName: "GeneralizedList.cpp",
          code: [
            "int GeneralizedList::countAtoms(const GNode* head) {",
            "    int total = 0;",
            "    for (const GNode* p = head; p != nullptr; p = p->next) {",
            "        if (p->isSublist) {",
            "            total += countAtoms(p->child); // 子表：顺 child 潜入累加",
            "        } else {",
            "            total += 1;                    // 原子：计数 +1",
            "        }",
            "    }",
            "    return total;",
            "}"
          ],
          skeletonCode: [
            "int GeneralizedList::countAtoms(const GNode* head) {",
            "    // TODO: 沿 next 遍历同层，原子 +1，子表递归累加 countAtoms(p->child)",
            "    throw std::logic_error(\"TODO: GeneralizedList::countAtoms\");",
            "}"
          ],
          quiz: {
            q: "广义表 L = ((), (a, ()), b) 中共有多少个原子（countAtoms 返回值）？",
            options: ["4 个（把空表也算作原子）", "2 个（只有 a 和 b 是原子，空子表 () 贡献 0 个原子）", "3 个"],
            answer: 1,
            rightFeedback: "完全正确！空子表 () 是 `isSublist == true` 且 `child == nullptr` 的表节点，递归进入后返回 0，绝不能误算成原子。",
            wrongFeedback: "空表 `()` 是没有元素的子表，不是原子哦！只有 `a` 和 `b` 是原子。"
          },
          practice: [
            "对比 `length()`、`depth()` 与 `countAtoms()`：只有 `length()` 不递归下探 `child`（只走顶层 `next`），其余两个都必须对子表递归。"
          ]
        }
      ]
    },

    // =========================================================================
    // 07 树与堆
    // =========================================================================
    {
      id: "tree",
      num: "07",
      moduleId: "mod-b",
      title: "树与堆",
      motto: "二叉树用递归定义自身：前中后序只是访问根节点的时机不同；搜索树靠左小右大剪枝，析构必须后序释放；小顶堆则把完全二叉树直接压进一维数组。",
      emblem: "root / left / right",
      sublabs: [
        {
          id: "traversal",
          title: "二叉树四遍历与高度",
          stageTitle: "二叉树先序 / 中序 / 后序 / 层序队列 & 树高递归",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "BinaryTree::inOrder / preOrder / postOrder / levelOrder / height",
          fileName: "BinaryTree.cpp",
          code: [
            "void BinaryTree::traverse(TreeNode* node, Order ord) {",
            "    if (node == nullptr) return;",
            "    if (ord == PRE)  visit(node->val);  // 先序：根 → 左 → 右",
            "    traverse(node->left, ord);",
            "    if (ord == IN)   visit(node->val);  // 中序：左 → 根 → 右",
            "    traverse(node->right, ord);",
            "    if (ord == POST) visit(node->val);  // 后序：左 → 右 → 根",
            "}",
            "int BinaryTree::height(TreeNode* node) {",
            "    if (!node) return 0;",
            "    return 1 + std::max(height(node->left), height(node->right));",
            "}"
          ],
          skeletonCode: [
            "void BinaryTree::inOrder(TreeNode* node, vector<int>& out) {",
            "    // TODO: 递归基 nullptr；依次递归左子树、记录当前节点、递归右子树",
            "    throw std::logic_error(\"TODO: BinaryTree::inOrder\");",
            "}"
          ],
          quiz: {
            q: "对一棵二叉搜索树（左子树 < 根 < 右子树）执行哪种遍历，输出序列必然是严格递增的？",
            options: ["先序遍历 (Pre-order)", "中序遍历 (In-order)", "后序遍历 (Post-order)"],
            answer: 1,
            rightFeedback: "答对了！中序遍历先访问所有更小的左子树，再访问根，最后访问更大的右子树，天然产生升序序列。",
            wrongFeedback: "想一想“左 < 根 < 右”的大小顺序对应哪一种遍历次序？"
          },
          practice: [
            "在画布上方一键切换「中序」「先序」「后序」「层序 (FIFO队列)」「求树高 height」，对比同样一棵树的访问轨迹差异。",
            "实现 `levelOrder` 时，队列为空树 `root == nullptr` 应直接返回，避免把空指针压入 `std::queue`。"
          ]
        },
        {
          id: "bst",
          title: "搜索树定位与查找",
          stageTitle: "二叉搜索树 SearchTree · 定位插入与折半式查找",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "SearchTree::insert / contains",
          fileName: "SearchTree.cpp",
          code: [
            "TreeNode* SearchTree::insertNode(TreeNode* node, int val) {",
            "    if (node == nullptr) return new TreeNode(val);",
            "    if (val < node->val)",
            "        node->left = insertNode(node->left, val);",
            "    else if (val > node->val)",
            "        node->right = insertNode(node->right, val);",
            "    return node;                    // 相等键忽略，保持唯一性",
            "}",
            "bool SearchTree::contains(int val) const {",
            "    TreeNode* cur = root;",
            "    while (cur) {",
            "        if (val == cur->val) return true;",
            "        cur = (val < cur->val) ? cur->left : cur->right;",
            "    }",
            "    return false;",
            "}"
          ],
          skeletonCode: [
            "TreeNode* SearchTree::insertNode(TreeNode* node, int val) {",
            "    // TODO: 空位 new TreeNode(val)；小于走左，大于走右，返回挂载后的根",
            "    throw std::logic_error(\"TODO: SearchTree::insert\");",
            "}"
          ],
          quiz: {
            q: "如果按升序依次向空 SearchTree 插入 10, 20, 30, 40，树的形态和查找复杂度会变成什么？",
            options: [
              "自动平衡为高度 2 的满二叉树，查找 O(log n)",
              "退化成全部向右倾斜的“单链表”，树高为 n，查找恶化到 O(n)",
              "插入 20 时会报错"
            ],
            answer: 1,
            rightFeedback: "完全正确！普通 BST 没有旋转自平衡机制，有序输入会退化为斜树（点击画布「有序退化演示」可直观体验）。",
            wrongFeedback: "普通 SearchTree 不会自动旋转哦，每次新值都比前面所有节点大，会一直往右下挂。"
          },
          practice: [
            "在输入框键入任意数字插入当前 BST，或查找不存在的值观察它落入哪一个 `nullptr` 空档。"
          ]
        },
        {
          id: "bst-remove",
          title: "搜索树删除与后序析构",
          stageTitle: "BST 三类删除 (含双子后继替换) & ~SearchTree 析构顺序透视",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "SearchTree::remove / ~SearchTree",
          fileName: "SearchTree.cpp",
          code: [
            "TreeNode* SearchTree::removeNode(TreeNode* node, int val) {",
            "    if (!node) return nullptr;",
            "    if (val < node->val) node->left = removeNode(node->left, val);",
            "    else if (val > node->val) node->right = removeNode(node->right, val);",
            "    else {",
            "        if (!node->left)  { TreeNode* r = node->right; delete node; return r; }",
            "        if (!node->right) { TreeNode* l = node->left;  delete node; return l; }",
            "        TreeNode* succ = node->right;",
            "        while (succ->left) succ = succ->left; // 找右子树最小节点(中序后继)",
            "        node->val = succ->val;",
            "        node->right = removeNode(node->right, succ->val);",
            "    }",
            "    return node;",
            "}",
            "void SearchTree::destroy(TreeNode* node) {",
            "    if (!node) return;",
            "    destroy(node->left); destroy(node->right);",
            "    delete node; // ★ 必须后序 delete！先删父节点会丢失左右孩子指针！",
            "}"
          ],
          skeletonCode: [
            "TreeNode* SearchTree::removeNode(TreeNode* node, int val) {",
            "    // TODO: 区分叶子、单孩子顶替、双孩子用右子树最小后继替换并递归删后继",
            "    throw std::logic_error(\"TODO: SearchTree::remove\");",
            "}"
          ],
          quiz: {
            q: "析构释放整棵二叉树 `~SearchTree()` 时，为什么必须采用“后序遍历”的顺序调用 `delete node`？",
            options: [
              "因为后序遍历运行速度比先序快一倍",
              "如果先 `delete node`，再读 `node->left` 和 `node->right` 就是读取已释放内存 (Use-After-Free)，导致崩溃或整棵子树泄漏！",
              "只是代码习惯，先序 delete 完全没问题"
            ],
            answer: 1,
            rightFeedback: "一语中的！点击画布上方「💥 先序 delete 灾难」按钮，亲眼看看先炸毁根节点后，左右两棵子树如何瞬间沦为无法访问的内存泄漏孤岛！",
            wrongFeedback: "点击上方红色的「💥 先序 delete 灾难」试试：根节点被 delete 后，还能安全通过 node->left 找到左子树吗？"
          },
          practice: [
            "分别测试画布中的 4 个经典用例：「删叶子」「删单孩子节点」「删双孩子根节点」「后序安全析构 vs 💥 先序析构灾难」。"
          ]
        },
        {
          id: "heap",
          title: "小顶堆上浮与出堆下沉",
          stageTitle: "小顶堆 MinHeap · 完全二叉树 ↔ 一维数组双视图同步交换",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "MinHeap::siftUp / pop & siftDown",
          fileName: "MinHeap.cpp",
          code: [
            "void MinHeap::siftUp(int i) {",
            "    while (i > 0) {",
            "        int p = (i - 1) / 2;        // 父节点下标",
            "        if (data[i] >= data[p]) break;",
            "        std::swap(data[i], data[p]);",
            "        i = p;",
            "    }",
            "}",
            "int MinHeap::pop() {",
            "    if (data.empty()) throw std::out_of_range(\"空堆\");",
            "    int top = data[0];",
            "    data[0] = data.back(); data.pop_back();",
            "    int i = 0, n = data.size();",
            "    while (2 * i + 1 < n) {         // 至少有左孩子",
            "        int best = 2 * i + 1;",
            "        if (best + 1 < n && data[best + 1] < data[best]) ++best;",
            "        if (data[i] <= data[best]) break;",
            "        std::swap(data[i], data[best]);",
            "        i = best;",
            "    }",
            "    return top;",
            "}"
          ],
          skeletonCode: [
            "void MinHeap::siftUp(int i) {",
            "    // TODO: 循环比较 i 与父节点 (i - 1) / 2，更小则交换上浮",
            "    throw std::logic_error(\"TODO: MinHeap::siftUp\");",
            "}"
          ],
          quiz: {
            q: "小顶堆执行 pop() 弹出最小堆顶 data[0] 后，为什么要先把末尾元素搬到 data[0] 再做 siftDown，而不是直接把所有元素左移一格？",
            options: [
              "整体左移一格不仅耗时 O(n)，还会彻底打乱所有节点 `2*i+1` 的父子层级关系，破坏堆序！",
              "因为 vector 不支持删除第一个元素",
              "末尾元素一定比第二小的元素还小"
            ],
            answer: 0,
            rightFeedback: "太透彻了！完全二叉树的父子关系完全绑定在数组下标计算公式上，整体左移会让原本的兄弟变成父子；而末尾叶子补根保持了结构完整，只需 O(log n) 下沉即可恢复堆序。",
            wrongFeedback: "想想下标映射公式 `left = 2*i + 1`：如果数组每个元素下标都减 1，原来的树结构还成立吗？"
          },
          practice: [
            "在画布中输入自定义数值点击「入堆 push (上浮)」或「出堆 pop (下沉)」，同时观察上方树节点与下方连续数组的同步交换！"
          ]
        }
      ]
    },

    // =========================================================================
    // 08 图
    // =========================================================================
    {
      id: "graph",
      num: "08",
      moduleId: "mod-b",
      title: "图",
      motto: "无向图的邻接矩阵关于主对角线对称。遍历图与遍历树最大的区别是图中可能有环——必须靠 visited 数组守门，且 BFS 必须在入队瞬间就盖章！",
      emblem: "edges[u][v]",
      sublabs: [
        {
          id: "edge",
          title: "建立邻接矩阵与加边",
          stageTitle: "交互式无向图 · 可鼠标拖拽顶点 + 点击矩阵格子实时对称连边",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "Graph::addEdge(int u, int v)",
          fileName: "Graph.cpp",
          code: [
            "bool Graph::addEdge(int u, int v) {",
            "    if (u < 0 || u >= n || v < 0 || v >= n)",
            "        return false;               // 顶点越界拦截",
            "    if (u == v)",
            "        return false;               // 简单无向图拒绝自环",
            "    edges[u][v] = 1;",
            "    edges[v][u] = 1;                // ★ 无向图对称置 1",
            "    return true;",
            "}"
          ],
          skeletonCode: [
            "bool Graph::addEdge(int u, int v) {",
            "    // TODO: 拦截越界与 u == v 自环，对称设置 edges[u][v] = edges[v][u] = 1",
            "    throw std::logic_error(\"TODO: Graph::addEdge\");",
            "}"
          ],
          quiz: {
            q: "在简单无向图的邻接矩阵 `edges` 中，主对角线元素 `edges[i][i]` 应该是什么值？整个矩阵有什么几何性质？",
            options: [
              "对角线全为 1，矩阵是上三角矩阵",
              "对角线全为 0（无自环），且矩阵关于主对角线对称 `edges[u][v] == edges[v][u]`",
              "对角线为顶点编号"
            ],
            answer: 1,
            rightFeedback: "答对了！试着直接点击画布右侧邻接矩阵里的非对角线格子，你会看到 (u,v) 与 (v,u) 镜像同步亮起；点击对角线则会触发自环拦截！",
            wrongFeedback: "简单图不允许顶点自己连自己（自环），所以 `edges[i][i]` 恒为 0。"
          },
          practice: [
            "直接用鼠标拖拽左侧图顶点改变拓扑布局，或点击右侧邻接矩阵任意 `[u][v]` 单元格实时增删无向边！"
          ]
        },
        {
          id: "bfs",
          title: "BFS 广度优先",
          stageTitle: "BFS 波浪推进 & “入队即标 visited” vs 💥“出队才标”重复入队对比",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "Graph::bfs(int start)",
          fileName: "Graph.cpp",
          code: [
            "vector<int> Graph::bfs(int start) const {",
            "    vector<int> order;",
            "    vector<bool> visited(n, false);",
            "    queue<int> q;",
            "    visited[start] = true;          // ★ 入队瞬间立即标记！",
            "    q.push(start);",
            "    while (!q.empty()) {",
            "        int u = q.front(); q.pop();",
            "        order.push_back(u);",
            "        for (int v = 0; v < n; ++v) {",
            "            if (edges[u][v] && !visited[v]) {",
            "                visited[v] = true;  // ★ 绝不可拖到出队时才标！",
            "                q.push(v);",
            "            }",
            "        }",
            "    }",
            "    return order;",
            "}"
          ],
          skeletonCode: [
            "vector<int> Graph::bfs(int start) const {",
            "    // TODO: 借助 queue 与 visited，入队即标记 visited，按编号从小到大扩展邻居",
            "    throw std::logic_error(\"TODO: Graph::bfs\");",
            "}"
          ],
          quiz: {
            q: "在有环图（例如菱形图 0-1, 0-2, 1-3, 2-3）做 BFS 时，如果把 `visited[v] = true` 拖到 `q.pop()` 出队时才执行，顶点 3 会发生什么？",
            options: [
              "完全正常，只入队一次",
              "扩展 1 时 3 入队但未标 visited，紧接着扩展 2 时又把 3 重复塞进队列，导致顶点 3 被重复访问输出两次！",
              "顶点 3 永远不会被访问到"
            ],
            answer: 1,
            rightFeedback: "答对了！点击画布上方「💥 错误示范：出队才标 visited」，立刻看到菱形汇合点被重复塞进队列、输出序列出现脏重复！",
            wrongFeedback: "点击上方红色的「💥 出队才标 visited」按钮看看队列里会出现几个重复的汇合顶点！"
          },
          practice: [
            "在菱形图上对比正确实现与晚标记 Bug，牢记铁律：**BFS 入队即盖章**。"
          ]
        },
        {
          id: "dfs",
          title: "DFS 深度优先",
          stageTitle: "DFS 深度优先递归调用栈与回溯轨迹",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "Graph::visitDepthFirst(int u, ...)",
          fileName: "Graph.cpp",
          code: [
            "void Graph::visitDepthFirst(int u, vector<bool>& visited, vector<int>& out) const {",
            "    visited[u] = true;",
            "    out.push_back(u);               // 刚踏入顶点 u 即记录",
            "    for (int v = 0; v < n; ++v) {",
            "        if (edges[u][v] && !visited[v]) {",
            "            visitDepthFirst(v, visited, out); // 一路深潜到底",
            "        }",
            "    }                               // 无未访问邻居，自动回溯上一层栈帧",
            "}"
          ],
          skeletonCode: [
            "void Graph::visitDepthFirst(int u, vector<bool>& visited, vector<int>& out) const {",
            "    // TODO: 标记并记录 u，递归访问所有相连且未访问的邻居 v",
            "    throw std::logic_error(\"TODO: Graph::visitDepthFirst\");",
            "}"
          ],
          quiz: {
            q: "如果一张无向图包含两个互不相连的连通分量（如 {0,1,2} 与孤岛 {3,4}），仅从起点 0 调用一次 `visitDepthFirst(0, ...)` 会访问到 {3,4} 吗？",
            options: [
              "会，DFS 会自动跳过断路",
              "不会！只从 0 出发只能遍历 0 所在的连通分量；要遍历全图需在外层对所有 `!visited[i]` 循环启动 DFS",
              "会导致无限递归栈溢出"
            ],
            answer: 1,
            rightFeedback: "完全正确！这也是统计无向图“连通分量个数”的标准写法：外层循环触发了几次新的 DFS，图里就有几个连通分量。",
            wrongFeedback: "没有边相连的孤岛在 `edges[u][v]` 中全为 0，单次递归是飞不过去的哦。"
          },
          practice: [
            "切换画布「含孤岛非连通图」用例，观察单源 DFS 停下后哪些孤岛顶点保持未访问状态。"
          ]
        }
      ]
    },

    // =========================================================================
    // 09 查找与哈希
    // =========================================================================
    {
      id: "search",
      num: "09",
      moduleId: "mod-b",
      title: "查找与哈希",
      motto: "折半查找守住闭区间 [low, high]，每次砍掉一半直到 low > high 交错终止；哈希表用桶号直接算位置，C++ 处理负键取模千万提防负余数越界！",
      emblem: "low ≤ high · k%M",
      sublabs: [
        {
          id: "binary",
          title: "折半查找 vs 顺序查找",
          stageTitle: "闭区间 [low, high] 折半卡尺收缩与未命中交错终止",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "binarySearch(const int*, int, int)",
          fileName: "Search.cpp",
          code: [
            "int binarySearch(const int* arr, int size, int target) {",
            "    int low = 0, high = size - 1;   // 闭区间 [low, high]",
            "    while (low <= high) {           // ★ low == high 时区间仍有 1 个元素，必须测！",
            "        int mid = low + (high - low) / 2;",
            "        if (arr[mid] == target) return mid;",
            "        if (arr[mid] < target)  low = mid + 1;",
            "        else                    high = mid - 1;",
            "    }",
            "    return -1;                      // low > high 区间彻底为空",
            "}"
          ],
          skeletonCode: [
            "int binarySearch(const int* arr, int size, int target) {",
            "    // TODO: 维护闭区间 [low, high]，注意防溢出 mid 与 low <= high 循环条件",
            "    throw std::logic_error(\"TODO: binarySearch\");",
            "}"
          ],
          quiz: {
            q: "在闭区间 `[low, high]` 写法中，如果把 `while (low <= high)` 误写成了 `while (low < high)`，查找哪个位置的元素会漏判失败？",
            options: [
              "数组正中间第一个 mid 元素",
              "收缩到最后只剩 1 个元素 `low == high` 时才命中的目标（例如单元素数组 `[42]` 查 `42`，或边界元素）",
              "完全没有区别"
            ],
            answer: 1,
            rightFeedback: "答对了！闭区间 `[3, 3]` 里面明明还装着下标 3 这一个元素，若写 `low < high` 就会不看它直接跳出返回 -1！",
            wrongFeedback: "拿单元素数组 `arr = {42}, size = 1` 查 `42` 代入试试：`low = 0, high = 0`，`low < high` 进得去循环吗？"
          },
          practice: [
            "在画布中分别体验「命中」「未命中 (观察最后一步 low > high 指针交叉)」「顺序查找同台步数对比」。"
          ]
        },
        {
          id: "hash",
          title: "计算桶号与哈希冲突",
          stageTitle: "拉链法哈希表 (CAPACITY = 5) · 负数安全取模与尾插冲突链",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "HashTable::bucketIndex / insert",
          fileName: "HashTable.cpp",
          code: [
            "int HashTable::bucketIndex(int key) const {",
            "    int r = key % CAPACITY;         // ★ C++ 中 -7 % 5 结果是 -2！",
            "    return (r < 0) ? (r + CAPACITY) : r;",
            "}",
            "bool HashTable::insert(int key) {",
            "    int idx = bucketIndex(key);",
            "    Node* cur = buckets[idx];",
            "    Node* tail = nullptr;",
            "    while (cur != nullptr) {",
            "        if (cur->key == key) return false; // 已存在，不重复插入",
            "        tail = cur; cur = cur->next;",
            "    }",
            "    Node* node = new Node(key);",
            "    if (tail == nullptr) buckets[idx] = node;",
            "    else tail->next = node;         // 尾插挂入冲突桶链",
            "    return true;",
            "}"
          ],
          skeletonCode: [
            "int HashTable::bucketIndex(int key) const {",
            "    // TODO: 将任意正负整数 key 安全映射到 [0, CAPACITY - 1]",
            "    throw std::logic_error(\"TODO: HashTable::bucketIndex\");",
            "}"
          ],
          quiz: {
            q: "在 C++11 中，当 CAPACITY = 5、传入负键 key = -7 时，直接用 `buckets[key % CAPACITY]` 访问会发生什么？",
            options: [
              "C++ 会自动返回正余数 3，一切正常",
              "`-7 % 5` 在 C++ 中等于 `-2`（符号随被除数），直接访问 `buckets[-2]` 造成数组负下标越界崩溃！",
              "`-7 % 5` 等于 `2`"
            ],
            answer: 1,
            rightFeedback: "非常关键！与 Python 不同，C++11 规定整数取模符号与被除数相同（`-7 % 5 == -2`），必须加 `CAPACITY` 修正为 `+3`！点击画布「💥 负数直接 % 崩溃」可直观验证。",
            wrongFeedback: "注意语言差异：Python 的 `-7 % 5` 是 `3`，但 C/C++ 的 `-7 % 5` 是 `-2`！"
          },
          practice: [
            "在画布中输入正数（如 `12, 7, 17` 连续撞入 `2` 号桶）以及负数（如 `-7, -12`），验证安全取模与去重尾插逻辑。"
          ]
        },
        {
          id: "hash-remove",
          title: "删除哈希键与逐桶析构",
          stageTitle: "哈希桶首/链中节点删除 & ~HashTable 全表堆内存回收",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "HashTable::remove / ~HashTable",
          fileName: "HashTable.cpp",
          code: [
            "bool HashTable::remove(int key) {",
            "    int idx = bucketIndex(key);",
            "    Node* cur = buckets[idx];",
            "    Node* prev = nullptr;",
            "    while (cur != nullptr) {",
            "        if (cur->key == key) {",
            "            if (prev == nullptr) buckets[idx] = cur->next; // 删桶首节点",
            "            else prev->next = cur->next;                   // 删链中节点",
            "            delete cur;",
            "            return true;",
            "        }",
            "        prev = cur; cur = cur->next;",
            "    }",
            "    return false;",
            "}",
            "HashTable::~HashTable() {",
            "    for (int i = 0; i < CAPACITY; ++i) {",
            "        Node* cur = buckets[i];",
            "        while (cur) { Node* nxt = cur->next; delete cur; cur = nxt; }",
            "    }",
            "}"
          ],
          skeletonCode: [
            "bool HashTable::remove(int key) {",
            "    // TODO: 定位桶 idx，区分桶首 (prev == nullptr) 与链中节点摘除并 delete",
            "    throw std::logic_error(\"TODO: HashTable::remove\");",
            "}"
          ],
          quiz: {
            q: "在析构函数 `~HashTable()` 释放某条桶链表时，为什么必须先写 `Node* nxt = cur->next;` 再写 `delete cur; cur = nxt;`？",
            options: [
              "如果先 `delete cur;`，再访问 `cur->next` 就是典型的 Use-After-Free（读取已释放堆块），在调试分配器下会直接崩溃！",
              "为了少循环一次",
              "因为 delete 会把指针自动置为 nullptr"
            ],
            answer: 0,
            rightFeedback: "答对了！`delete cur` 之后 `cur` 所指内存块已归还给操作系统/堆管理器，绝不可再解引用 `cur->next`（而且 `delete` 也不会自动把指针变量改成 nullptr）。",
            wrongFeedback: "一旦执行了 `delete cur;`，`cur->next` 这块内存就已经失效了，再读它就是未定义行为！"
          },
          practice: [
            "分别演练「删桶首节点」「删桶链中间节点」以及「执行 ~HashTable 逐桶清空堆内存」。"
          ]
        }
      ]
    },

    // =========================================================================
    // 10 排序
    // =========================================================================
    {
      id: "sort",
      num: "10",
      moduleId: "mod-b",
      title: "排序",
      motto: "排序的每一步都有一个马上能检查的不变式：冒泡每轮把最大值钉死在末尾，快排分区一次锁定一个基准的最终坐标，归并把两段有序区间稳稳合流。",
      emblem: "比较 → 移动",
      sublabs: [
        {
          id: "bubble",
          title: "冒泡的一轮与剪枝",
          stageTitle: "冒泡排序 bubbleSort · 相邻逆序交换与末尾有序区生长",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "bubbleSort(int* data, int size)",
          fileName: "Sort.cpp",
          code: [
            "void bubbleSort(int* data, int size) {",
            "    for (int pass = 0; pass < size - 1; ++pass) {",
            "        bool swapped = false;",
            "        for (int j = 0; j < size - 1 - pass; ++j) {",
            "            if (data[j] > data[j + 1]) { // 严格大于才交换，保持相等元素相对稳定",
            "                std::swap(data[j], data[j + 1]);",
            "                swapped = true;",
            "            }",
            "        }",
            "        if (!swapped) break;        // ★ 本轮零交换说明全局已有序，提前结束！",
            "    }",
            "}"
          ],
          skeletonCode: [
            "void bubbleSort(int* data, int size) {",
            "    // TODO: 外层轮次 pass，内层比较 [0, size-1-pass)，配合 swapped 提前剪枝",
            "    throw std::logic_error(\"TODO: bubbleSort\");",
            "}"
          ],
          quiz: {
            q: "为什么冒泡排序比较相邻元素时要写 `data[j] > data[j + 1]` 而不是 `>=`？",
            options: [
              "写 `>=` 会导致死循环",
              "写 `>` 可以保证两个相等元素不会互相跨越交换，从而维持冒泡排序的“稳定性 (Stability)”，也减少无谓交换",
              "C++ 不支持 `>=` 运算符"
            ],
            answer: 1,
            rightFeedback: "答对了！排序稳定性的关键就在于相等键不打乱原有先后顺序，多写一个等号就会把原本稳定的算法写成不稳定！",
            wrongFeedback: "如果两个相等元素 `3ₐ` 和 `3ᵦ` 相遇，`>=` 会把它们颠倒成 `3ᵦ, 3ₐ`，破坏稳定性。"
          },
          practice: [
            "切换画布「近乎有序数组」用例，观察 `swapped == false` 如何让原本 O(n²) 的冒泡在 O(n) 一轮扫描后立即停机。"
          ]
        },
        {
          id: "quick",
          title: "快排分区与递归树",
          stageTitle: "快速排序 Lomuto 分区 partition & 闭区间递归分裂树",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "partition & quickSortRange",
          fileName: "Sort.cpp",
          code: [
            "int partition(int* data, int low, int high) {",
            "    int pivot = data[high];         // 选末尾元素为基准",
            "    int i = low;                    // [low, i-1] 维护 <= pivot 区",
            "    for (int j = low; j < high; ++j) {",
            "        if (data[j] < pivot) {",
            "            std::swap(data[i], data[j]);",
            "            ++i;",
            "        }",
            "    }",
            "    std::swap(data[i], data[high]); // 基准一步到位落入最终下标 i",
            "    return i;",
            "}",
            "void quickSortRange(int* data, int low, int high) {",
            "    if (low >= high) return;        // 区间 <= 1 个元素自然有序",
            "    int p = partition(data, low, high);",
            "    quickSortRange(data, low, p - 1);  // ★ 基准 p 已归位，左右递归绝不再包含 p！",
            "    quickSortRange(data, p + 1, high);",
            "}"
          ],
          skeletonCode: [
            "int partition(int* data, int low, int high) {",
            "    // TODO: 选 data[high] 为基准，把小于基准的元素归拢到左侧，返回基准最终下标",
            "    throw std::logic_error(\"TODO: partition\");",
            "}"
          ],
          quiz: {
            q: "在 `quickSortRange(data, low, high)` 拿到基准归位下标 `p` 后，如果把左半边递归误写成了 `quickSortRange(data, low, p)`（包含了 p），什么时候会栈溢出死循环？",
            options: [
              "当基准恰好落到 `p == high` 时，子调用 `(low, high)` 区间丝毫未缩小，无限递归直到爆栈！",
              "永远不会有问题",
              "只有空数组才会出问题"
            ],
            answer: 0,
            rightFeedback: "答对了！`partition` 的核心保证就是 `data[p]` 已经钉死在全局最终位置上，左右子区间必须是 `[low, p - 1]` 和 `[p + 1, high]`，每层严格至少减少 1 个元素！",
            wrongFeedback: "试想当前数组 `[1, 2, 3]`，`high = 2`，`partition` 返回 `p = 2`，如果还传 `(low, p)`，参数岂不是又变回 `(0, 2)` 无限循环了？"
          },
          practice: [
            "切换画布「单轮 partition 透视」与「完整快排递归区间树」，观察绿色基准柱如何把区间一分为二。"
          ]
        },
        {
          id: "merge",
          title: "归并合并与三大排序竞速",
          stageTitle: "归并排序 mergeRange (带 3ₐ/3ᵦ 稳定性证明) & 三大排序同屏竞速",
          badgeType: "完整实现 ⇄ 练习骨架",
          funcName: "mergeRange & mergeSortRange",
          fileName: "Sort.cpp",
          code: [
            "void mergeRange(int* data, int* temp, int low, int mid, int high) {",
            "    int i = low, j = mid + 1, k = low;",
            "    while (i <= mid && j <= high) {",
            "        if (data[i] <= data[j])     // ★ <= 相等优先取左段，保证归并稳定！",
            "            temp[k++] = data[i++];",
            "        else",
            "            temp[k++] = data[j++];",
            "    }",
            "    while (i <= mid)  temp[k++] = data[i++]; // 收尾左段剩余",
            "    while (j <= high) temp[k++] = data[j++]; // 收尾右段剩余",
            "    for (int t = low; t <= high; ++t) data[t] = temp[t];",
            "}"
          ],
          skeletonCode: [
            "void mergeRange(int* data, int* temp, int low, int mid, int high) {",
            "    // TODO: 双指针合并 [low..mid] 与 [mid+1..high] 到 temp（相等先取左边），再拷回 data",
            "    throw std::logic_error(\"TODO: mergeRange\");",
            "}"
          ],
          quiz: {
            q: "合并左半有序区间 `[2, 3ₐ]` 与右半有序区间 `[1, 3ᵦ]` 时，第 4 行写 `data[i] <= data[j]` 的关键意义是什么？",
            options: [
              "当 `3ₐ == 3ᵦ` 时优先先拿左半边的 `3ₐ` 放入 temp，确保相同键值元素的先后次序永不颠倒（稳定排序）",
              "如果不加等号，会有元素漏掉不拷贝",
              "为了让空间复杂度变成 O(1)"
            ],
            answer: 0,
            rightFeedback: "完全正确！在画布上观察带角标的 `3ₐ` 与 `3ᵦ`：正因为 `<=` 先取左段，`3ₐ` 稳稳排在 `3ᵦ` 前面！",
            wrongFeedback: "看画布里的 `3ₐ`（来自左段）和 `3ᵦ`（来自右段）：如果写成 `<`，相等时就会先拿右边的 `3ᵦ` 跑到前面去啦。"
          },
          practice: [
            "点击画布上方「⚔️ 冒泡 vs 快排 vs 归并同屏竞速」，在 12 元逆序/随机数据集上直观对比 O(n²) 与 O(n log n) 的比较与写入次数差距！",
            "注意工程优化：`mergeSort` 入口处只 `new int[size]` 分配一次 `temp` 缓冲并在各层递归复用，避免每次 `mergeRange` 反复 `new/delete`。"
          ]
        }
      ]
    }
  ];
})(window);
