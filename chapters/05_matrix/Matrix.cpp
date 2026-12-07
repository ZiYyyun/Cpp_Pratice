#include "Matrix.hpp"
#include <stdexcept>

Matrix::Matrix(int rows, int cols)
{
	// TODO: 两个维度都要大于 0，总元素数不能超过 CAPACITY。
	// 非法维度抛 invalid_argument。检查时注意 int 乘法溢出，合法元素初值为 0。
	throw std::logic_error("TODO: Matrix::Matrix");
}

int Matrix::index(int row, int col) const
{
	// TODO: 用 2 行 3 列画一张表。到第 row 行时，前面共有多少格？
	throw std::logic_error("TODO: Matrix::index");
}

bool Matrix::set(int row, int col, int value)
{
	// TODO: 越界返回 false。检查两个维度，再通过 index 找到存储位置。
	throw std::logic_error("TODO: Matrix::set");
}

int Matrix::get(int row, int col) const
{
	// TODO: 越界抛 out_of_range。用同一个 index 避免两种下标定义。
	throw std::logic_error("TODO: Matrix::get");
}

Matrix Matrix::transpose() const
{
	// TODO: 先想清结果的行列数，再给原矩阵的 (row, col) 找新坐标。
	// 用 2×3 验证，正方形会掩盖维度没交换的问题。
	throw std::logic_error("TODO: Matrix::transpose");
}
