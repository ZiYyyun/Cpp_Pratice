#pragma once

class HashTable
{
public:
	HashTable();
	~HashTable();
	HashTable(const HashTable&) = delete;
	HashTable& operator=(const HashTable&) = delete;

	bool insert(int key);
	bool contains(int key) const;
	bool remove(int key);

private:
	struct Node
	{
		int data;
		Node* next;
	};

	static const int CAPACITY = 5;
	Node* buckets[CAPACITY];

	int bucketIndex(int key) const;
};
