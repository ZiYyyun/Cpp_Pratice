#pragma once

class MyString
{
public:
	MyString();
	bool assign(const char* text);
	int findBF(const MyString& pattern) const;
	int findKMP(const MyString& pattern) const;

private:
	static const int CAPACITY = 64;
	char data[CAPACITY];
	int length;

	void buildNext(int next[]) const;
};
