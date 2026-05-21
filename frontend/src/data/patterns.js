export const PATTERNS = {
  SLIDING_WINDOW:      { label: "Sliding Window",        color: "#00D4FF", bg: "rgba(0,212,255,0.08)",      icon: "⧉" },
  TWO_POINTERS:        { label: "Two Pointers",           color: "#FF6B6B", bg: "rgba(255,107,107,0.08)",    icon: "⟷" },
  BINARY_SEARCH:       { label: "Binary Search",          color: "#FFD93D", bg: "rgba(255,217,61,0.08)",     icon: "⟨/⟩" },
  DYNAMIC_PROGRAMMING: { label: "Dynamic Programming",    color: "#6BCB77", bg: "rgba(107,203,119,0.08)",    icon: "◫" },
  BACKTRACKING:        { label: "Backtracking",           color: "#FF9A3C", bg: "rgba(255,154,60,0.08)",     icon: "↩" },
  GRAPH_BFS:           { label: "Graph BFS",              color: "#C77DFF", bg: "rgba(199,125,255,0.08)",    icon: "⬡" },
  GRAPH_DFS:           { label: "Graph DFS",              color: "#FF85A1", bg: "rgba(255,133,161,0.08)",    icon: "↓⬡" },
  GREEDY:              { label: "Greedy",                 color: "#4ECDC4", bg: "rgba(78,205,196,0.08)",     icon: "★" },
  HEAP:                { label: "Heap / Priority Queue",  color: "#FF6B9D", bg: "rgba(255,107,157,0.08)",    icon: "△" },
  INTERVALS:           { label: "Merge Intervals",        color: "#96CEB4", bg: "rgba(150,206,180,0.08)",    icon: "⊞" },
  HASH_MAP:            { label: "Hash Map",               color: "#F7B731", bg: "rgba(247,183,49,0.08)",     icon: "⟨#⟩" },
  STACK:               { label: "Stack / Monotonic",      color: "#A8E6CF", bg: "rgba(168,230,207,0.08)",    icon: "⊓" },
  LINKED_LIST:         { label: "Linked List",            color: "#FFB3BA", bg: "rgba(255,179,186,0.08)",    icon: "○—○" },
  TREE_DFS:            { label: "Tree DFS",               color: "#B5EAD7", bg: "rgba(181,234,215,0.08)",    icon: "⌥" },
  TREE_BFS:            { label: "Tree BFS / Level Order", color: "#FFDAC1", bg: "rgba(255,218,193,0.08)",    icon: "≡" },
  UNION_FIND:          { label: "Union Find",             color: "#E2F0CB", bg: "rgba(226,240,203,0.08)",    icon: "∪" },
  TRIE:                { label: "Trie",                   color: "#B5B9FF", bg: "rgba(181,185,255,0.08)",    icon: "⌗" },
  MATH:                { label: "Math / Bit Manipulation",color: "#AED9E0", bg: "rgba(174,217,224,0.08)",    icon: "∑" },
};

export const EXAMPLES = [
  { label: "Sliding Window",  text: "Find the longest substring without repeating characters." },
  { label: "DP",              text: "Given coin denominations and a target amount, find the fewest coins needed." },
  { label: "Graph BFS",       text: "Find the shortest transformation sequence from beginWord to endWord, changing one letter at a time, where each intermediate word must exist in a word list." },
  { label: "Backtracking",    text: "Generate all valid combinations of n pairs of parentheses." },
  { label: "Heap",            text: "Given an infinite stream of integers, find the median after each insertion." },
  { label: "Intervals",       text: "Given an array of meeting time intervals, find the minimum number of conference rooms required." },
];