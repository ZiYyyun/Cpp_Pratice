#pragma once

class Graph
{
public:
	Graph(int size);
	bool addEdge(int from, int to);
	void bfs(int start) const;
	void dfs(int start) const;

private:
	static const int CAPACITY = 8;
	bool edges[CAPACITY][CAPACITY];
	int size;

	void visitDepthFirst(int node, bool visited[]) const;
};
