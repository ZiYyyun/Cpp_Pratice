#include "MyString.hpp"
#include <stdexcept>
#include <cstring>

MyString::MyString()
{
	length = 0;
	data[0] = '\0';
}

bool MyString::assign(const char* text)
{
	if (text == nullptr) return false;

	int len = static_cast<int>(std::strlen(text));
	if (len >= CAPACITY) return false;

	std::strcpy(data, text);
	length = len;

	return true;
}

int MyString::findBF(const MyString& pattern) const
{
	// TODO: 空模式返回 0，找不到返回 -1。
	// 从哪几个下标出发，才有足够的位置放下整个 pattern？
	throw std::logic_error("TODO: MyString::findBF");
}

void MyString::buildNext(int next[]) const
{
	// TODO: next[j] 表示 data[j] 失配后应回到的模式下标。
	// 用 next[0] = -1 这套约定。先用 ABABC 手算一遍，注意别越过最后一个下标。
	throw std::logic_error("TODO: MyString::buildNext");
}

int MyString::findKMP(const MyString& pattern) const
{
	// TODO: 空模式返回 0，找不到返回 -1。在 pattern 上构造 next。
	// 失配时先考虑哪个下标应该保持原位。匹配结束后怎样得到起始位置？
	throw std::logic_error("TODO: MyString::findKMP");
}
