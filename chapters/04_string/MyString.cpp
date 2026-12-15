#include "MyString.hpp"
#include <cstring>
#include <stdexcept>

MyString::MyString() {
  length = 0;
  data[0] = '\0';
}

bool MyString::assign(const char *text) {
  if (text == nullptr)
    return false;

  int len = static_cast<int>(std::strlen(text));
  if (len >= CAPACITY)
    return false;

  std::strcpy(data, text);
  length = len;

  return true;
}

int MyString::findBF(const MyString &pattern) const {
  // 原文长度 length     目标词长度 pattern.length

  if (pattern.length == 0)
    return 0;
  if (pattern.length > length)
    return -1;

  for (int i = 0; i <= length - pattern.length;
       i++) { // length - pattern.length 检测边界
    int k = 0;
    // k < pattern.length 目标词还没比完
    // data[i+k] 当前指到的字符 如果它 == pattern.data[k] 那就是对上了
    while (k < pattern.length && data[i + k] == pattern.data[k]) {
      // 字符相等的话就k自增，下一轮循环就是比目标字的下一个字符
      k++;
    }

    if (k == pattern.length) // 全字匹配成功
      return i;
  }
  return -1;
}

void MyString::buildNext(int next[]) const {
  if (length == 0)
    return;

  next[0] = -1;

  

}

int MyString::findKMP(const MyString &pattern) const {
  // TODO: 空模式返回 0，找不到返回 -1。在 pattern 上构造 next。
  // 失配时先考虑哪个下标应该保持原位。匹配结束后怎样得到起始位置？
  throw std::logic_error("TODO: MyString::findKMP");
}
