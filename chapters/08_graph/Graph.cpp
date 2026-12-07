#include "Graph.hpp"
#include <stdexcept>

Graph::Graph(int size)
{
	// TODO: size 必须在 1 到 CAPACITY 之间，否则抛 invalid_argument。
	// 约定顶点从 0 编号。初始每对顶点之间都没有边。
	throw std::logic_error("TODO: Graph::Graph");
}

bool Graph::addEdge(int from, int to)
{
	// TODO: 图是无向的。拒绝非法下标、自环及重复边，返回 false。
	// 接受一条边时，要更新邻接矩阵的哪些格子？
	throw std::logic_error("TODO: Graph::addEdge");
}

void Graph::bfs(int start) const
{
	// TODO: 起点越界直接返回。按编号从小到大找邻居，按访问顺序输出编号。
	// 两个顶点可能有共同邻居。在哪个时点标记 visited，才能避免重复进队？
	throw std::logic_error("TODO: Graph::bfs");
}

void Graph::dfs(int start) const
{
	// TODO: 起点越界直接返回。每次调用都重新准备 visited，再进入递归。
	throw std::logic_error("TODO: Graph::dfs");
}

void Graph::visitDepthFirst(int node, bool visited[]) const
{
	// TODO: 访问时输出编号，按编号从小到大考虑尚未访问的相邻顶点。
	// 先用有三条边的三角形验证递归能停下。
	throw std::logic_error("TODO: Graph::visitDepthFirst");
}
