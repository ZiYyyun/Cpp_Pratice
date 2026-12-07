#include "HashTable.hpp"
#include <stdexcept>

HashTable::HashTable()
{
	// TODO: 每个桶都是一条单链表，初始都为空。
	throw std::logic_error("TODO: HashTable::HashTable");
}

HashTable::~HashTable()
{
	// TODO: 逐桶释放链表。delete 之前，先想清用哪个指针找到下一个节点。
}

int HashTable::bucketIndex(int key) const
{
	// TODO: 用 CAPACITY 计算桶号。key 可以是负数，桶号仍必须落在合法范围。
	throw std::logic_error("TODO: HashTable::bucketIndex");
}

bool HashTable::insert(int key)
{
	// TODO: 重复键返回 false。使用尾插，先考虑空桶，再处理发生冲突的桶。
	throw std::logic_error("TODO: HashTable::insert");
}

bool HashTable::contains(int key) const
{
	// TODO: 先找到桶，再在对应链表中比较 data。
	throw std::logic_error("TODO: HashTable::contains");
}

bool HashTable::remove(int key)
{
	// TODO: 未找到返回 false。分别验证删除桶的第一个节点与其中间节点。
	throw std::logic_error("TODO: HashTable::remove");
}
