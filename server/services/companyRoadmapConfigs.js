const COMPANY_CONFIGS = {
  Amazon: {
    displayName: 'Amazon',
    focusNotes:
      'Strong emphasis on Trees, Graphs, Sliding Window, Object-Oriented Low-Level Design (LLD), and Amazon Leadership Principles (STAR stories).',
    weights: { dsa: 38, problemSolving: 20, oop: 12, coreCs: 12, systemDesign: 10, behavioral: 8 },
    boostedTopics: [
      'Trees, BST & Heaps',
      'Graphs & Shortest Paths',
      'Object-Oriented Design & SOLID',
      'Amazon Leadership Principles & Behavioral',
      'Amazon OA & Coding Patterns',
    ],
    companyProblems: [
      { title: 'Number of Islands', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/number-of-islands/' },
      { title: 'LRU Cache', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/lru-cache/' },
      { title: 'Rotting Oranges', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/rotting-oranges/' },
      { title: 'Merge K Sorted Lists', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/merge-k-sorted-lists/' },
    ],
  },
  Google: {
    displayName: 'Google',
    focusNotes:
      'Focuses heavily on algorithmic depth: Graph theory, Dynamic Programming, Tries, Segment Trees/Intervals, optimal time-space complexity, and Googleyness.',
    weights: { dsa: 45, problemSolving: 25, oop: 8, coreCs: 10, systemDesign: 7, behavioral: 5 },
    boostedTopics: [
      'Dynamic Programming & Memoization',
      'Graphs & Shortest Paths',
      'Recursion, Backtracking & Tries',
      'Google Algorithmic Optimization & Edge Cases',
    ],
    companyProblems: [
      { title: 'Course Schedule II', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/course-schedule-ii/' },
      { title: 'Word Search II', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-search-ii/' },
      { title: 'Longest Increasing Path in a Matrix', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-increasing-path-in-a-matrix/' },
      { title: 'Merge Intervals', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/merge-intervals/' },
    ],
  },
  Microsoft: {
    displayName: 'Microsoft',
    focusNotes:
      'Balanced evaluation across Arrays/Strings, Linked Lists, Trees, clean modular OOP code, OS/DBMS fundamentals, and collaborative problem solving.',
    weights: { dsa: 36, problemSolving: 20, oop: 14, coreCs: 16, systemDesign: 8, behavioral: 6 },
    boostedTopics: [
      'Arrays, Strings & Two Pointers',
      'Trees, BST & Heaps',
      'Operating Systems & Concurrency',
      'Database Management & Indexing',
      'Microsoft Clean Code & Debugging Round',
    ],
    companyProblems: [
      { title: 'Spiral Matrix', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/spiral-matrix/' },
      { title: 'Lowest Common Ancestor of a Binary Tree', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/' },
      { title: 'Copy List with Random Pointer', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/copy-list-with-random-pointer/' },
      { title: 'Serialize and Deserialize Binary Tree', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/' },
    ],
  },
  Adobe: {
    displayName: 'Adobe',
    focusNotes:
      'Tests core DSA (Arrays, Bit Manipulation, DP, Trees), OS memory management, OOP internals, and analytical puzzles.',
    weights: { dsa: 38, problemSolving: 20, oop: 14, coreCs: 16, systemDesign: 6, behavioral: 6 },
    boostedTopics: [
      'Linked Lists, Stacks & Queues',
      'Dynamic Programming & Memoization',
      'Operating Systems & Concurrency',
      'Object-Oriented Design & SOLID',
      'Adobe CS Fundamentals & Puzzle Patterns',
    ],
    companyProblems: [
      { title: 'Sort Colors', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/sort-colors/' },
      { title: 'Reverse Nodes in k-Group', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/reverse-nodes-in-k-group/' },
      { title: 'Edit Distance', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/edit-distance/' },
    ],
  },
  Meta: {
    displayName: 'Meta',
    focusNotes:
      'High coding speed and bug-free execution: 2 medium/hard problems in 45 minutes, BFS/DFS, string parsing, and product-oriented system design.',
    weights: { dsa: 42, problemSolving: 25, oop: 8, coreCs: 8, systemDesign: 12, behavioral: 5 },
    boostedTopics: [
      'Arrays, Strings & Two Pointers',
      'Graphs & Shortest Paths',
      'Timed Problem Solving & Speed Drills',
      'Scalable System Design Fundamentals',
      'Meta Speed Coding & Dry-Run Verification',
    ],
    companyProblems: [
      { title: 'Valid Palindrome II', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-palindrome-ii/' },
      { title: 'Binary Tree Vertical Order Traversal', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/binary-tree-vertical-order-traversal/' },
      { title: 'Minimum Remove to Make Valid Parentheses', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/minimum-remove-to-make-valid-parentheses/' },
    ],
  },
  Oracle: {
    displayName: 'Oracle',
    focusNotes:
      'Deep focus on DBMS internals, SQL query optimization, transactions/ACID, OS multithreading, OOP/Java internals, and medium DSA.',
    weights: { dsa: 30, problemSolving: 16, oop: 16, coreCs: 24, systemDesign: 8, behavioral: 6 },
    boostedTopics: [
      'Database Management & Indexing',
      'Operating Systems & Concurrency',
      'Computer Networks & Protocols',
      'Object-Oriented Design & SOLID',
      'Oracle Database & Backend Internals',
    ],
    companyProblems: [
      { title: 'Two Sum', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/two-sum/' },
      { title: 'Design HashMap', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/design-hashmap/' },
      { title: 'Kth Largest Element in an Array', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
    ],
  },
  PayPal: {
    displayName: 'PayPal',
    focusNotes:
      'Fintech engineering focus: API reliability, ACID transactions, concurrency, clean OOP services, and practical DSA patterns.',
    weights: { dsa: 34, problemSolving: 18, oop: 14, coreCs: 18, systemDesign: 10, behavioral: 6 },
    boostedTopics: [
      'Database Management & Indexing',
      'Computer Networks & Protocols',
      'Scalable System Design Fundamentals',
      'PayPal Fintech Reliability & API Design',
    ],
    companyProblems: [
      { title: 'Valid Anagram', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-anagram/' },
      { title: 'Group Anagrams', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/group-anagrams/' },
      { title: 'Top K Frequent Elements', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/top-k-frequent-elements/' },
    ],
  },
  Atlassian: {
    displayName: 'Atlassian',
    focusNotes:
      'Practical machine coding / Low-Level Design with clean extensible classes, HashMap/Graph DSA, and Atlassian Values behavioral rounds.',
    weights: { dsa: 34, problemSolving: 20, oop: 18, coreCs: 10, systemDesign: 10, behavioral: 8 },
    boostedTopics: [
      'Object-Oriented Design & SOLID',
      'Timed Problem Solving & Speed Drills',
      'Atlassian Machine Coding & Values Interview',
    ],
    companyProblems: [
      { title: 'Design Snake Game', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/design-snake-game/' },
      { title: 'Rank Teams by Votes', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/rank-teams-by-votes/' },
      { title: 'Logger Rate Limiter', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/logger-rate-limiter/' },
    ],
  },
  Custom: {
    displayName: 'Target Tech Company',
    focusNotes:
      'Well-rounded software engineering placement track covering DSA patterns, core CS subjects, OOP design, and behavioral communication.',
    weights: { dsa: 36, problemSolving: 20, oop: 12, coreCs: 16, systemDesign: 8, behavioral: 8 },
    boostedTopics: [
      'Arrays, Strings & Two Pointers',
      'Trees, BST & Heaps',
      'Database Management & Indexing',
      'Company Interview Simulation & Resume Deep Dive',
    ],
    companyProblems: [
      { title: 'Maximum Subarray', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/maximum-subarray/' },
      { title: 'Binary Tree Level Order Traversal', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
      { title: 'Valid Parentheses', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/valid-parentheses/' },
    ],
  },
};

const TOPIC_BLUEPRINTS = [
  // Phase 1: Foundations & Core Patterns
  {
    phaseNumber: 1,
    title: 'Arrays, Strings & Two Pointers',
    category: 'Data Structures and Algorithms',
    subtopics: ['Prefix Sums & Kadane', 'Sliding Window', 'Two Pointers', 'Hashing & Frequency Maps'],
    basePriority: 'Critical',
    difficulty: 'Beginner',
    baseHours: 14,
    recommendedProblems: [
      { title: 'Two Sum', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/two-sum/' },
      { title: 'Longest Substring Without Repeating Characters', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
      { title: 'Subarray Sum Equals K', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/subarray-sum-equals-k/' },
    ],
    resources: [
      { title: 'Sliding Window & Two Pointer Patterns', type: 'Guide', url: 'https://leetcode.com/explore/' },
      { title: 'Time & Space Complexity Analysis', type: 'Article', url: 'https://cp-algorithms.com/' },
    ],
  },
  {
    phaseNumber: 1,
    title: 'Linked Lists, Stacks & Queues',
    category: 'Data Structures and Algorithms',
    subtopics: ['Fast/Slow Pointers', 'In-Place Reversal', 'Monotonic Stack', 'Sliding Window Maximum'],
    basePriority: 'High',
    difficulty: 'Beginner',
    baseHours: 10,
    recommendedProblems: [
      { title: 'Reverse Linked List', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/reverse-linked-list/' },
      { title: 'Daily Temperatures', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/daily-temperatures/' },
      { title: 'Min Stack', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/min-stack/' },
    ],
    resources: [
      { title: 'Monotonic Stack Deep Dive', type: 'Article', url: 'https://cp-algorithms.com/' },
    ],
  },
  {
    phaseNumber: 1,
    title: 'Binary Search & Greedy Techniques',
    category: 'Problem Solving',
    subtopics: ['Binary Search on Answer', 'Rotated Arrays', 'Interval Scheduling', 'Greedy Proof Patterns'],
    basePriority: 'High',
    difficulty: 'Intermediate',
    baseHours: 10,
    recommendedProblems: [
      { title: 'Search in Rotated Sorted Array', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
      { title: 'Koko Eating Bananas', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/koko-eating-bananas/' },
      { title: 'Non-overlapping Intervals', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/non-overlapping-intervals/' },
    ],
    resources: [
      { title: 'Binary Search on Monotonic Predicates', type: 'Guide', url: 'https://leetcode.com/explore/' },
    ],
  },
  {
    phaseNumber: 1,
    title: 'Object-Oriented Design & SOLID',
    category: 'Object-Oriented Programming',
    subtopics: ['Encapsulation & Polymorphism', 'SOLID Principles', 'Design Patterns (Factory, Strategy, Observer)', 'Clean Class Modeling'],
    basePriority: 'High',
    difficulty: 'Intermediate',
    baseHours: 8,
    recommendedProblems: [
      { title: 'Design Parking Lot (LLD)', difficulty: 'Medium', platform: 'SystemDesign', url: 'https://refactoring.guru/design-patterns' },
      { title: 'Design Tic-Tac-Toe', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/design-tic-tac-toe/' },
    ],
    resources: [
      { title: 'Refactoring Guru Design Patterns', type: 'Docs', url: 'https://refactoring.guru/design-patterns' },
    ],
  },

  // Phase 2: Trees, Graphs, DP & Core CS
  {
    phaseNumber: 2,
    title: 'Recursion, Backtracking & Tries',
    category: 'Data Structures and Algorithms',
    subtopics: ['Subsets & Permutations', 'Constraint Backtracking', 'Prefix Tree Implementation', 'Word Search Patterns'],
    basePriority: 'High',
    difficulty: 'Intermediate',
    baseHours: 11,
    recommendedProblems: [
      { title: 'Combination Sum', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/combination-sum/' },
      { title: 'Implement Trie (Prefix Tree)', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/implement-trie-prefix-tree/' },
      { title: 'N-Queens', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/n-queens/' },
    ],
    resources: [
      { title: 'Backtracking State-Space Trees', type: 'Guide', url: 'https://cp-algorithms.com/' },
    ],
  },
  {
    phaseNumber: 2,
    title: 'Trees, BST & Heaps',
    category: 'Data Structures and Algorithms',
    subtopics: ['DFS/BFS Traversals', 'Lowest Common Ancestor', 'BST Validation & Inorder', 'Top-K Heap Patterns'],
    basePriority: 'Critical',
    difficulty: 'Intermediate',
    baseHours: 14,
    recommendedProblems: [
      { title: 'Validate Binary Search Tree', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/validate-binary-search-tree/' },
      { title: 'Diameter of Binary Tree', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/diameter-of-binary-tree/' },
      { title: 'Find Median from Data Stream', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/find-median-from-data-stream/' },
    ],
    resources: [
      { title: 'Tree Traversal & Recursion Playbook', type: 'Article', url: 'https://leetcode.com/explore/' },
    ],
  },
  {
    phaseNumber: 2,
    title: 'Database Management & Indexing',
    category: 'DBMS',
    subtopics: ['Normalization (1NF-BCNF)', 'ACID & Isolation Levels', 'B+ Tree Indexing & Query Plans', 'Complex SQL Joins & Window Functions'],
    basePriority: 'High',
    difficulty: 'Intermediate',
    baseHours: 9,
    recommendedProblems: [
      { title: 'Second Highest Salary (SQL)', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/second-highest-salary/' },
      { title: 'Department Top Three Salaries (SQL)', difficulty: 'Hard', platform: 'LeetCode', url: 'https://leetcode.com/problems/department-top-three-salaries/' },
    ],
    resources: [
      { title: 'Use The Index, Luke - SQL Indexing Guide', type: 'Docs', url: 'https://use-the-index-luke.com/' },
    ],
  },
  {
    phaseNumber: 2,
    title: 'Operating Systems & Concurrency',
    category: 'Operating Systems',
    subtopics: ['Processes vs Threads', 'CPU Scheduling & Deadlocks', 'Virtual Memory & Paging', 'Mutex, Semaphores & Locks'],
    basePriority: 'High',
    difficulty: 'Intermediate',
    baseHours: 9,
    recommendedProblems: [
      { title: 'Print in Order (Concurrency)', difficulty: 'Easy', platform: 'LeetCode', url: 'https://leetcode.com/problems/print-in-order/' },
      { title: 'Building H2O (Synchronization)', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/building-h2o/' },
    ],
    resources: [
      { title: 'OSTEP – Operating Systems: Three Easy Pieces', type: 'Docs', url: 'https://pages.cs.wisc.edu/~remzi/OSTEP/' },
    ],
  },

  // Phase 3: Advanced Algorithms, Networks & System Design
  {
    phaseNumber: 3,
    title: 'Graphs & Shortest Paths',
    category: 'Data Structures and Algorithms',
    subtopics: ['BFS/DFS on Grids & Adjacency Lists', 'Topological Sort', 'Union-Find (DSU)', 'Dijkstra & Bellman-Ford'],
    basePriority: 'Critical',
    difficulty: 'Advanced',
    baseHours: 16,
    recommendedProblems: [
      { title: 'Course Schedule', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/course-schedule/' },
      { title: 'Network Delay Time', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/network-delay-time/' },
      { title: 'Redundant Connection', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/redundant-connection/' },
    ],
    resources: [
      { title: 'CP-Algorithms Graph Algorithms', type: 'Docs', url: 'https://cp-algorithms.com/graph/' },
    ],
  },
  {
    phaseNumber: 3,
    title: 'Dynamic Programming & Memoization',
    category: 'Data Structures and Algorithms',
    subtopics: ['1D & 2D DP', '0/1 & Unbounded Knapsack', 'LIS & LCS Patterns', 'DP on Grids & Trees'],
    basePriority: 'Critical',
    difficulty: 'Advanced',
    baseHours: 18,
    recommendedProblems: [
      { title: 'Coin Change', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/coin-change/' },
      { title: 'Longest Increasing Subsequence', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/longest-increasing-subsequence/' },
      { title: 'Partition Equal Subset Sum', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/partition-equal-subset-sum/' },
    ],
    resources: [
      { title: 'Dynamic Programming State Transitions Guide', type: 'Guide', url: 'https://cp-algorithms.com/' },
    ],
  },
  {
    phaseNumber: 3,
    title: 'Computer Networks & Protocols',
    category: 'Computer Networks',
    subtopics: ['OSI vs TCP/IP Layers', 'HTTP/HTTPS, TLS Handshake', 'DNS Resolution & CDN', 'TCP Congestion Control & Sockets'],
    basePriority: 'Medium',
    difficulty: 'Intermediate',
    baseHours: 7,
    recommendedProblems: [
      { title: 'Trace Full Browser URL Request Lifecycle', difficulty: 'Medium', platform: 'SystemDesign', url: 'https://roadmap.sh/' },
    ],
    resources: [
      { title: 'High Performance Browser Networking', type: 'Docs', url: 'https://hpbn.co/' },
    ],
  },
  {
    phaseNumber: 3,
    title: 'Scalable System Design Fundamentals',
    category: 'System Design fundamentals',
    subtopics: ['Load Balancing & Caching (Redis)', 'Database Sharding & Replication', 'Rate Limiting & Message Queues', 'Designing URL Shortener / Notification Service'],
    basePriority: 'Medium',
    difficulty: 'Advanced',
    baseHours: 10,
    recommendedProblems: [
      { title: 'Design TinyURL & Analytics Service', difficulty: 'Medium', platform: 'SystemDesign', url: 'https://github.com/donnemartin/system-design-primer' },
      { title: 'Design Rate Limiter', difficulty: 'Medium', platform: 'SystemDesign', url: 'https://github.com/donnemartin/system-design-primer' },
    ],
    resources: [
      { title: 'System Design Primer', type: 'Docs', url: 'https://github.com/donnemartin/system-design-primer' },
    ],
  },

  // Phase 4: Speed Drills, Company Prep & Behavioral
  {
    phaseNumber: 4,
    title: 'Timed Problem Solving & Speed Drills',
    category: 'Problem Solving',
    subtopics: ['45-Min Mock Coding Sets', 'Edge-Case Checklist & Dry Runs', 'Code Readability Under Pressure', 'Complexity Tradeoff Articulation'],
    basePriority: 'High',
    difficulty: 'Advanced',
    baseHours: 10,
    recommendedProblems: [
      { title: '3Sum', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/3sum/' },
      { title: 'Word Break', difficulty: 'Medium', platform: 'LeetCode', url: 'https://leetcode.com/problems/word-break/' },
    ],
    resources: [
      { title: 'Interview Coding Communication Checklist', type: 'Guide', url: 'https://techinterviewhandbook.org/' },
    ],
  },
  {
    phaseNumber: 4,
    title: 'Company-Specific Mock & Pattern Sprint',
    category: 'Company-specific interview preparation',
    subtopics: ['Company High-Frequency Questions', 'Online Assessment Simulation', 'Resume Project Deep-Dive Questions', 'Architecture Tradeoff Defense'],
    basePriority: 'Critical',
    difficulty: 'Advanced',
    baseHours: 10,
    recommendedProblems: [],
    resources: [
      { title: 'Tech Interview Handbook – Company Guides', type: 'Guide', url: 'https://techinterviewhandbook.org/' },
    ],
  },
  {
    phaseNumber: 4,
    title: 'Behavioral Interviews & STAR Stories',
    category: 'HR and behavioral interviews',
    subtopics: ['STAR Story Bank (Conflict, Ownership, Failure)', 'Project Impact Metrics', 'Why This Company & Role', 'Questions to Ask Interviewers'],
    basePriority: 'High',
    difficulty: 'Beginner',
    baseHours: 6,
    recommendedProblems: [
      { title: 'Draft 6 Core STAR Stories for Past Projects', difficulty: 'Easy', platform: 'Behavioral', url: 'https://techinterviewhandbook.org/behavioral-interview/' },
    ],
    resources: [
      { title: 'STAR Method Behavioral Playbook', type: 'Guide', url: 'https://techinterviewhandbook.org/behavioral-interview/' },
    ],
  },
];

const getCompanyConfig = (companyName) => {
  if (!companyName) return COMPANY_CONFIGS.Custom;
  const normalized = Object.keys(COMPANY_CONFIGS).find(
    (key) => key.toLowerCase() === String(companyName).trim().toLowerCase()
  );
  if (normalized) return COMPANY_CONFIGS[normalized];
  return {
    ...COMPANY_CONFIGS.Custom,
    displayName: String(companyName).trim(),
  };
};

module.exports = {
  COMPANY_CONFIGS,
  TOPIC_BLUEPRINTS,
  getCompanyConfig,
};
