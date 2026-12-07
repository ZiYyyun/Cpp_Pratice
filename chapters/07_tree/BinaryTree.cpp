#include "BinaryTree.hpp"
#include <stdexcept>

void BinaryTree::preOrder(const Node* root) const
{
	// TODO: 空节点时停下。想清输出 root 与递归两棵子树的先后。
	throw std::logic_error("TODO: BinaryTree::preOrder");
}

void BinaryTree::inOrder(const Node* root) const
{
	// TODO: 用根 8、左 3、右 10 检查访问顺序。
	throw std::logic_error("TODO: BinaryTree::inOrder");
}

void BinaryTree::postOrder(const Node* root) const
{
	// TODO: 先按“子树都完成后才处理根”的顺序画出访问轨迹。
	throw std::logic_error("TODO: BinaryTree::postOrder");
}

void BinaryTree::levelOrder(const Node* root) const
{
	// TODO: 参考第 3 章队列的 FIFO。空树不入队，同一层从左往右访问。
	throw std::logic_error("TODO: BinaryTree::levelOrder");
}

int BinaryTree::height(const Node* root) const
{
	// TODO: 空树高度为 0。左右子树高度不同时，哪一个决定当前树的高度？
	throw std::logic_error("TODO: BinaryTree::height");
}
