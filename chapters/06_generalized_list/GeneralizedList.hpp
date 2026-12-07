#pragma once

class GeneralizedList
{
public:
	struct Node
	{
		bool isAtom;
		int data;
		Node* child;
		Node* next;
	};

	// root 指向外层表的第一个元素。调用者管理节点的生命周期。
	int length(const Node* root) const;
	int depth(const Node* root) const;
	int countAtoms(const Node* root) const;
};
