# C++ 数据结构练习

跟着动画读自己的 C++ 源码，再到对应章节写代码。打开 [在线学习实验室](https://ziyyyun.github.io/Cpp_Pratice/) ，也可以在本地双击 `docs/index.html`。

## 工程目录

```text
app/main.cpp                         原有示例入口
chapters/
  01_pointer_array/                  指针与数组
  02_linear_list/                    顺序表、单链表
  03_stack_queue/                    栈、链式队列、循环队列草稿
  04_string/                         顺序串、BF、KMP
  05_matrix/                         矩阵的连续存储与转置
  06_generalized_list/               广义表
  07_tree/                           二叉树、二叉搜索树、小顶堆
  08_graph/                          邻接矩阵、BFS、DFS
  09_search/                         顺序查找、折半查找、哈希表
  10_sorting/                        冒泡排序、快速排序、归并排序
docs/                                GitHub Pages 学习网页
tools/dev-cpp/                       Dev-C++ 5.11 工程
tools/sync_site_sources.py           同步网页展示的章节源码
```

## 怎么开始写

第 01–03 章保留原有示例。顺序表的 `insert`、`remove`、`get` 还在练习中。`Circular_Queue.cpp` 是原有草稿，声明和定义需要对齐，构造与边界条件也需要补齐。修好后，可以把它加入 CMake 的 `pro1` 源文件列表。

第 04–10 章是练习骨架。先看头文件的成员和接口，再找到同名 `.cpp` 里的 TODO。普通函数里的 `throw std::logic_error(...)` 是占位，完成该函数时删掉它。涉及自己申请节点的类，还要补上析构函数里的释放逻辑。

可以先写 `binarySearch`。整个练习库已经链接到 `pro1`，实现后，在 `app/main.cpp` 引入 `Search.hpp` 就能直接调用。试试下列三组输入，验算结果分别为 `2`、`-1`、`0`。

```cpp
int data[5] = { 3, 8, 14, 21, 32 };
cout << binarySearch(data, 5, 14) << endl;
cout << binarySearch(data, 5, 15) << endl;
cout << binarySearch(data, 1, 3) << endl;
```

## 构建和预览

CMake 需要 3.15 或更新版本，以及支持 C++11 的编译器。Visual Studio 可直接打开仓库文件夹，选择 `pro1.exe` 运行。

```sh
cmake -S . -B build
cmake --build build --config Debug
ctest --test-dir build -C Debug --output-on-failure
```

CMake 默认编译原有示例及第 04–10 章骨架。CTest 运行原有示例，新增练习的边界用例放在各章节网页里，补完函数后可在 `main.cpp` 逐项验证。

Dev-C++ 用户可打开 `tools/dev-cpp/pro1.dev` 构建第 01–03 章的原有示例，或在 MinGW64 工具链目录已加入 PATH 的终端使用 `mingw32-make -C tools/dev-cpp -f Makefile.win`。练习库使用上面的 CMake 构建方式。

修改章节源码（UTF-8）后，从根目录运行 `python tools/sync_site_sources.py`，网页就会显示最新代码。
