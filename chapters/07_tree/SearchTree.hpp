#pragma once

class SearchTree
{
public:
	SearchTree();
	~SearchTree();
	SearchTree(const SearchTree&) = delete;
	SearchTree& operator=(const SearchTree&) = delete;

	bool insert(int value);
	bool contains(int value) const;
	bool remove(int value);

private:
	struct Node
	{
		int data;
		Node* left;
		Node* right;
	};

	Node* root;
};
