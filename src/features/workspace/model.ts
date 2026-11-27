export type Page = 'problem' | 'library' | 'contests' | 'history' | 'settings' | 'guide' | 'home'
export type Section = 'statement' | 'solutions' | 'tests' | 'metadata'
export type Kind = '传统题' | '交互题' | '通信题' | '函数接口题' | '输出题'
export type Format = 'Markdown' | 'LaTeX' | 'Typst' | '富文本'
export interface LatexConfig {
  compiler: string
  steps: string[]
  template: string
}
export type ResourceRole = '参考实现' | '候选解' | '生成器' | 'validator' | 'checker' | 'interactor' | 'manager' | '角色程序 A' | '角色程序 B' | 'grader'
export type ExpectedVerdict = 'AC' | 'WA' | 'TLE' | 'MLE' | 'RE' | 'CE'
export interface Problem {
  id: string; project: string; title: string; slug: string; kind: Kind; tags: string[]
  time: number; memory: number; format: Format; statements: Record<string, string>
  code: string; sampleIn: string; sampleOut: string; count: number; latex?: LatexConfig; tests?: TestCase[]; resources?: CodeResource[]; subtasks?: Subtask[]; judge?: JudgeConfig; generator?: GeneratorConfig
}
export const defaultLatexConfig: LatexConfig = {
  compiler: 'pdflatex',
  steps: ['{{compiler}} -interaction=nonstopmode -halt-on-error {{source}}'],
  template: `\\documentclass[UTF8]{ctexart}\n\\usepackage{amsmath,amssymb}\n\\usepackage[a4paper,margin=2.2cm]{geometry}\n\\begin{document}\n\n{{content}}\n\n\\end{document}\n`,
}
export interface JudgeConfig { mode: 'default' | 'special-judge' | 'interactive' | 'communication' | 'function'; checkerResourceId?: string; interactorResourceId?: string; managerResourceId?: string; graderResourceId?: string; protocol?: string; command?: string }
export interface GeneratorConfig { resourceId?: string; count: number; startIndex: number; group: string; arguments: string }
export interface Subtask { id: string; name: string; testIds: string[]; dependsOn: string[] }
export interface TestCase {
  id: string; group: string; source: '手写数据' | '生成器'; input: string; expected: string
  generation?: { resourceId: string; arguments: string[]; index: number }
  lastStatus?: 'passed' | 'wrong-answer' | 'runtime-error' | 'time-limit'; lastTimeMs?: number; lastError?: string
}
export interface CodeResource { id: string; role: ResourceRole; path: string; language: 'C++' | 'Java' | 'Python'; content: string; expectedVerdict?: ExpectedVerdict }
export interface Project { id: string; name: string; path: string }
export interface Contest { id: string; project: string; name: string; problems: string[]; exportTarget?: string }
export interface CommitRecord { id: string; project: string; message: string; createdAt: string; problemCount: number; testCount: number }
export interface ExportRecord { id: string; project: string; target: string; createdAt: string; verified: boolean; problemCount: number }
export type AgentMessageRole = 'user' | 'assistant'
export interface AgentMessage {
  role: AgentMessageRole
  content: string
  createdAt?: string
}
export interface AgentConversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
  messages: AgentMessage[]
  project?: string
  problemId?: string
}
export interface DemoState { version: 1; projects: Project[]; problems: Problem[]; contests: Contest[]; commits?: CommitRecord[]; exports?: ExportRecord[]; agentConversations?: AgentConversation[] }
export interface LocalProjectData { schemaVersion: 1; project: Project; problems: Problem[]; contests: Contest[]; commits: CommitRecord[]; exports: ExportRecord[]; agentConversations?: AgentConversation[] }
export function getResourceRoles(kind: Kind): ResourceRole[] {
  switch (kind) {
    case '交互题': return ['参考实现', '候选解', '生成器', 'interactor']
    case '通信题': return ['参考实现', '候选解', '生成器', 'manager', '角色程序 A', '角色程序 B']
    case '函数接口题': return ['参考实现', '候选解', '生成器', 'grader']
    case '输出题': return ['参考实现', '候选解', '生成器', 'validator']
    default: return ['参考实现', '候选解', '生成器', 'validator', 'checker']
  }
}
export const initialState: DemoState = {
  version: 1,
  projects: [{ id: 'autumn', name: '秋季训练赛 2026', path: '~/Contests/autumn-2026' }, { id: 'ideas', name: '灵感与题库', path: '~/Problems/ideas' }],
  problems: [
    { id: 'p1', project: 'autumn', title: '星轨之间', slug: 'star-trails', kind: '传统题', tags: ['图论', '最短路'], time: 2000, memory: 256, format: 'Markdown', count: 36, latex: structuredClone(defaultLatexConfig),
      statements: { 'zh-CN': '## 题目描述\n\n夜空中有 n 座空间站，由 m 条双向航道连接。每条航道都有一个非负的通行时间。\n\n你从编号为 1 的空间站出发，希望找到前往每座空间站的最短航行时间。请帮助领航员规划这段旅程。\n\n## 输入格式\n\n第一行包含两个整数 n 和 m，表示空间站和航道的数量。\n\n接下来 m 行，每行包含三个整数 u、v、w，表示空间站 u 与 v 之间存在一条通行时间为 w 的双向航道。\n\n## 输出格式\n\n输出 n 个整数，依次表示从空间站 1 到各空间站的最短时间。如果无法到达，输出 -1。\n\n## 数据范围\n\n- 1 ≤ n ≤ 100 000\n- 0 ≤ m ≤ 200 000\n- 0 ≤ w ≤ 1 000 000 000\n\n注意：答案可能超出 32 位整数的范围。', en: '## Description\n\nThere are n space stations connected by m undirected routes with non-negative travel times. Find the shortest travel time from station 1 to every station.\n\n## Input\n\nThe first line contains n and m. Each following line contains u, v and w.\n\n## Output\n\nPrint n distances. Print -1 for unreachable stations.' },
      code: '#include <bits/stdc++.h>\nusing namespace std;\nusing ll = long long;\n\nint main() {\n    ios::sync_with_stdio(false);\n    cin.tie(nullptr);\n    int n, m; cin >> n >> m;\n    vector<vector<pair<int,ll>>> g(n);\n    for (int i = 0; i < m; ++i) {\n        int u, v; ll w; cin >> u >> v >> w;\n        --u; --v;\n        g[u].push_back({v, w});\n        g[v].push_back({u, w});\n    }\n    const ll INF = 4e18;\n    vector<ll> d(n, INF);\n    priority_queue<pair<ll,int>, vector<pair<ll,int>>, greater<>> q;\n    d[0] = 0; q.push({0, 0});\n    while (!q.empty()) {\n        auto [dist, u] = q.top(); q.pop();\n        if (dist != d[u]) continue;\n        for (auto [v, w] : g[u]) if (d[v] > dist + w) {\n            d[v] = dist + w; q.push({d[v], v});\n        }\n    }\n    for (auto x : d) cout << (x == INF ? -1 : x) << " ";\n}\n', sampleIn: '4 4\n1 2 3\n2 3 2\n1 3 8\n3 4 1', sampleOut: '0 3 5 6' },
    ...(['无声的信号', '迷雾中的坐标', '森林的回响'] as const).map((title, i) => ({ id: `p${i+2}`, project: 'autumn', title, slug: ['silent-signal', 'hidden-coordinates', 'forest-echoes'][i], kind: (['通信题', '交互题', '函数接口题'] as Kind[])[i], tags: [['编码', '通信'], ['二分', '交互'], ['树', '接口']][i], time: 1000, memory: 256, format: 'Markdown' as Format, count: [12, 24, 18][i], statements: { 'zh-CN': `## 题目描述\n\n${title}的题面草稿。\n\n## 协议说明\n\n在此描述角色、可见输入和交互协议。\n\n## 数据范围\n\n在此补充边界条件。` }, code: '// 在此编写参考实现\n', sampleIn: '1', sampleOut: '1' })),
  ],
  contests: [{ id: 'c1', project: 'autumn', name: '秋季训练赛 · 正式卷', problems: ['p1','p2','p3'] }, { id: 'c2', project: 'autumn', name: '热身练习', problems: ['p1','p4'] }], commits: [], exports: [], agentConversations: [],
}
export function loadDemo(): DemoState {
  try { const data = JSON.parse(localStorage.getItem('shammaru-preview-v1') || 'null'); if (data?.version === 1 && Array.isArray(data.problems) && data.projects?.length && Array.isArray(data.contests)) return { ...data, agentConversations: Array.isArray(data.agentConversations) ? data.agentConversations : [] } } catch { /* Corrupt preview data falls back to the demo. */ }
  return structuredClone(initialState)
}

export function findSubtaskDependencyCycle(subtasks: Subtask[]): string[] {
  const byId = new Map(subtasks.map(subtask => [subtask.id, subtask]))
  const visiting = new Set<string>(); const visited = new Set<string>(); const stack: string[] = []
  function visit(id: string): string[] {
    if (visiting.has(id)) return [...stack.slice(stack.indexOf(id)), id]
    if (visited.has(id)) return []
    visiting.add(id); stack.push(id)
    for (const dependency of byId.get(id)?.dependsOn ?? []) { const cycle = visit(dependency); if (cycle.length) return cycle }
    stack.pop(); visiting.delete(id); visited.add(id); return []
  }
  for (const subtask of subtasks) { const cycle = visit(subtask.id); if (cycle.length) return cycle }
  return []
}
