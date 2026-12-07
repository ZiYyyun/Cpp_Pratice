#pragma once

class MinHeap
{
public:
	MinHeap();
	bool push(int value);
	bool peek(int& value) const;
	bool pop(int& value);

private:
	static const int CAPACITY = 16;
	int data[CAPACITY];
	int size;

	void siftUp(int pos);
	void siftDown(int pos);
};
