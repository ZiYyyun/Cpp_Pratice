#include "Sort.hpp"
#include <stdexcept>

namespace
{
	int partition(int* data, int low, int high)
	{
		// TODO: 选 data[high] 为基准。用纸标出扫描位置和小于基准的区段。
		// 返回基准最终的下标，确认所有元素相同时分区也能结束。
		throw std::logic_error("TODO: partition");
	}

	void quickSortRange(int* data, int low, int high)
	{
		// TODO: 处理闭区间。先写停止条件，再确定分区后的两个递归范围。
		throw std::logic_error("TODO: quickSortRange");
	}

	void mergeRange(int* data, int* temp, int low, int mid, int high)
	{
		// TODO: 合并两段有序的闭区间。相等时先取左边，以保持稳定性。
		// 一边提前用完以后，还要检查什么？最后回写到哪个区间？
		throw std::logic_error("TODO: mergeRange");
	}

	void mergeSortRange(int* data, int* temp, int low, int high)
	{
		// TODO: 分成两半，分别递归，再调用 mergeRange。
		throw std::logic_error("TODO: mergeSortRange");
	}
}

void bubbleSort(int* data, int size)
{
	// TODO: 每轮只比较相邻元素。检查一轮结束后哪个位置已经确定。
	throw std::logic_error("TODO: bubbleSort");
}

void quickSort(int* data, int size)
{
	// TODO: 空序列或单元素直接返回。想清 quickSortRange 的初始区间。
	throw std::logic_error("TODO: quickSort");
}

void mergeSort(int* data, int size)
{
	// TODO: 空序列或单元素直接返回。确定临时数组的长度及释放位置。
	throw std::logic_error("TODO: mergeSort");
}
