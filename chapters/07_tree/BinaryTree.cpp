#include "BinaryTree.hpp"
#include <cstddef>
#include <iostream>
#include <iterator>
#include <ostream>
#include <queue>
#include <stdexcept>

void BinaryTree::preOrder(const Node *root) const {
  // TODO: 空节点时停下。想清输出 root 与递归两棵子树的先后。
  if (root == nullptr) {
    return;
  } else {
    std::cout << root->data << std::endl;
    preOrder(root->left);
    preOrder(root->right);
  }
  //   throw std::logic_error("TODO: BinaryTree::preOrder");
}

void BinaryTree::inOrder(const Node *root) const {
  if (root == nullptr) {
    return;
  }
  inOrder(root->left);                  // 左
  std::cout << root->data << std::endl; // 根
  inOrder(root->right);                 // 右
}

void BinaryTree::postOrder(const Node *root) const {
  // left-right-root
  if (root == nullptr) {
    return;
  }
  postOrder(root->left);
  postOrder(root->right);
  std::cout << root->data << std::endl;
}

void BinaryTree::levelOrder(const Node *root) const {
  if (root == nullptr) {
    return;
  }
  std::queue<const Node *> q;
  q.push(root);
  while (!q.empty()) {
    const Node *curr = q.front();
    q.pop();

    if (root->left != nullptr) {
      q.push(curr->left);
      std::cout << curr->data << std::endl;
    }
    if (root->right != nullptr) {
      q.push(curr->right);
    }
  }
}

int BinaryTree::height(const Node *root) const {
  if (root == nullptr)
    return 0;

  int leftH = height(root->left);
  int rightH = height(root->right);
  
  return (leftH > rightH ? leftH : rightH) + 1;
}

