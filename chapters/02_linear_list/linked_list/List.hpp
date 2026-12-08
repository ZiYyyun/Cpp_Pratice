#pragma once

class List
{
	struct Node
	{
		int data;
		Node* next;
	};

	Node* head;
	int length;

public:
	List();
	void print();
  void fine(int val);
  void ListallElem(Node* head);
	void removeElem(int pos);
	void insertElem(int pos, int val);
};

