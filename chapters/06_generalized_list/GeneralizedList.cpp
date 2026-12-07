#include "GeneralizedList.hpp"
#include <stdexcept>

int GeneralizedList::length(const Node* root) const
{
	// TODO: 只数当前这一层。空表返回 0，子表在这一层占一个位置。
	throw std::logic_error("TODO: GeneralizedList::length");
}

int GeneralizedList::depth(const Node* root) const
{
	// TODO: 空表和只有原子的表都算 1 层。考虑哪类节点需要深入 child。
	// 对 (1, (2, (3)), ()) 手算，确认空子表也算一层。
	throw std::logic_error("TODO: GeneralizedList::depth");
}

int GeneralizedList::countAtoms(const Node* root) const
{
	// TODO: 区分原子、子表和 nullptr。处理完这一项以后，还要去哪找同层元素？
	throw std::logic_error("TODO: GeneralizedList::countAtoms");
}
