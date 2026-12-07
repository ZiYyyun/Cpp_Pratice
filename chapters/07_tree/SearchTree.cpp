#include "SearchTree.hpp"
#include <stdexcept>

SearchTree::SearchTree()
{
	// TODO: 初始化空树。
	throw std::logic_error("TODO: SearchTree::SearchTree");
}

SearchTree::~SearchTree()
{
	// TODO: 释放自己拥有的节点。复习后序遍历，想想什么时候还能安全访问孩子。
}

bool SearchTree::insert(int value)
{
	// TODO: 找到空链接后挂新节点。第一次插入要更新 root，重复值返回 false。
	throw std::logic_error("TODO: SearchTree::insert");
}

bool SearchTree::contains(int value) const
{
	// TODO: 每次比较只选一棵子树。根为空或者走到 nullptr 时返回 false。
	throw std::logic_error("TODO: SearchTree::contains");
}

bool SearchTree::remove(int value)
{
	// TODO: 未找到返回 false。分别画出删除叶子、单孩子、双孩子的情况。
	// 再单独验证删根，想一想原来指向被删节点的链接由谁更新。
	throw std::logic_error("TODO: SearchTree::remove");
}
