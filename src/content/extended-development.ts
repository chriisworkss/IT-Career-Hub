import { lesson, type Lesson } from "./catalog";

export const developmentExtensions: Record<string, Lesson[]> = {
  programming: [
    lesson(
      [
        "programming-data",
        "Choose arrays and keyed collections deliberately",
        "Data structures",
        "Arrays represent an ordered sequence and support indexing by position. Maps associate keys with values, while sets track unique values. A linear search walks values until it finds a match. A keyed collection can avoid repeating that scan when the task is primarily lookup by a stable ID.",
        "For exam answers indexed by question ID, one map entry can replace the earlier answer when the learner changes it. For ordered display, keep the question IDs separately so display order is deliberate.",
        "Array · map · set · linear search · stable ID",
        [
          "A map keyed by question ID",
          "An unordered collection of scores without IDs",
          "A new independent array for every display",
        ],
        "A map associates the current answer with a stable identifier, independently of display order.",
      ],
      {
        prompt:
          "Which collection fits a lookup that retrieves the current answer for a given question ID?",
        code: {
          language: "java",
          value:
            'Map<String, String> answers = new HashMap<>();\nanswers.put("q1", "DNS");\nString answer = answers.get("q1");',
        },
      },
    ),
    lesson(
      [
        "programming-objects",
        "Use classes to protect an invariant",
        "Object-oriented design",
        "An object combines related state and behavior. A class can centralize rules such as preserving a nonnegative counter and limiting what callers can modify. Encapsulation makes it easier to reason about which operations can change the state. Inheritance is useful when there is a genuine substitutable relationship, while composition often models collaboration.",
        "A counter exposes AddMinutes and a read-only Minutes property. Callers cannot set the total directly. AddMinutes checks its input and uses checked arithmetic to surface an overflow rather than silently changing the meaning of the count.",
        "Encapsulation · invariant · composition · overflow",
        [
          "Route changes through a validated method",
          "Expose the backing field as unrestricted public state",
          "Add subclasses to bypass validation",
        ],
        "A validated method gives state mutations a single place to enforce the constraints.",
      ],
      {
        prompt:
          "How can a class protect its minute counter from unintended changes?",
        code: {
          language: "csharp",
          value:
            "public sealed class StudyCounter {\n  public int Minutes { get; private set; }\n  public void AddMinutes(int amount) {\n    if (amount < 0) throw new ArgumentOutOfRangeException(nameof(amount));\n    Minutes = checked(Minutes + amount);\n  }\n}",
        },
      },
    ),
    lesson(
      [
        "programming-errors",
        "Handle bad input and debug reproducibly",
        "Testing",
        "Validation handles expected invalid input close to the trust boundary. Exceptions can signal failure between layers, but callers still need an actionable error state. A useful bug report records the input, expected output, actual output, and environment. Reproduce a failing case before changing code, then add a test that would have failed before the repair.",
        "A conversion tool receives an empty field and incorrectly treats it as zero because Number of an empty string returns zero in JavaScript. Reject the trimmed empty string first, then parse and confirm the resulting number is finite.",
        "Validation boundary · exception · reproducible input · failing test",
        [
          "Validate an empty string before numeric conversion",
          "Treat every JavaScript conversion result as directly usable",
          "Ignore input-related errors and continue",
        ],
        "JavaScript numeric conversion accepts empty strings as zero, so the application must preserve the distinction explicitly.",
      ],
      {
        prompt:
          "How can a numeric tool distinguish a missing value from the valid number zero?",
        code: {
          language: "javascript",
          value:
            'if (!input.trim()) throw new Error("Enter a value");\nconst value = Number(input);\nif (!Number.isFinite(value)) throw new Error("Enter a finite number");',
        },
      },
    ),
  ],
  web: [
    lesson(
      [
        "web-responsive",
        "Plan responsive layout with flex and grid",
        "CSS layout",
        "Flexbox lays items out primarily along one axis and lets them shrink or wrap according to their constraints. Grid controls rows and columns together. A grid item’s intrinsic minimum can cause horizontal overflow. Use minmax(0, 1fr) or a zero minimum where content should wrap within the available track.",
        "For a dashboard with two columns and a long technical identifier, size both tracks with minmax(0, 1fr) and allow the identifier to wrap. At narrow widths, switch to a single column and keep the keyboard and reading order consistent.",
        "Flexbox · grid track · min-content · breakpoint",
        [
          "Allow tracks to shrink and wrap the identifier",
          "Increase the fixed width of both columns",
          "Hide all overflow and keep the text clipped",
        ],
        "A flexible minimum and wrapping preserve access to content without a horizontal page scroll.",
      ],
      {
        prompt:
          "What solves a dashboard overflow caused by a long identifier inside a flexible grid?",
        code: {
          language: "css",
          value:
            ".dashboard {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  overflow-wrap: anywhere;\n}\n@media (max-width: 42rem) {\n  .dashboard { grid-template-columns: minmax(0, 1fr); }\n}",
        },
      },
    ),
    lesson(
      [
        "web-react-state",
        "Keep React state and effects scoped",
        "React",
        "Props are values received from a parent. State holds values that can change across renders. Derive simple values from existing inputs during rendering, and use effects to synchronize with an external system such as a browser event or timer. Provide a cleanup for subscriptions and avoid losing identity through unstable list keys.",
        "A timer component subscribes to browser ticks but computes remaining time from a stored deadline. Its effect unregisters the timer when the component leaves. A derived completion percentage can be calculated from current props without a second state variable.",
        "Props · state · effect cleanup · derived value",
        [
          "Compute the percentage from the current props during render",
          "Store separate copies of derived data and update them manually in every handler",
          "Generate a random list key for each render",
        ],
        "Deriving a simple value from its source keeps both values consistent.",
      ],
      {
        prompt:
          "Where should a simple completion percentage normally be calculated in React?",
        source: "https://react.dev/learn/you-might-not-need-an-effect",
      },
    ),
    lesson(
      [
        "web-trust-boundaries",
        "Render untrusted content as text",
        "Web security",
        "A browser can interpret text as markup if the application inserts it through an HTML parsing API. When displaying user-controlled input, use text rendering or a carefully configured sanitizer appropriate to the output type. Treat URLs, HTML attributes, and executable script contexts as distinct boundaries.",
        "A notebook wants Markdown formatting without executing user-supplied HTML. Use a renderer that skips raw HTML and prevents images in notes from making outside requests. Verify script-like input is passive and existing formatting still renders.",
        "Untrusted input · HTML parsing · context · sanitization",
        [
          "Render text through a Markdown pipeline that skips raw HTML",
          "Insert arbitrary note text through innerHTML",
          "Accept every external resource URL in a private notebook",
        ],
        "Disabling raw HTML and restricting resource rendering preserves formatting while avoiding executable markup.",
      ],
      {
        prompt:
          "What preserves Markdown formatting while keeping raw note HTML passive?",
        source: "https://react.dev/reference/react-dom/components/common",
      },
    ),
  ],
  databases: [
    lesson(
      [
        "sql-data-model",
        "Normalize a small relational model",
        "Modeling",
        "Normalization reduces inconsistencies from storing the same fact in several places. Define what one row represents, choose a stable key, and separate independent entities into their own tables. An association table can represent many-to-many relationships, often with a unique pair of foreign keys.",
        "A learner can belong to multiple study groups, and each group has many learners. Store learners and groups separately. A memberships table stores the learner and group IDs and uses a unique pair to prevent enrolling the same person twice.",
        "Entity · normalization · junction table · unique constraint",
        [
          "A memberships table with a unique learner/group pair",
          "A comma-separated list of group names in every learner row",
          "A repeated copy of every learner address in each group",
        ],
        "A junction table records exactly one relationship per row and both references can be enforced.",
      ],
      { prompt: "What schema represents a many-to-many membership cleanly?" },
    ),
    lesson(
      [
        "sql-grouping",
        "Filter rows and groups at the right stage",
        "SQL",
        "WHERE filters input rows before grouping. GROUP BY forms groups, aggregate functions summarize them, and HAVING filters the groups using grouped or aggregated values. ORDER BY controls result order after selection. Explicit grouping and ordering make intent clearer across SQL dialects.",
        "To report departments with at least three urgent tickets, first use WHERE to select urgent tickets, group by department, and then use HAVING COUNT(*) >= 3. An aggregate threshold is about a completed group, not an individual row.",
        "WHERE · GROUP BY · HAVING · ORDER BY · aggregate",
        [
          "HAVING COUNT(*) >= 3",
          "WHERE COUNT(*) >= 3",
          "ORDER BY COUNT(*) >= 3",
        ],
        "HAVING filters groups after aggregation, so the final count is available when applying the threshold.",
      ],
      {
        prompt:
          "Which clause restricts an aggregate result to groups with at least three records?",
        code: {
          language: "sql",
          value:
            "SELECT department_id, COUNT(*) AS urgent_count\nFROM tickets WHERE priority <= 2\nGROUP BY department_id\nHAVING COUNT(*) >= 3\nORDER BY urgent_count DESC;",
        },
      },
    ),
    lesson(
      [
        "sql-writes",
        "Verify intended rows before writing SQL",
        "Data integrity",
        "INSERT creates rows, UPDATE modifies existing rows, and DELETE removes rows. An UPDATE or DELETE without the intended predicate may affect the whole table. The same condition in a read-only SELECT helps inspect the target set before a write. Use parameters for external values when a software driver supports them.",
        "In a disposable sample database, check which ticket has id = 4 before changing its priority. Run the change inside a test transaction, inspect the resulting row, and roll the transaction back while you learn.",
        "Predicate · bound parameter · transaction · affected rows",
        [
          "Run a SELECT with the same WHERE condition before changing any rows",
          "Temporarily remove the WHERE clause from the update",
          "Build SQL by concatenating arbitrary external inputs",
        ],
        "The SELECT previews the affected set without making a modification.",
      ],
      {
        prompt:
          "Which step helps verify the intended rows before running an UPDATE?",
        code: {
          language: "sql",
          value:
            "SELECT * FROM tickets WHERE id = 4;\nBEGIN;\nUPDATE tickets SET priority = 2 WHERE id = 4;\nSELECT * FROM tickets WHERE id = 4;\nROLLBACK;",
        },
      },
    ),
    lesson(
      [
        "sql-engines",
        "Choose between embedded and server databases",
        "Database engines",
        "SQLite embeds a database engine in the application process and is useful for local files and many read-heavy workloads. PostgreSQL runs a separate database service with its own users, connections, and concurrency behavior. A platform such as Supabase can provide hosted PostgreSQL and optional surrounding services. Keep service credentials out of browser bundles.",
        "Use SQLite in a browser worker for disposable lesson queries. If a future team application requires shared accounts and multi-user access, evaluate a server database with authenticated access boundaries and backups rather than distributing a private connection string.",
        "Embedded database · database service · connection · authorization",
        [
          "A server-side data boundary with authenticated access",
          "A private database password embedded in the browser code",
          "An unreviewed SQLite snapshot distributed to every applicant",
        ],
        "A server boundary can enforce identity and data access without exposing privileged database credentials.",
      ],
      {
        prompt:
          "What architecture helps support shared application data without embedding privileged database credentials?",
        source: "https://www.postgresql.org/docs/current/tutorial-arch.html",
      },
    ),
  ],
  cloud: [
    lesson(
      [
        "cloud-containers",
        "Understand virtual machine and container boundaries",
        "Compute",
        "A virtual machine runs a guest operating system on virtualized resources. A container packages an application and dependencies and normally shares a kernel with its host environment. Images describe filesystem layers and startup configuration. An orchestrator schedules workloads and replaces unhealthy instances based on configured policies.",
        "Build an image for a training service and deploy two replicas behind a service address. Send the health checks to an endpoint that measures useful readiness. If one instance is replaced, verify the other can still serve a request.",
        "Guest kernel · container image · replica · readiness",
        [
          "A container usually shares a host kernel, while a VM boots a guest kernel",
          "Every container must boot its own kernel",
          "An orchestrator guarantees an application has correct health checks",
        ],
        "Kernel sharing distinguishes common container runtimes from conventional virtual machines.",
      ],
      {
        prompt:
          "What is a common isolation difference between a container and a virtual machine?",
        source:
          "https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/",
      },
    ),
    lesson(
      [
        "cloud-storage",
        "Choose object storage and caching deliberately",
        "Infrastructure",
        "Object storage exposes objects addressed by keys and metadata, usually through an API. Block storage exposes sectors to an operating system, which can construct a file system. A CDN caches eligible responses closer to users. Load balancing routes requests among eligible origins or instances and may use health checks.",
        "A static project stores immutable asset objects with versioned keys. A CDN can cache those files aggressively, while the HTML should revalidate because it names the current versions. Keep private backups in a separate access-controlled storage location.",
        "Object key · block volume · CDN · cache policy · load balancer",
        [
          "Use versioned cacheable keys for assets and revalidate the entry document",
          "Cache every private backup until it expires",
          "Force all files through the same cache lifetime",
        ],
        "Content-addressed assets remain valid while the entry document can direct browsers to a new release.",
      ],
      {
        prompt:
          "What caching approach supports publishing updated static assets without losing the benefits of CDN caching?",
        source: "https://developers.cloudflare.com/cache/",
      },
    ),
    lesson(
      [
        "cloud-observe",
        "Choose operational signals for a service",
        "Monitoring",
        "Metrics summarize behavior over time. Logs provide event details and traces can associate work across components. Watch helpful signals such as latency, traffic, errors, and saturation. Define thresholds relative to user impact and collect only data appropriate to your privacy and retention policy.",
        "After a release, compare request success rate and high-percentile latency with the previous baseline. If only slow requests increased, inspect correlated event and timing evidence rather than relying on an average that hides the tail.",
        "Latency percentile · error rate · saturation · log correlation",
        [
          "Compare tail latency and correlate the timing with release events",
          "Rely only on arithmetic mean and ignore error rate",
          "Collect every user secret to make logs complete",
        ],
        "High-percentile measurements make slow requests visible even when most requests remain fast.",
      ],
      {
        prompt:
          "Which observation helps identify slow requests hidden by an unchanged mean?",
        source: "https://sre.google/sre-book/monitoring-distributed-systems/",
      },
    ),
  ],
  career: [
    lesson(
      [
        "career-resume",
        "Write a targeted résumé based on real work",
        "Resume development",
        "A clear résumé connects a role’s requirements to your actual skills and evidence. Use familiar headings, factual dates, and project statements that name the task and a verified outcome. Applicant tracking systems vary, so avoid claims about a universal scoring algorithm. A straightforward layout makes reading and extraction easier.",
        "If a role needs technical documentation, describe the training lab you reproduced and the verification notes you wrote. Replace an unsupported percentage with an observable fact, such as that a second group reproduced the lab from the guide.",
        "ATS · outcome · skill evidence · reproducibility",
        [
          "Describe a verified contribution in wording relevant to the role",
          "Claim an unearned certification as completed",
          "Invent a numerical improvement because it looks persuasive",
        ],
        "A verifiable contribution makes relevant skills credible without overstating what was done.",
      ],
      {
        prompt:
          "What belongs in a project statement when no numerical improvement was measured?",
      },
    ),
    lesson(
      [
        "career-questions",
        "Discuss an offer using comparable terms",
        "Professional development",
        "When discussing an offer, clarify the role, schedule, work arrangement, compensation components, and decision timeline. Compare amounts using the same currency and time period. Distinguish recurring pay from one-time bonuses and ask for written details before making a decision.",
        "Two offers use different formats: monthly base pay in one and an annual total including a variable bonus in the other. Ask what is guaranteed, calculate the base on a common time period, and then compare benefits and work arrangements separately.",
        "Base pay · variable compensation · work arrangement · written offer",
        [
          "Compare guaranteed pay on a common time basis and clarify variable terms",
          "Treat a variable bonus as guaranteed salary",
          "Compare only the largest printed number",
        ],
        "A common baseline avoids mixing compensation with different timing and certainty.",
      ],
      {
        prompt:
          "How should two offers with different compensation formats be compared?",
      },
    ),
  ],
};
