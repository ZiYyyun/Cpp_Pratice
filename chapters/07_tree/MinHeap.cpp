#include "MinHeap.hpp"
#include <stdexcept>

MinHeap::MinHeap()
{
	// TODO: 初始化有效元素个数。
	throw std::logic_error("TODO: MinHeap::MinHeap");
}

bool MinHeap::push(int value)
{
	// TODO: 满了返回 false。新元素先占哪个位置，再从哪里开始修复？
	throw std::logic_error("TODO: MinHeap::push");
}

bool MinHeap::peek(int& value) const
{
	// TODO: 空堆返回 false 且保留 value。最小值在哪个下标？
	throw std::logic_error("TODO: MinHeap::peek");
}

bool MinHeap::pop(int& value)
{
	// TODO: 空堆时 value 不变。取出堆顶后，用哪一个元素补空位？
	// 单元素时要不要调用 siftDown？
	throw std::logic_error("TODO: MinHeap::pop");
}

void MinHeap::siftUp(int pos)
{
	// TODO: 确定父节点下标。先判断当前元素有没有父节点，再比较。
	throw std::logic_error("TODO: MinHeap::siftUp");
}

void MinHeap::siftDown(int pos)
{
	// TODO: 左右孩子可能只存在一个。两个都存在时，跟哪个孩子交换？
	throw std::logic_error("TODO: MinHeap::siftDown");
}
