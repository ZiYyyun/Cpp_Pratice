#pragma once

class Matrix
{
public:
	Matrix(int rows, int cols);
	bool set(int row, int col, int value);
	int get(int row, int col) const;
	Matrix transpose() const;

private:
	static const int CAPACITY = 64;
	int data[CAPACITY];
	int rows;
	int cols;

	int index(int row, int col) const;
};
