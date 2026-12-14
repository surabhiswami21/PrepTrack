export const notesData = [
    {
        subject: "OOPs (Object-Oriented Programming)",
        tag: "Core Java / C++",
        notes: [
            "Encapsulation: Bundles fields and methods inside a class and restricts direct mutation using private fields + getters/setters.",
            "Abstraction: Hides internal implementation via abstract classes or interfaces, exposing only the behavioral contract.",
            "Inheritance: Enables IS-A reuse across subclasses; prefer composition over deep inheritance trees to avoid tight coupling.",
            "Polymorphism: Compile-time (method overloading via parameter signatures) vs Runtime (method overriding resolved via dynamic dispatch).",
            "Abstract Class vs Interface: Abstract class can have state, constructors, and concrete methods; Interface supports multiple inheritance and defines pure contracts (plus default/static methods in Java 8+).",
            "SOLID Principles: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion."
        ]
    },
    {
        subject: "DBMS & Normalization",
        tag: "Database Theory",
        notes: [
            "Keys: Super Key (unique identifier) -> Candidate Key (minimal super key) -> Primary Key (chosen non-null identifier) -> Foreign Key (referential integrity link).",
            "1NF: Atomic column values with no repeating groups; 2NF: No partial dependency on part of a composite key.",
            "3NF: No transitive dependency (non-key attribute depending on another non-key attribute); BCNF: Every determinant must be a candidate key.",
            "ACID Properties: Atomicity (all or nothing), Consistency (schema rules intact), Isolation (concurrent txns safe), Durability (survives crash via WAL).",
            "Indexing: B+ Tree indexes speed up SELECT/JOIN/WHERE lookups to O(log N) while adding overhead on INSERT/UPDATE/DELETE.",
            "Concurrency Issues: Dirty Read, Non-Repeatable Read, Phantom Read — solved via Read Committed, Repeatable Read, and Serializable isolation."
        ]
    },
    {
        subject: "SQL Query Cheatsheet",
        tag: "Practical Queries",
        notes: [
            "Execution Order: FROM / JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT.",
            "WHERE vs HAVING: WHERE filters raw rows before aggregation; HAVING filters grouped rows after GROUP BY (supports COUNT, SUM, AVG).",
            "JOIN Types: INNER (matching both), LEFT (all left + matching right), RIGHT (all right + matching left), FULL OUTER (all rows), SELF JOIN (hierarchy/pairs).",
            "2nd Highest Salary: SELECT MAX(salary) FROM emp WHERE salary < (SELECT MAX(salary) FROM emp); or DENSE_RANK() OVER (ORDER BY salary DESC).",
            "Window Functions: ROW_NUMBER() -> 1,2,3,4 | RANK() -> 1,2,2,4 (skips) | DENSE_RANK() -> 1,2,2,3 (no skip).",
            "DELETE vs TRUNCATE vs DROP: DELETE removes filtered rows (DML, rollbackable); TRUNCATE clears all rows fast (DDL); DROP deletes table & schema."
        ]
    },
    {
        subject: "Operating Systems",
        tag: "System Concepts",
        notes: [
            "Process vs Thread: Processes have isolated virtual address spaces; threads share heap/code within a process and switch context faster.",
            "CPU Scheduling: FCFS (convoy effect), SJF (optimal avg wait time, starvation risk), Round Robin (fair time quantum, good response time).",
            "Deadlock (4 Coffman Conditions): Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait — break any one to prevent deadlock.",
            "Mutex vs Semaphore: Mutex has thread ownership (lock/unlock by same thread); Semaphore is a signaling counter (wait/signal).",
            "Virtual Memory & Paging: Divides memory into fixed-size pages/frames; TLB caches page-table lookups; LRU/FIFO replace pages on page faults.",
            "Thrashing: Excessive paging when active working set exceeds physical RAM, causing CPU utilization to drop sharply."
        ]
    },
    {
        subject: "Computer Networks",
        tag: "Protocols & Web",
        notes: [
            "OSI 7 Layers: Physical, Data Link, Network, Transport, Session, Presentation, Application.",
            "TCP vs UDP: TCP is reliable, ordered, connection-oriented (3-way handshake SYN -> SYN-ACK -> ACK); UDP is fast, connectionless (DNS, streaming).",
            "HTTP vs HTTPS: HTTPS secures HTTP over TLS using certificates for identity verification and symmetric keys for encrypted payload.",
            "DNS Resolution: Browser cache -> OS hosts -> Recursive Resolver -> Root -> TLD (.com/.in) -> Authoritative Name Server -> IP address.",
            "HTTP Status Codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 500 Server Error.",
            "MAC vs IP: MAC is physical 48-bit Data Link address (NIC); IP is logical Network layer address (IPv4 32-bit / IPv6 128-bit)."
        ]
    },
    {
        subject: "DSA Patterns & Complexity",
        tag: "Coding Rounds",
        notes: [
            "Two Pointers / Sliding Window: O(n) time for sorted pair sums, subarray targets, and longest substring without repeating chars.",
            "Binary Search: O(log n) on sorted arrays or monotonic answer spaces (e.g., rotated sorted array, allocate minimum pages).",
            "Stack & Monotonic Stack: O(n) for balanced parentheses, next greater element, and histogram largest rectangle.",
            "BFS vs DFS: BFS (Queue) finds shortest path in unweighted graphs/trees; DFS (Recursion) handles connected components, cycle detection, topological sort.",
            "Dynamic Programming: Identify state + transition + base case; optimize 2D DP tables to 1D arrays when only previous row/state is needed.",
            "Sorting Complexities: Merge Sort O(n log n) stable; Quick Sort O(n log n) avg / O(n^2) worst in-place; Heap Sort O(n log n) in-place."
        ]
    },
    {
        subject: "Java Core & Collections",
        tag: "Java Interviews",
        notes: [
            "String vs StringBuilder vs StringBuffer: String is immutable (String Pool); StringBuilder is mutable & fast; StringBuffer is synchronized/thread-safe.",
            "HashMap Internals (Java 8+): Array of buckets; hash(key) -> index; linked list converts to Red-Black Tree when bucket size >= 8.",
            "ArrayList vs LinkedList: ArrayList gives O(1) random access via contiguous array; LinkedList gives O(1) head/tail insert/delete but O(n) access.",
            "Checked vs Unchecked Exceptions: Checked (IOException, SQLException) enforced at compile time; Unchecked (RuntimeException) occur at runtime.",
            "Comparable vs Comparator: Comparable uses compareTo() inside the class; Comparator uses compare(a, b) externally for custom sorts.",
            "Java 8 Features: Lambda expressions, Stream API (map/filter/reduce), Optional (null safety), default/static methods in interfaces."
        ]
    },
    {
        subject: "Spring Boot & REST APIs",
        tag: "Backend Projects",
        notes: [
            "IoC & Dependency Injection: Spring container manages Bean lifecycles; prefer constructor injection for immutability and easy testing.",
            "Layered Annotations: @RestController (HTTP/JSON) -> @Service (business logic) -> @Repository (Spring Data JPA) -> @Entity (DB table).",
            "JWT Stateless Auth: Login generates signed JWT -> Client sends Authorization: Bearer <token> -> OncePerRequestFilter validates & populates SecurityContext.",
            "HTTP Idempotency: GET, PUT, DELETE are idempotent (repeating produces same state); POST creates new resources and is non-idempotent.",
            "CORS: Configure CorsConfigurationSource in Spring Security so browser preflight OPTIONS requests from frontend origin succeed.",
            "@Transactional & N+1 Fix: @Transactional ensures atomicity; fix N+1 lazy-loading queries using JOIN FETCH or @EntityGraph."
        ]
    },
    {
        subject: "React & Frontend Essentials",
        tag: "Frontend Projects",
        notes: [
            "Virtual DOM & Reconciliation: React builds a lightweight in-memory tree, diffs state updates, and batches minimal real DOM changes.",
            "Core Hooks: useState (local state), useEffect (API fetch/cleanup with dependency array), useMemo/useCallback (memoization), useRef (DOM/mutable ref).",
            "Keys in Lists: Always use stable unique IDs (not array indices) as React keys to prevent reconciliation bugs on reorder/delete.",
            "Controlled Inputs: Form inputs driven by React state (value + onChange) give predictable validation and submission handling.",
            "Axios Interceptors: Attach JWT Bearer token automatically on outgoing requests and handle 401/403 responses centrally."
        ]
    },
    {
        subject: "Aptitude & Pseudocode Formulas",
        tag: "Online Assessments",
        notes: [
            "Speed, Time & Distance: km/hr -> m/s multiply by 5/18; m/s -> km/hr multiply by 18/5. Average speed = 2xy / (x + y) for equal distances.",
            "Profit & Loss: Profit% = ((SP - CP) / CP) * 100; Successive discounts a% and b% = a + b - (ab / 100).",
            "Time & Work: If A takes x days and B takes y days, together = (xy) / (x + y) days. Efficiency is inversely proportional to time.",
            "Permutations & Combinations: nPr = n! / (n - r)! (order matters); nCr = n! / (r!(n - r)!) (selection only).",
            "Bitwise Tricks in Pseudocode: (n & 1) == 1 checks odd; n & (n - 1) == 0 checks power of 2; x ^ x == 0 cancels duplicates."
        ]
    }
];
