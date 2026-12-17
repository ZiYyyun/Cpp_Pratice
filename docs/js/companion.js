(function (global) {
  "use strict";

  var DSL = global.DSL;
  var esc = DSL.esc;

  // ===========================================================================
  // Deep Core-Logic Knowledge Base for All 10 Chapters & 30 Sublabs
  // ===========================================================================
  var CHAPTER_INTRO = {
    "pointers": "欢迎来到 <strong>第 01 章 · 指针与数组</strong>！记住一句话：C++ 里的指针不是普通整数，它是<strong>带步长刻度的内存激光笔</strong>——<code>p + 1</code> 跨过的永远是 <code>sizeof(*p)</code> 个字节！",
    "lists": "进入 <strong>第 02 章 · 线性表</strong>！这里是数据结构第一次大分野：<strong>顺序表</strong>靠连续下标吃饭（读快、插删要搬家）；<strong>单链表</strong>靠 <code>next</code> 牵线（插删只需改两条线，但千万别把顺序写反断链！）。",
    "stack-queue": "来到 <strong>第 03 章 · 栈与队列</strong>！它们其实是“戴上镣铐的线性表”：<strong>栈</strong>只许在栈顶 <code>top</code> 进出（后进先出）；<strong>队列</strong>在 <code>rear</code> 进、<code>front</code> 出（先进先出）。越受限，秩序越清晰！",
    "strings": "欢迎进入 <strong>第 04 章 · 串与模式匹配</strong>！从 C 风格字符串的 <code>'\\0'</code> 封口铁律，到算法史上最优雅的滑尺魔法——<strong>KMP 算法</strong>，看我们怎么让主串指针 <code>i</code> 永不倒退！",
    "matrix": "进入 <strong>第 05 章 · 矩阵</strong>！物理内存没有二维平面，只有一条细长的一维字节带。行优先公式 <code>r * cols + c</code> 就是把二维网格折叠进一维内存的虫洞坐标！",
    "generalized-list": "来到 <strong>第 06 章 · 广义表</strong>！列表里还能套列表：横向顺着 <code>next →</code> 数的是<strong>表长</strong>，纵向顺着 <code>child ↓</code> 潜入算的是<strong>嵌套深度</strong>。试着在输入框自己敲个括号表达式看它长出二维树网！",
    "tree": "进入重头戏 <strong>第 07 章 · 树与堆</strong>！前中后序本质是递归栈经过节点的三次时机；BST 靠左小右大每次砍半；而<strong>小顶堆</strong>更是绝妙——连指针都省了，直接用数组下标 <code>2*i+1</code> 隐式建树！",
    "graph": "欢迎来到 <strong>第 08 章 · 图</strong>！树是无环的层级，图是有环的网络。你可以直接用鼠标拖拽顶点、点击邻接矩阵连边——但遍历时千万记住：<strong>有环必设 visited，BFS 入队即盖章</strong>！",
    "search": "进入 <strong>第 09 章 · 查找与哈希</strong>！折半查找靠有序性每次砍半，守死闭区间 <code>[low, high]</code>；哈希表更狠，直接拿 <code>key % M</code> 算地址——不过在 C++ 里遇到负数取模可得小心负余数刺客！",
    "sort": "压轴大章 <strong>第 10 章 · 排序</strong>！看柱子做弧线交换时重点盯住<strong>不变式</strong>：冒泡每轮钉死一个末尾最大值，快排每次 partition 把基准一步送回老家，归并靠 <code>&lt;=</code> 守护相等元素的先后稳定性！"
  };

  var SUBLAB_INSIGHT = {
    "pointers/offset": {
      enter: "盯紧优先级分水岭：<code>*(p + 2)</code> 有括号，先在地址上跨 2 格到 <code>arr[3]</code> 取出 <strong>40</strong>；<code>*p + 2</code> 没括号，<code>*</code> 抢先取出 <strong>20</strong> 再加 2 得 <strong>22</strong>！",
      aha: "把 <code>*</code> 想成“开箱取物”，把 <code>+ 2</code> 想成“往右走两步”：<code>*(p+2)</code> 是先走两步再开箱；<code>*p+2</code> 是原地开箱拿出数字后加 2！",
      trap: "最危险的是越界解引用 <code>*(arr + 5)</code>！C++ 编译器不检查数组下标，读出来的是栈帧上的随机脏数据。"
    },
    "pointers/walk": {
      enter: "物理数组有 5 格，不代表全部有效！<code>size</code> 才是逻辑边界。直接<strong>用鼠标点击画布里的有效数组格子</strong>，我可以带你瞬移到那一轮循环！",
      aha: "半开区间 <code>for (int i = 0; i &lt; size; ++i)</code> 的美妙在于：循环次数恰好等于 <code>size</code>，且当 <code>size == 0</code> 时一次都不进循环，天然防空表崩溃！",
      trap: "千万别手滑写成 <code>i &lt;= size</code>！多跑那一轮就会踩进未初始化的 <code>0xCCCCCCCC</code> 垃圾内存。"
    },
    "lists/sequential": {
      enter: "顺序表 <code>MyArray</code> 就像一排提前占好的连座电影票：<code>pushBack</code> 直接坐进第 <code>[size]</code> 号空座，<code>popBack</code> 只需把 <code>--size</code> 警戒线往左挪一格，连擦黑板都省了，统统 <code>O(1)</code>！",
      aha: "为什么尾删不用把原格清零？因为所有读取都先查 <code>idx &lt; size</code>，警戒线外的旧数字就像被拉黑的前任，逻辑上已经彻底隐形啦！",
      trap: "满表 <code>size == CAPACITY</code> 时如果不拦截还硬写 <code>data[size]</code>，就会直接踩坏栈上紧挨着的其他变量！"
    },
    "lists/array-insert": {
      enter: "顺序表在中间插队代价可不小——后面的人全得往右挪一格腾位子！注意搬家顺序必须<strong>从后往前倒着挪</strong>（<code>i = size - 1</code> 递减到 <code>idx</code>）。",
      aha: "倒着挪就像车队倒车腾车位：最后那辆先退进空位，前面的车才有空位退；如果正着挪，第一辆车一退就把第二辆车撞扁覆盖了！",
      trap: "不信正着挪会出事？点一下那个红色的「💥 从前往后右移」，看第一个数字怎么像病毒一样复制占满整张表！"
    },
    "lists/linked": {
      enter: "单链表插入的黄金口诀：<strong>先牵下家，再改上家</strong>！也就是先让 <code>newNode->next = p->next</code> 保住后半截链表，再让 <code>p->next = newNode</code> 接上新节点。",
      aha: "就像接力赛交接棒：新队员必须先伸手抓住后面队友的绳子（<code>p->next</code>），前面队长 <code>p</code> 才能松手改牵新队员，否则后面整队人就失联飘进太空了！",
      trap: "顺序写反不仅丢掉后半截造成内存泄漏，还会让 <code>newNode->next</code> 指向自己变成死循环！快点红色按钮体验一下！"
    },
    "lists/list-remove": {
      enter: "C++ 没有自动收垃圾的 GC！从单链表摘掉一个节点需要三步曲：① <code>temp = p->next</code> 揪住它；② <code>p->next = temp->next</code> 绕过它；③ <code>delete temp</code> 把堆内存还给系统！",
      aha: "如果直接写 <code>p->next = p->next->next</code>，表面上链表通了，但被跳过的那个节点就像断了线的风筝，谁也找不到它的地址去 <code>delete</code>，永久泄漏！",
      trap: "别忘了删头节点 <code>pos == 0</code> 时没有前驱 <code>p</code>，要单独挪动 <code>head = head->next</code> 再 <code>delete</code> 原头节点哦。"
    },
    "stack-queue/stack": {
      enter: "链栈为什么要拿单链表的<strong>表头</strong>当栈顶 <code>top</code>？因为单链表在表头插入和删除都不用找前驱，<code>push</code> 和 <code>pop</code> 全是纯粹的 <code>O(1)</code> 指针秒切！",
      aha: "想象一摞自助餐盘子：最后放上去的那只盘子（<code>top</code>）永远第一个被拿走，这就是 <strong>LIFO (Last-In, First-Out)</strong>。",
      trap: "空栈（<code>top == nullptr</code>）时调 <code>pop</code> 或 <code>peek</code> 必须立刻返回 <code>false</code>，否则解引用 <code>top->data</code> 当场段错误！"
    },
    "stack-queue/queue": {
      enter: "链队列两头开工：<code>rear</code> 在表尾接新人，<code>front</code> 在表头送老人。这里藏着全书最经典的面试必考边界——<strong>当最后 1 个节点出队时，<code>rear</code> 还在指着谁？</strong>",
      aha: "队列只剩 1 个人时，<code>front</code> 和 <code>rear</code> 指的是同一个人！他出队被 <code>delete</code> 后，<code>front</code> 变空了，如果不顺手写 <code>if (!front) rear = nullptr;</code>，<code>rear</code> 就成了指着坟墓的悬垂野指针！",
      trap: "点一下画布上方「💥 漏置空 rear 悬垂野指针」，看右下角硅基雷达怎么抓捕这个 Use-After-Free 隐患！"
    },
    "stack-queue/circular": {
      enter: "普通数组队列出队后前面留空位、后面却撞墙，叫“假溢出”。循环队列用一句封神公式 <code>(idx + 1) % CAPACITY</code> 把直尺掰弯成圆环，尾指针到底自动绕回 <code>[0]</code>！",
      aha: "看左边的圆环拨盘和右边的数组：空队时 <code>front == rear</code>，满队绕一圈回来还是 <code>front == rear</code>！所以我们维护一个 <code>size</code> 计数器，空满瞬间一清二楚！",
      trap: "如果不存 <code>size</code> 变量，就必须牺牲 1 个空槽位，用 <code>(rear + 1) % CAP == front</code> 来判满。"
    },
    "strings/assign": {
      enter: "C 风格顺序串的灵魂守门员是末尾那个看不见的 <code>'\\0'</code>（数值 0）！存 5 个字母必须申请 <strong>5 + 1 = 6 字节</strong>。",
      aha: "<code>cout</code> 打印 <code>char*</code> 时根本不知道长度，它只管闭着眼往后读，直到撞上 <code>'\\0'</code> 才急刹车！",
      trap: "另外在 <code>assign</code> 里一定要先拷完新缓冲区再 <code>delete[]</code> 旧指针，防止自己赋给自己 <code>s.assign(s.c_str())</code> 时先把源数据删没了！"
    },
    "strings/bf": {
      enter: "BF 朴素匹配最老实，也最吃亏：一旦在模式串末尾失配，主串指针 <code>i</code> 居然要一路倒退回本轮起点的下一格 <code>i - j + 1</code>，把刚看过的字符全重看一遍！",
      aha: "为什么回退公式是 <code>i - j + 1</code>？因为本轮已经携手走了 <code>j</code> 步，<code>i - j</code> 就是本轮起点，<code>+ 1</code> 就是挪到下一格重头试探！",
      trap: "遇到像 <code>AAAAAAB</code> 匹配 <code>AAAB</code> 这种重复前缀串，BF 每次都在最后一刻功亏一篑倒退，退化成 <code>O(n×m)</code> 龟速！"
    },
    "strings/next-table": {
      enter: "KMP 的秘密武器就是这张只跟模式串自己有关的 <code>next</code> 表！<code>next[j]</code> 回答一个终极问题：<strong>当第 j 位失配时，前面已匹配的子串里有多长的前缀恰好等于后缀？</strong>",
      aha: "采用 <code>next[0] = -1</code> 哨兵约定超省心：当连第 0 位都失配时，<code>j</code> 变成 <code>-1</code>，下一轮刚好触发 <code>++i; ++j</code>，主串进 1、模式串归 0，逻辑严丝合缝！",
      trap: "记住只看相等<strong>真</strong>前缀和<strong>真</strong>后缀（不能包含整个子串本身），否则模式串原地踏步就死循环啦！"
    },
    "strings/kmp": {
      enter: "见证奇迹的时刻！盯紧上方主串的绿色指针 <code>i</code>——无论发生多少次失配，<strong><code>i</code> 永远只往右走，一步都不倒退</strong>！下方的模式串滑轨直接利用 <code>j = next[j]</code> 滑到最长公共前缀处接力比对！",
      aha: "因为失配前那一段主串刚跟模式串后缀对上过，而模式串前缀又等于这段后缀，所以前缀滑过来天然就已经和主串对齐匹配好了，根本不用重查！",
      trap: "点「⚔️ 碾压用例 AAAAAAAAB」，对比仪表盘里 KMP 和 BF 的比较次数，线性 <code>O(n+m)</code> 的降维打击一目了然！"
    },
    "matrix/access": {
      enter: "试试<strong>直接用鼠标点击画布左侧二维矩阵里的任意格子</strong>！每次点击我都会为你点亮它在下方一维连续内存条里的真实物理落点 <code>r * cols + c</code>。",
      aha: "行优先公式为什么乘的是列数 <code>cols</code> 而不是行数 <code>rows</code>？因为每往下跨 1 行，跳过的是整整一排（<code>cols</code> 个）元素呀！",
      trap: "边界检查绝不能只查 <code>r * cols + c &lt; total</code>！比如 3×4 矩阵传 <code>(1, 4)</code> 算出来是 8 没超 12，但其实列号已经越界窜到第 2 行去了！"
    },
    "matrix/layout": {
      enter: "矩阵转置 <code>transpose()</code> 把 <code>2×3</code> 翻成 <code>3×2</code>：不仅二维坐标从 <code>(r, c)</code> 变成 <code>(c, r)</code>，仔细看底部两排一维内存数字——它们在物理内存里的排队顺序也彻底重洗了！",
      aha: "非方阵转置千万不能在原数组上就地 <code>swap</code>，老老实实构造一个 <code>Matrix out(cols, rows)</code> 新对象写入最稳妥。",
      trap: "构造新矩阵时别把参数顺序写反了：原矩阵是 <code>(rows, cols)</code>，转置矩阵必须是 <code>(cols, rows)</code>！"
    },
    "generalized-list": {},
    "generalized-list/nest": {
      enter: "广义表最容易晕的就是<strong>表长 vs 深度</strong>！看画布里的箭头颜色：紫色 <code>next →</code> 只在顶层横着走，数出来是表长；绿色 <code>child ↓</code> 往地下钻，钻得最深那条线才是深度！",
      aha: "速算深度的终极作弊招：直接数表达式里<strong>最多嵌套了几层括号</strong>！比如 <code>()</code> 一层括号深度就是 1，<code>((()))</code> 三层括号深度就是 3！",
      trap: "空子表节点 <code>()</code> 的 <code>isSublist == true</code> 且 <code>child == nullptr</code>，递归进去必须返回 1，否则 <code>(())</code> 的深度就会少算 1 层！"
    },
    "generalized-list/count": {
      enter: "统计全表原子 <code>countAtoms</code> 就像全屋大扫除：遇到普通原子就 <code>+1</code>，遇到子表盒子就顺着 <code>child ↓</code> 打开盒子把里面的原子全加起来！",
      aha: "特别留意空盒子 <code>()</code>：它是子表但里面空无一物，打开后返回 0 个原子——千万别把空表 <code>()</code> 误当成一个原子计数哦！",
      trap: "你可以在上方输入框自己改写任意广义表表达式，点击按钮看我的解析器实时把它变成二维指针图！"
    },
    "tree/traversal": {
      enter: "先序、中序、后序其实走的是<strong>完全相同的递归路线</strong>！每个节点都会被经过 3 次：刚进门就喊名字叫<strong>先序</strong>，逛完左子树回来喊叫<strong>中序</strong>，左右都逛完临出门才喊叫<strong>后序</strong>！",
      aha: "层序遍历则完全不用递归栈，它改用<strong>队列 Queue</strong>：父亲出队时把左右孩子排进队尾，天然就是按层剥洋葱！",
      trap: "求树高 <code>height</code> 其实就是后序汇总：先等左右孩子报上高度，自己取 <code>max</code> 再加 1。"
    },
    "tree/bst": {
      enter: "二叉搜索树 BST 把折半查找搬进了动态树里：每到一个节点，比它小就往左拐（瞬间扔掉整棵右子树），比它大就往右拐！",
      aha: "BST 中序遍历一定得到从小到大的有序序列——这就是“搜索树”名字的由来！",
      trap: "但如果喂给它已经排好序的 <code>10, 20, 30, 40</code>，BST 就会退化成一根歪脖子树（单链表），查找瞬间跌回 <code>O(n)</code>！"
    },
    "tree/bst-remove": {
      enter: "本章两大硬骨头：① 删双孩子节点怎么不断序？找<strong>右子树最小节点（中序后继）</strong>上来篡位顶替！② 析构整棵树为什么必须用<strong>后序</strong>？",
      aha: "中序后继因为“比左子树都大，又比右子树其余所有人都小”，坐上根宝座后全树大小规矩纹丝不乱！",
      trap: "点那个红色的「💥 先序 delete 析构灾难」看看：如果先拆掉树根 <code>delete node</code>，左右两棵子树瞬间变成断线孤岛，内存泄漏拉满！"
    },
    "tree/heap": {
      enter: "小顶堆 <code>MinHeap</code> 是空间利用大师：不用一个指针，直接用连续数组存完全二叉树！下标 <code>i</code> 的老爸是 <code>(i-1)/2</code>，左右娃是 <code>2i+1</code> 和 <code>2i+2</code>！",
      aha: "新元素入堆放末尾，比老爸小就一路<strong>上浮 siftUp</strong>；弹出最小堆顶后，把末尾元素拎到根部，每次挑<strong>更小的那个孩子</strong>交换一路<strong>下沉 siftDown</strong>！",
      trap: "下沉时一定要跟左右孩子里<strong>更小</strong>的那个换！如果换了较大的孩子上来当爹，新爹比另一个孩子大，堆序当场破功！"
    },
    "graph/edge": {
      enter: "这可是全站最好玩的画布之一！你可以<strong>按住左侧顶点自由拖拽</strong>，也可以<strong>直接点击右侧邻接矩阵的 0/1 格子</strong>实时连边或断边！",
      aha: "无向图里 A 连 B 等于 B 连 A，所以每次点 <code>edges[u][v]</code>，对角线另一侧的镜像格 <code>edges[v][u]</code> 都会同步翻转！",
      trap: "试试点一下主对角线上的格子（比如 <code>[2][2]</code>），看看我的自环防御护盾怎么拦截 <code>u == v</code>！"
    },
    "graph/bfs": {
      enter: "图的 BFS 有一条铁血军规：<strong>顶点入队的那一瞬间，必须立刻把 <code>visited[v] = true</code> 盖上章</strong>，绝不能拖到出队时才盖！",
      aha: "就像发演唱会门票：人刚排进检票队就得登记“已领票”，如果等他排到窗口才登记，排在中间那会儿别的入口又会给他重发一张票！",
      trap: "点「💥 错误示范：出队才标 visited」，看菱形图汇合点 <code>3</code> 怎么被塞进队列两次造成脏重复输出！"
    },
    "graph/dfs": {
      enter: "DFS 深度优先是一条道走到黑的探险家：只要还有没去过的邻居就一直递归往深处钻，撞到死胡同才顺着 C++ 调用栈退回上一个岔路口！",
      aha: "如果图断成了几座孤岛（非连通图），从 0 出发一次 DFS 只能扫完第一座岛；外层套个循环扫所有 <code>!visited[i]</code>，启动几次 DFS 就有几个连通分量！",
      trap: "有环图做 DFS 如果忘了标 <code>visited</code>，就会在两个相邻顶点之间无限仰卧起坐直到 Call Stack 爆栈！"
    },
    "search/binary": {
      enter: "折半查找最稳健的闭区间写法：<code>low = 0, high = size - 1</code>，循环条件死守 <strong><code>while (low &lt;= high)</code></strong>！",
      aha: "为什么必须带等号 <code>&lt;=</code>？因为当收缩到 <code>[6, 6]</code> 时，闭区间里明明还蹲着下标 6 这最后一个嫌疑人，不审他就跳出岂不是冤假错案！",
      trap: "试着查一个不存在的数（比如 <code>50</code>），看最后一步 <code>low</code> 和 <code>high</code> 左右交错擦肩而过的瞬间——那就是区间彻底归零的信号！"
    },
    "search/hash": {
      enter: "哈希表拿键值直接算桶号，平均一步到位！但在 C++11 里写 <code>bucketIndex</code> 有个超级隐蔽的语言刺客——<strong>负数取模</strong>！",
      aha: "在数学和 Python 里 <code>-7 % 5 = 3</code>，但在 C++ 里余数符号跟着被除数走，<code>-7 % 5 == -2</code>！必须加一句 <code>if (r &lt; 0) r += CAPACITY;</code> 把它拉回正轨！",
      trap: "拉链法插入前别忘了先把整条桶链扫一遍去重，已存在的 <code>key</code> 绝不重复挂入。"
    },
    "search/hash-remove": {
      enter: "从拉链哈希表删节点要分清身份：如果是<strong>桶首大弟子</strong>（<code>prev == nullptr</code>），得直接改桶数组 <code>buckets[idx] = cur->next</code>；如果是链中节点才改 <code>prev->next</code>！",
      aha: "析构整张哈希表 <code>~HashTable()</code> 时，挨个桶顺藤摸瓜：先用 <code>nxt = cur->next</code> 抓稳下一棒，再安全 <code>delete cur</code>！",
      trap: "要是先 <code>delete cur</code> 再读 <code>cur->next</code>，那就是在坟头问路（Use-After-Free），必崩无疑！"
    },
    "sort/bubble": {
      enter: "看柱子做抛物线交换了吗？冒泡每一轮都把当前最大的柱子一路推到最右边绿色锁定区。加上 <code>bool swapped</code> 哨兵后，一旦某轮零交换就当场下班！",
      aha: "相邻比较坚持写严格大于 <code>data[j] &gt; data[j+1]</code>：相等的两根柱子相遇时互不越位，这就是冒泡排序<strong>稳定</strong>的秘诀！",
      trap: "切换「已排好序」用例试试：带了 <code>swapped</code> 剪枝的冒泡只扫一轮 <code>O(n)</code> 就潇洒收工！"
    },
    "sort/quick": {
      enter: "快速排序的灵魂全在 <code>partition</code>：选末尾当基准 <code>pivot</code>，双指针扫一遍把比它小的全归拢到左边，最后把基准换到分界点 <code>p</code>——<strong>这一换，基准一辈子都不用再动了</strong>！",
      aha: "正因为下标 <code>p</code> 已经钉死在全局最终位置，左右递归必须是 <code>[low, p - 1]</code> 和 <code>[p + 1, high]</code>，两边都把 <code>p</code> 排除在外！",
      trap: "如果递归区间手滑把 <code>p</code> 又包了进去（比如写成 <code>(low, p)</code>），一旦 <code>p == high</code> 区间没缩小，立刻无限递归爆栈！"
    },
    "sort/merge": {
      enter: "盯紧画布上带角标的两兄弟 <strong><code>3ₐ</code></strong>（左段）和 <strong><code>3ᵦ</code></strong>（右段）！合并时因为写了 <code>data[i] &lt;= data[j]</code>，相等时左边的 <code>3ₐ</code> 优先进 <code>temp</code>，顺序稳如泰山！",
      aha: "还可以点上方的「⚔️ 冒泡 vs 快排 vs 归并同屏实测」，直观感受分治 <code>O(n log n)</code> 是怎么按着平方级 <code>O(n²)</code> 摩擦的！",
      trap: "工程写归并排序时，<code>temp</code> 辅助数组一定要在最外层一次性 <code>new</code> 好传进去复用，千万别在每次递归里反复 <code>new / delete</code>！"
    }
  };

  var JOKES = [
    "别戳我脑袋啦！我的底层类型是 <code>const PointerSprite* const</code>，指向和灵魂都不可修改~ ✨",
    "C++ 程序员最浪漫的情话：哪怕全世界都 <code>delete</code> 了，我的指针依然记住你的十六进制地址（虽然那叫悬垂野指针，千万别学！）。",
    "知道为什么树在计算机里都是倒着长的（根在顶、叶在底）吗？因为早期先驱在纸上画树时懒得在上面留空行！🌳",
    "你可以按住我的顶栏把我拖到屏幕任何角落，或者点右上角「🎬 字幕」把我变成宽屏沉浸字幕坞哦！",
    "悄悄告诉你：代码面板里高亮的那一行右边，有我实时偷看并贴上去的运行时变量小胶囊 <code>⚡</code>！",
    "如果觉得看懂了，试着点代码框右上角的「练习骨架」把实现遮住，能在脑子里复原边界条件才算真神功！"
  ];

  // ===========================================================================
  // SVG Avatar Expressions Renderer
  // ===========================================================================
  function buildAvatarSVG() {
    return (
      '<svg class="cp-svg" viewBox="0 0 64 64" width="52" height="52" fill="none">' +
        '<!-- Antenna -->' +
        '<line x1="32" y1="5" x2="32" y2="13" stroke="#A599FF" stroke-width="2.5" stroke-linecap="round"/>' +
        '<circle id="cp-ant-bulb" cx="32" cy="5" r="3.5" fill="#BEF264"/>' +
        '<!-- Outer Chassis -->' +
        '<rect x="8" y="13" width="48" height="42" rx="14" fill="#1E2436" stroke="#A599FF" stroke-width="2.2"/>' +
        '<!-- Screen Visor -->' +
        '<rect x="14" y="19" width="36" height="26" rx="9" fill="#0B0F1A" stroke="rgba(190,242,100,0.3)" stroke-width="1.2"/>' +
        '<!-- Dynamic Eyes Group -->' +
        '<g id="cp-eyes-group">' +
          '<circle class="cp-pupil" cx="24" cy="31" r="3.8" fill="#BEF264"/>' +
          '<circle class="cp-pupil" cx="40" cy="31" r="3.8" fill="#BEF264"/>' +
        '</g>' +
        '<!-- Mouth / Status Bar -->' +
        '<path id="cp-mouth" d="M 27 39 Q 32 42.5 37 39" stroke="#BEF264" stroke-width="2" stroke-linecap="round" fill="none"/>' +
        '<!-- Ear Bolts -->' +
        '<rect x="4" y="27" width="4" height="12" rx="2" fill="#6D5CE7"/>' +
        '<rect x="56" y="27" width="4" height="12" rx="2" fill="#6D5CE7"/>' +
      "</svg>"
    );
  }

  // ===========================================================================
  // Companion Singleton Implementation
  // ===========================================================================
  DSL.Companion = (function () {
    var podEl = null;
    var eyesEl = null;
    var mouthEl = null;
    var bulbEl = null;
    var avatarWrap = null;
    var tagEl = null;
    var speechEl = null;
    var modeBtn = null;

    var currentMood = "guide";
    var currentRoute = "pointers/offset";
    var subtitleMode = false;
    var minimized = false;
    var jokeIdx = 0;
    var typeTimer = null;
    var fullHtmlTarget = "";

    function init() {
      var root = typeof document !== "undefined" && document.getElementById("companion-root");
      if (!root) return;

      root.innerHTML =
        '<aside id="companion-pod" class="companion-pod" aria-label="硅基指针助教对话框">' +
          '<div class="cp-topbar" id="cp-drag-bar" title="按住可任意拖动对话框位置">' +
            '<div class="cp-agent-id">' +
              '<span class="cp-live-dot"></span>' +
              '<span>PTR-01 · 指针精灵</span>' +
              '<span class="cp-context-tag" id="cp-tag">实时导览</span>' +
            "</div>" +
            '<div class="cp-win-btns">' +
              '<button type="button" class="cp-icon-btn" id="cp-mode-btn" title="在悬浮对话框与底部宽屏字幕坞之间切换">🎬 字幕</button>' +
              '<button type="button" class="cp-icon-btn" id="cp-min-btn" title="最小化为悬浮精灵球">－</button>' +
            "</div>" +
          "</div>" +
          '<div class="cp-body">' +
            '<div class="cp-avatar-wrap" id="cp-avatar" title="戳我试试彩蛋 / 最小化时点击展开">' +
              buildAvatarSVG() +
            "</div>" +
            '<div class="cp-content-col">' +
              '<div class="cp-speech" id="cp-speech">正在连接硅基内存总线...</div>' +
            "</div>" +
          "</div>" +
          '<div class="cp-footer">' +
            '<button type="button" class="cp-chip" id="cp-btn-aha">💡 一句话秒懂</button>' +
            '<button type="button" class="cp-chip chip-danger" id="cp-btn-trap">⚡ 揭秘/引爆暗坑</button>' +
            '<button type="button" class="cp-chip" id="cp-btn-quiz">🎯 考考我</button>' +
          "</div>" +
        "</aside>";

      podEl = document.getElementById("companion-pod");
      eyesEl = document.getElementById("cp-eyes-group");
      mouthEl = document.getElementById("cp-mouth");
      bulbEl = document.getElementById("cp-ant-bulb");
      avatarWrap = document.getElementById("cp-avatar");
      tagEl = document.getElementById("cp-tag");
      speechEl = document.getElementById("cp-speech");
      modeBtn = document.getElementById("cp-mode-btn");

      if (!podEl) return;

      _bindDragging();
      _bindControls();
      _bindEyeTracking();
      _bindEvents();
    }

    function setMood(mood) {
      currentMood = mood || "guide";
      if (!podEl || !eyesEl || !mouthEl || !bulbEl) return;

      podEl.classList.remove("mood-warn", "mood-party", "mood-eureka");
      if (mood === "warn") podEl.classList.add("mood-warn");
      if (mood === "party") podEl.classList.add("mood-party");
      if (mood === "eureka") podEl.classList.add("mood-eureka");

      // Trigger avatar bounce
      if (avatarWrap && avatarWrap.classList) {
        avatarWrap.classList.remove("cp-avatar-bounce");
        void avatarWrap.offsetWidth;
        avatarWrap.classList.add("cp-avatar-bounce");
      }

      if (mood === "warn") {
        bulbEl.setAttribute("fill", "#FB7185");
        eyesEl.innerHTML =
          '<text x="24" y="35" text-anchor="middle" fill="#FB7185" font-size="14" font-weight="900" font-family="monospace">!</text>' +
          '<text x="40" y="35" text-anchor="middle" fill="#FB7185" font-size="14" font-weight="900" font-family="monospace">!</text>';
        mouthEl.setAttribute("d", "M 26 41 Q 32 36.5 38 41");
        mouthEl.setAttribute("stroke", "#FB7185");
      } else if (mood === "eureka") {
        bulbEl.setAttribute("fill", "#BEF264");
        eyesEl.innerHTML =
          '<text x="24" y="35" text-anchor="middle" fill="#BEF264" font-size="13" font-weight="900">✦</text>' +
          '<text x="40" y="35" text-anchor="middle" fill="#BEF264" font-size="13" font-weight="900">✦</text>';
        mouthEl.setAttribute("d", "M 25 38 Q 32 44 39 38");
        mouthEl.setAttribute("stroke", "#BEF264");
      } else if (mood === "party") {
        bulbEl.setAttribute("fill", "#34D399");
        eyesEl.innerHTML =
          '<path d="M 20 32 Q 24 27 28 32" stroke="#BEF264" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
          '<path d="M 36 32 Q 40 27 44 32" stroke="#BEF264" stroke-width="2.4" stroke-linecap="round" fill="none"/>';
        mouthEl.setAttribute("d", "M 25 38 Q 32 45 39 38");
        mouthEl.setAttribute("stroke", "#34D399");
      } else if (mood === "think") {
        bulbEl.setAttribute("fill", "#A599FF");
        eyesEl.innerHTML =
          '<rect x="19" y="29" width="10" height="3.2" rx="1.5" fill="#A599FF"/>' +
          '<rect x="35" y="29" width="10" height="3.2" rx="1.5" fill="#A599FF"/>';
        mouthEl.setAttribute("d", "M 27 39 L 37 39");
        mouthEl.setAttribute("stroke", "#A599FF");
      } else if (mood === "dizzy") {
        bulbEl.setAttribute("fill", "#FBBF24");
        eyesEl.innerHTML =
          '<text x="24" y="35" text-anchor="middle" fill="#FBBF24" font-size="12.5" font-weight="900" font-family="monospace">@</text>' +
          '<text x="40" y="35" text-anchor="middle" fill="#FBBF24" font-size="12.5" font-weight="900" font-family="monospace">@</text>';
        mouthEl.setAttribute("d", "M 26 40 Q 29 37 32 40 T 38 40");
        mouthEl.setAttribute("stroke", "#FBBF24");
      } else {
        bulbEl.setAttribute("fill", "#BEF264");
        eyesEl.innerHTML =
          '<circle class="cp-pupil" cx="24" cy="31" r="3.8" fill="#BEF264"/>' +
          '<circle class="cp-pupil" cx="40" cy="31" r="3.8" fill="#BEF264"/>';
        mouthEl.setAttribute("d", "M 27 39 Q 32 42.5 37 39");
        mouthEl.setAttribute("stroke", "#BEF264");
      }
    }

    // Token-aware smooth typewriter (never splits HTML tags like <code>...</code>!)
    function say(opts) {
      if (!speechEl || !podEl) return;
      var tag = opts.tag || "核心讲解";
      var html = opts.html || "";
      var mood = opts.mood || "guide";

      if (tagEl) tagEl.textContent = tag;
      setMood(mood);

      clearInterval(typeTimer);
      fullHtmlTarget = html;

      // Tokenize into HTML tags vs individual visible characters
      var tokens = html.match(/<[^>]+>|&[a-zA-Z0-9#]+;|[\s\S]/g) || [];
      if (tokens.length <= 4 || typeof document === "undefined") {
        speechEl.innerHTML = html;
        return;
      }

      speechEl.classList.remove("pop-text");
      void speechEl.offsetWidth;
      speechEl.classList.add("pop-text");

      var idx = 0;
      var buf = "";
      // Fast, snappy streaming (3~4 tokens per 14ms tick so it finishes in ~0.35s!)
      typeTimer = setInterval(function () {
        var batch = 0;
        while (idx < tokens.length && batch < 4) {
          var tk = tokens[idx++];
          buf += tk;
          if (tk.charAt(0) !== "<") batch++;
        }
        speechEl.innerHTML = buf;
        if (idx >= tokens.length) {
          clearInterval(typeTimer);
          typeTimer = null;
        }
      }, 14);
    }

    function _bindControls() {
      var minBtn = document.getElementById("cp-min-btn");
      var ahaBtn = document.getElementById("cp-btn-aha");
      var trapBtn = document.getElementById("cp-btn-trap");
      var quizBtn = document.getElementById("cp-btn-quiz");

      if (speechEl && speechEl.addEventListener) {
        speechEl.addEventListener("click", function () {
          if (typeTimer) {
            clearInterval(typeTimer);
            typeTimer = null;
            speechEl.innerHTML = fullHtmlTarget;
          }
        });
      }

      if (modeBtn && modeBtn.addEventListener) {
        modeBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          subtitleMode = !subtitleMode;
          podEl.classList.toggle("subtitle-mode", subtitleMode);
          modeBtn.textContent = subtitleMode ? "💬 卡片" : "🎬 字幕";
          // Reset custom coordinates cleanly so subtitle centers nicely at bottom (still draggable after!)
          if (subtitleMode) {
            var w = Math.min(740, (global.innerWidth || 1200) - 32);
            podEl.style.left = Math.max(16, Math.round(((global.innerWidth || 1200) - w) / 2)) + "px";
            podEl.style.top = "";
            podEl.style.right = "auto";
            podEl.style.bottom = "18px";
            say({
              tag: "🎬 沉浸字幕坞",
              mood: "eureka",
              html: "已切换为<strong>底部宽屏沉浸字幕模式</strong>！点击任意步骤、目录或按钮，我都会在这里同步播报核心逻辑（依然支持随意拖动哦）~"
            });
          } else {
            podEl.style.left = "";
            podEl.style.top = "";
            podEl.style.right = "24px";
            podEl.style.bottom = "22px";
            say({
              tag: "💬 精灵对话框",
              mood: "guide",
              html: "已切回<strong>灵动悬浮对话框模式</strong>！想放哪儿就拖去哪儿~"
            });
          }
          DSL.Audio.pop();
        });
      }

      if (minBtn && minBtn.addEventListener) {
        minBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          minimized = true;
          podEl.classList.add("minimized");
          podEl.style.left = "";
          podEl.style.top = "";
          podEl.style.right = "22px";
          podEl.style.bottom = "22px";
          DSL.Audio.pop();
        });
      }

      if (avatarWrap && avatarWrap.addEventListener) {
        avatarWrap.addEventListener("click", function () {
          if (podEl._wasDragged) return;
          if (minimized) {
            minimized = false;
            podEl.classList.remove("minimized");
            DSL.Audio.pop();
            say({
              tag: "满血归来",
              mood: "eureka",
              html: "<code>*ptr</code> 解引用成功！我又回来陪你拆解数据结构啦，点下面的快捷芯片试试？"
            });
            return;
          }
          var jk = JOKES[jokeIdx % JOKES.length];
          jokeIdx++;
          DSL.Audio.pop();
          say({ tag: "🎲 指针彩蛋", mood: "party", html: jk });
        });
      }

      if (ahaBtn && ahaBtn.addEventListener) {
        ahaBtn.addEventListener("click", function () {
          var info = SUBLAB_INSIGHT[currentRoute] || {};
          DSL.Audio.pop();
          say({
            tag: "💡 一句话秒懂",
            mood: "eureka",
            html: info.aha || "抓住数据结构的<strong>不变式 (Invariant)</strong>：每一步操作前后，谁负责维护边界、谁负责不断链！"
          });
        });
      }

      if (trapBtn && trapBtn.addEventListener) {
        trapBtn.addEventListener("click", function () {
          var info = SUBLAB_INSIGHT[currentRoute] || {};
          // Check if current workbench has a red 💥 bug button we can trigger live!
          var bugBtn = typeof document !== "undefined" && document.querySelector("#wb-case-bar .bug-btn");
          if (bugBtn && !bugBtn.classList.contains("active")) {
            bugBtn.click();
            return;
          }
          DSL.Audio.bug();
          say({
            tag: "⚡ 高频致命暗坑",
            mood: "warn",
            html: info.trap || "C++ 手写结构三大铁律：指针赋值看先后、下标访问查越界、<code>new</code> 完析构必 <code>delete</code>！"
          });
        });
      }

      if (quizBtn && quizBtn.addEventListener) {
        quizBtn.addEventListener("click", function () {
          var gCard = typeof document !== "undefined" && document.getElementById("guess-mount");
          if (gCard && typeof gCard.scrollIntoView === "function") {
            gCard.scrollIntoView({ behavior: "smooth", block: "center" });
            gCard.classList.add("spotlight-ring");
            setTimeout(function () { gCard.classList.remove("spotlight-ring"); }, 1800);
          }
          DSL.Audio.pop();
          say({
            tag: "🎯 随堂挑战",
            mood: "eureka",
            html: "来试试下方的<strong>「先猜一下」</strong>！不用怕选错，选错了我也会给你针对性的线索提示哦~"
          });
        });
      }
    }

    // 60fps Draggable Physics + Rapid-Shake Dizzy Easter Egg!
    function _bindDragging() {
      var dragBar = document.getElementById("cp-drag-bar");
      if (!dragBar || !podEl || !podEl.addEventListener) return;

      var dragging = false;
      var startX = 0, startY = 0, origLeft = 0, origTop = 0;
      var lastX = 0, reversals = 0, lastDir = 0, shakeResetTimer = null;

      function onDown(e) {
        // Allow dragging from topbar, or from anywhere when minimized into orb
        var isBtn = e.target && e.target.closest && e.target.closest("button");
        if (isBtn) return;
        if (!minimized && !(e.target && e.target.closest && e.target.closest("#cp-drag-bar"))) return;

        if (typeof podEl.getBoundingClientRect !== "function") return;
        var rect = podEl.getBoundingClientRect();
        dragging = true;
        podEl._wasDragged = false;
        startX = e.clientX;
        startY = e.clientY;
        lastX = e.clientX;
        reversals = 0;
        origLeft = rect.left;
        origTop = rect.top;

        podEl.classList.add("is-dragging");
        if (podEl.setPointerCapture && e.pointerId !== undefined) {
          try { podEl.setPointerCapture(e.pointerId); } catch (err) {}
        }
      }

      function onMove(e) {
        if (!dragging) return;
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          podEl._wasDragged = true;
        }

        var vw = global.innerWidth || 1280;
        var vh = global.innerHeight || 800;
        var rect = podEl.getBoundingClientRect();
        var nextL = Math.max(8, Math.min(vw - rect.width - 8, origLeft + dx));
        var nextT = Math.max(60, Math.min(vh - rect.height - 8, origTop + dy));

        podEl.style.left = nextL + "px";
        podEl.style.top = nextT + "px";
        podEl.style.right = "auto";
        podEl.style.bottom = "auto";

        // Subtle velocity tilt + shake dizzy easter egg detection
        var vx = e.clientX - lastX;
        lastX = e.clientX;
        var tilt = Math.max(-5, Math.min(5, vx * 0.22));
        podEl.style.transform = "rotate(" + tilt.toFixed(1) + "deg)";

        if (Math.abs(vx) > 14) {
          var dir = vx > 0 ? 1 : -1;
          if (lastDir && dir !== lastDir) {
            reversals++;
            clearTimeout(shakeResetTimer);
            shakeResetTimer = setTimeout(function () { reversals = 0; }, 500);
            if (reversals >= 5 && !minimized) {
              reversals = 0;
              DSL.Audio.wrong();
              say({
                tag: "😵 指针眩晕警报",
                mood: "dizzy",
                html: "晕啦晕啦 <code>@_@</code>！别晃了，我的 <code>this</code> 指针都要被你摇成悬垂野指针 <code>0xCCCCCCCC</code> 啦！"
              });
            }
          }
          lastDir = dir;
        }
      }

      function onUp(e) {
        if (!dragging) return;
        dragging = false;
        podEl.classList.remove("is-dragging");
        podEl.style.transform = "";
        if (podEl.releasePointerCapture && e.pointerId !== undefined) {
          try { podEl.releasePointerCapture(e.pointerId); } catch (err) {}
        }
        setTimeout(function () { podEl._wasDragged = false; }, 60);
      }

      podEl.addEventListener("pointerdown", onDown);
      podEl.addEventListener("pointermove", onMove);
      podEl.addEventListener("pointerup", onUp);
      podEl.addEventListener("pointercancel", onUp);
    }

    // Subtle mouse-tracking pupils when in normal 'guide' mood
    function _bindEyeTracking() {
      if (typeof document === "undefined" || !document.addEventListener) return;
      document.addEventListener("pointermove", function (e) {
        if (currentMood !== "guide" || !podEl || !eyesEl) return;
        if (typeof podEl.getBoundingClientRect !== "function") return;
        var r = podEl.getBoundingClientRect();
        if (!r.width) return;
        var cx = r.left + 38;
        var cy = r.top + 45;
        var ang = Math.atan2(e.clientY - cy, e.clientX - cx);
        var dist = Math.min(2.4, Math.hypot(e.clientX - cx, e.clientY - cy) / 90);
        var ox = Math.cos(ang) * dist;
        var oy = Math.sin(ang) * dist;
        var pupils = eyesEl.querySelectorAll(".cp-pupil");
        if (pupils[0]) {
          pupils[0].setAttribute("cx", (24 + ox).toFixed(1));
          pupils[0].setAttribute("cy", (31 + oy).toFixed(1));
        }
        if (pupils[1]) {
          pupils[1].setAttribute("cx", (40 + ox).toFixed(1));
          pupils[1].setAttribute("cy", (31 + oy).toFixed(1));
        }
      });
    }

    // =========================================================================
    // Subscribe to ALL Global Semantic Events across the App!
    // =========================================================================
    function _bindEvents() {
      // 1. Navigating to a Chapter or Sublab Tab
      DSL.on("routeChange", function (p) {
        currentRoute = p.routeKey;
        var info = SUBLAB_INSIGHT[p.routeKey] || {};
        if (p.chapterChanged && CHAPTER_INTRO[p.chapter.id]) {
          say({
            tag: "章节导览 · 第 " + p.chapter.num + " 章",
            mood: "guide",
            html: CHAPTER_INTRO[p.chapter.id] + (info.enter ? "<br/>↳ <strong>本节看点：</strong>" + info.enter : "")
          });
        } else {
          say({
            tag: "实验切换 · " + p.sublab.title,
            mood: "guide",
            html: info.enter || ("进入 <code>" + esc(p.sublab.funcName) + "</code>：点击播放或单步推进，看右侧绿条如何与画布同步演化！")
          });
        }
      });

      // 2. Stepping through Animation Frames
      DSL.on("stepChange", function (p) {
        var st = p.step;
        if (!st) return;
        var stepBadge = "步骤 " + (p.idx + 1) + "/" + p.total + " · L" + (st.line || 1);

        if (st.isBug) {
          say({
            tag: "💥 致命内存警报 · " + stepBadge,
            mood: "warn",
            html: "<strong>" + esc(st.title) + "</strong><br/>" + esc(st.detail)
          });
          return;
        }

        var isLast = p.idx === p.total - 1 && p.total > 1;
        var varsObj = st.vars || {};
        var varKeys = Object.keys(varsObj);
        var varSummary = varKeys.length
          ? "（此时 " + varKeys.slice(0, 3).map(function (k) { return "<code>" + esc(k) + "=" + esc(varsObj[k]) + "</code>"; }).join("，") + "）"
          : "";

        say({
          tag: (isLast ? "✨ 执行收官 · " : "步进透视 · ") + stepBadge,
          mood: isLast ? "eureka" : "think",
          html: "<strong>" + esc(st.title) + "</strong>：" + esc(st.detail) + varSummary
        });
      });

      // 3. Play / Pause / Speed
      DSL.on("playToggle", function (p) {
        if (p.playing) {
          var st = p.step || {};
          say({
            tag: "▶ 自动演进中",
            mood: "think",
            html: "动画开始连续推演！盯紧左侧元素位移与右侧代码行尾的 <code>⚡ 实时变量胶囊</code>。随时按 <kbd>Space</kbd> 暂停细看！" + (st.title ? "<br/>当前：<strong>" + esc(st.title) + "</strong>" : "")
          });
        } else if (p.idx < p.total - 1) {
          say({
            tag: "⏸ 定格剖析",
            mood: "guide",
            html: "已为你定格在第 <strong>" + (p.idx + 1) + "</strong> 步！你可以用键盘 <kbd>←</kbd> <kbd>→</kbd> 前后反复回放这一帧的指针交接细节。"
          });
        }
      });

      DSL.on("speedChange", function (p) {
        say({
          tag: "⏱ 倍速调节",
          mood: p.speed >= 2 ? "eureka" : "guide",
          html: p.speed >= 2
            ? "已飙到 <code>" + p.speed + "×</code> 极速模式！适合宏观观察整体收敛趋势~"
            : p.speed < 1
              ? "已切到 <code>" + p.speed + "×</code> 慢动作显微镜模式！最适合盯紧复杂的指针重连顺序~"
              : "已恢复 <code>1.0×</code> 标准教学配速。"
        });
      });

      // 4. Toolbar Case Pills / Custom Inputs / 💥 Bug Buttons
      DSL.on("toolbarAction", function (p) {
        var st = p.step;
        if (p.isBugBtn || (st && st.isBug)) {
          say({
            tag: "💥 错误示范现场",
            mood: "warn",
            html: st
              ? ("<strong>" + esc(st.title) + "</strong> — " + esc(st.detail))
              : ("触发反面教材 <strong>" + esc(p.label) + "</strong>！仔细看画布和右下角堆内存雷达的红色警报！")
          });
        } else {
          say({
            tag: "🧪 切换工况 · " + p.label,
            mood: "eureka",
            html: st
              ? ("已载入工况「<strong>" + esc(p.label) + "</strong>」！第一步：" + esc(st.title) + " —— " + esc(st.detail))
              : ("已切换至「<strong>" + esc(p.label) + "</strong>」，点击播放观察边界行为变化！")
          });
        }
      });

      // 5. Practice Skeleton Toggle & Copy Code
      DSL.on("skeletonToggle", function (p) {
        say({
          tag: p.skeletonMode ? "📝 练习骨架模式" : "🔓 完整实现揭晓",
          mood: p.skeletonMode ? "think" : "eureka",
          html: p.skeletonMode
            ? "核心实现已隐藏为 <code>// TODO</code>！现在看着左边动画的目标动作，在脑海里默写 C++ 循环条件和指针赋值顺序吧！"
            : "已揭晓 <code>" + esc(p.sublab.fileName) + "</code> 的完整可执行 C++11 源码！对照看看你刚才想的边界条件漏没漏？"
        });
      });

      DSL.on("copyCode", function (p) {
        say({
          tag: "📋 源码已复制",
          mood: "eureka",
          html: "<code>" + esc(p.sublab.funcName) + "</code> 已复制！强烈建议本地编译加上 <code>g++ -std=c++11 -Wall -fsanitize=address</code>，任何越界和内存泄漏都会被当场揪出来！"
        });
      });

      // 6. Direct Canvas Interactions (Array cell click, Matrix cell click, Graph matrix click)
      DSL.on("canvasInteract", function (p) {
        say({
          tag: p.tag || "👆 画布直觉操控",
          mood: p.mood || "eureka",
          html: p.html || ""
        });
      });

      // 7. Quiz Attempt ("先猜一下")
      DSL.on("quizAttempt", function (p) {
        if (p.correct) {
          say({
            tag: "🎉 一击必中！",
            mood: "party",
            html: "太稳了！<strong>" + esc(p.feedback) + "</strong>" + (p.chapterCleared ? "<br/>🏆 本章全部实验已满星通关！" : "")
          });
        } else {
          say({
            tag: "🤔 差一点点！",
            mood: "think",
            html: "别急，这是一道经典易错弯：<strong>" + esc(p.feedback) + "</strong> 回到上面画布拖动步骤条核对一下！"
          });
        }
      });

      // 8. Topbar Global Actions (Theme, Audio, Search, Emblem)
      DSL.on("topAction", function (p) {
        say({
          tag: p.tag || "控制台响应",
          mood: p.mood || "guide",
          html: p.html || ""
        });
      });
    }

    return {
      init: init,
      say: say
    };
  })();
})(window);
