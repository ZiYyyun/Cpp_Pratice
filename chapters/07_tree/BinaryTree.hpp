#pragma once

#include <cstddef>
class BinaryTree
{
public:
	struct Node{
		int data;
		Node* left;
		Node* right;
		Node(int x) : data(x), left(nullptr), right(nullptr) {}
	};

	// 调用者管理节点。遍历结果按访问顺序打印到标准输出。
	void preOrder(const Node* root) const;
	void inOrder(const Node* root) const;
	void postOrder(const Node* root) const;
	void levelOrder(const Node* root) const;
	int height(const Node* root) const;
};
