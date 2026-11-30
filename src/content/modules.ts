import { lesson, type Course } from "./catalog";

export const additionalCourses: Course[] = [
  {
    id: "computer",
    title: "Computer Fundamentals",
    short: "Computer Fundamentals",
    description:
      "Understand memory, storage, boot, and evidence-led hardware troubleshooting.",
    color: "blue",
    difficulty: "Foundation",
    prerequisite: "None. Start here if you are new to computer hardware.",
    source: "https://learn.microsoft.com/en-us/windows-hardware/drivers/",
    lessons: [
      lesson(
        [
          "memory-storage",
          "CPU, memory, and persistent storage",
          "Hardware",
          "The CPU executes instructions; its cache keeps frequently used data close. RAM holds active working data and is volatile. Storage retains files across shutdown. When available RAM is low, paging can move some memory contents to storage, increasing latency.",
          "A laptop with low free RAM and sustained paging slows down during a large browser workload. Compare committed memory and disk activity before deciding whether memory, storage, or a single application is the bottleneck.",
          "CPU cache · RAM · paging · SSD",
          [
            "Check committed memory and paging alongside disk activity",
            "Assume the CPU must be replaced",
            "Treat disk capacity as available RAM",
          ],
          "Correlating resource measures identifies the likely bottleneck without premature hardware replacement.",
        ],
        {
          prompt:
            "What evidence helps distinguish memory pressure from an unrelated busy disk?",
        },
      ),
      lesson(
        [
          "boot-chain",
          "Firmware, drivers, and the boot chain",
          "Operating systems",
          "Firmware initializes hardware and locates a boot target. A UEFI boot manager can load an operating-system bootloader from the EFI System Partition. The kernel then loads device drivers that translate operating-system requests into device-specific operations. Diagnose in boot order to narrow the failure layer.",
          "If firmware detects the SSD but reports no bootable entry, investigate boot order and the EFI boot entry before reinstalling a storage driver. Record recovery keys and preserve user data before modifying boot configuration.",
          "UEFI · EFI System Partition · bootloader · driver",
          [
            "Check firmware boot entries and boot order",
            "Remove logged-in user permissions",
            "Reset application preferences",
          ],
          "The failure happens before the OS kernel loads the driver or user profile.",
        ],
        {
          prompt:
            "Which component should be inspected when the firmware sees a drive but finds no boot option?",
        },
      ),
    ],
  },
  {
    id: "windows",
    title: "Windows Administration",
    short: "Windows",
    description:
      "Read system evidence and reason about Windows permissions and services.",
    color: "blue",
    difficulty: "Foundation",
    prerequisite: "Basic Windows desktop navigation.",
    source:
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands",
    lessons: [
      lesson(
        [
          "windows-evidence",
          "Services and event evidence",
          "Administration",
          "Task Manager shows active resource use, the Services console shows service state and startup settings, and Event Viewer groups records into logs. Correlate a failure with its source, time window, and event text. An event ID can have different meanings for different providers.",
          "For a print queue issue, inspect Print Spooler status, then check System events around the incident. Confirm the failure with a test print before changing startup settings. Reading some logs may require elevated access.",
          "Service state · event provider · event ID",
          [
            "Correlate timestamps, providers, and diagnostic text",
            "Use event IDs as global meanings across providers",
            "Restart every service before gathering evidence",
          ],
          "Provider and timestamp give an event context and reduce false associations.",
        ],
        {
          prompt: "How should you correlate a Windows event with an incident?",
          code: {
            language: "text",
            value:
              "Get-Service -Name Spooler\nGet-WinEvent -LogName System -MaxEvents 10",
          },
        },
      ),
      lesson(
        [
          "windows-permissions",
          "NTFS, SMB, and identity",
          "Access control",
          "An SMB share grant and an NTFS grant both apply to network file access. Calculate each layer from the user’s effective identity and group memberships. A local file operation uses NTFS without the share gate. Active Directory provides a directory and centrally managed identity, while Group Policy can apply configuration to targeted computers and users.",
          "If a user has NTFS Modify but only share Read, they can read through the share. Compare access over the network with an equivalent local test and use the approved group workflow for changes.",
          "NTFS · SMB · effective access · Group Policy",
          [
            "Read when connecting through the share",
            "Modify when connecting through the share",
            "Full Control because two grants are combined",
          ],
          "The share restricts network access to Read even though NTFS allows Modify.",
        ],
        {
          prompt:
            "What access does a user have through SMB when share permission is Read and NTFS permits Modify?",
        },
      ),
    ],
  },
  {
    id: "linux",
    title: "Linux Fundamentals",
    short: "Linux",
    description:
      "Work with permissions, process evidence, and Linux service logs.",
    color: "teal",
    difficulty: "Foundation",
    prerequisite: "Access to a Linux shell or training VM is helpful.",
    source: "https://www.gnu.org/software/coreutils/manual/coreutils.html",
    lessons: [
      lesson(
        [
          "linux-permissions",
          "Decode Linux permission bits",
          "Permissions",
          "Read, write, and execute are represented by 4, 2, and 1. Each octal digit combines bits for owner, group, or other. Directory execute grants traversal; directory read permits listing names, subject to the other access rules. Prefer changing the narrowest permission class needed.",
          "A report with mode 640 grants the owner read and write, the group read, and everyone else no access. The containing directory must also permit traversal for an authorized reader.",
          "Owner · group · mode · directory traversal",
          [
            "Owner read/write, group read, others none",
            "Owner read/write, group write, others read",
            "Everyone read and write",
          ],
          "6 equals 4 + 2, 4 is read, and 0 grants no bits.",
        ],
        {
          prompt: "What does mode 640 mean for a regular Linux file?",
          code: {
            language: "bash",
            value: 'ls -l report.txt\nstat -c "%a %U %G %n" report.txt',
          },
        },
      ),
      lesson(
        [
          "linux-processes",
          "Inspect processes and systemd services",
          "Operations",
          "Use ps for a process snapshot and top for changing resource use. systemctl status shows service state on systemd systems; journalctl can filter service logs. Sending TERM requests normal shutdown. Forced termination can interrupt writes and should be reserved for approved recovery where normal shutdown fails.",
          "A web service restarts repeatedly. Read the service journal and correlate the first error with the configuration change before restarting again. The unit name differs across distributions.",
          "PID · service unit · journal · TERM",
          [
            "Inspect service logs for the first failure in the restart loop",
            "Immediately force-kill every process",
            "Disable logs to reduce CPU use",
          ],
          "The first causal error often explains later repeated startup messages.",
        ],
        {
          prompt:
            "What evidence should you collect from a repeating systemd service failure?",
          code: {
            language: "bash",
            value:
              "systemctl status example.service\njournalctl -u example.service --since today",
          },
        },
      ),
    ],
  },
  {
    id: "security",
    title: "Cybersecurity Fundamentals",
    short: "Cybersecurity",
    description:
      "Apply least privilege, validate evidence, and practice defensive response.",
    color: "amber",
    difficulty: "Foundation",
    prerequisite: "Networking Fundamentals is recommended.",
    source: "https://csrc.nist.gov/pubs/sp/800/61/r3/final",
    lessons: [
      lesson(
        [
          "security-identity",
          "Authentication, authorization, and least privilege",
          "Identity",
          "Authentication establishes an identity, authorization grants a particular action, and accounting records events for audit. MFA uses factors from different categories, such as a secret and possession of a device. Least privilege limits the scope and duration of grants according to a documented need.",
          "A support user authenticates with MFA but cannot edit payroll files. The denied edit illustrates authorization doing its job. A temporary support task should have approval, an expiration, and auditable activity.",
          "Authentication · authorization · audit · MFA",
          ["Authorization", "Authentication", "Encryption"],
          "The identity is already verified. The policy decision concerns the requested write.",
        ],
        {
          prompt:
            "What determines whether an already verified user may modify a file?",
        },
      ),
      lesson(
        [
          "security-incident",
          "Triage a suspected phishing report",
          "Incident response",
          "Treat reports as observations and preserve evidence. Record the time, channel, sender information, and actions the user took. Follow the organization’s incident procedure for containment, recovery, and communications. Keep case records access-controlled and avoid copying sensitive content into unrelated systems.",
          "A user entered credentials after opening a suspicious message. Escalate immediately through the incident channel. The authorized response team can review sign-in evidence, revoke sessions, and guide credential recovery and user communication.",
          "Containment · evidence · recovery · session revocation",
          [
            "Use the approved incident channel and preserve relevant evidence",
            "Send the suspicious link to all coworkers to test",
            "Delete every event log immediately",
          ],
          "Approved escalation lets responders contain the incident and retain the evidence needed to evaluate scope.",
        ],
        {
          prompt:
            "What should a help desk technician do after a user reports entering credentials on a suspected phishing page?",
        },
      ),
    ],
  },
  {
    id: "programming",
    title: "Programming Fundamentals",
    short: "Programming",
    description:
      "Use functions, data structures, and tests to solve bounded problems.",
    color: "violet",
    difficulty: "Foundation",
    prerequisite:
      "None. Use the examples to practice reasoning before running code.",
    source:
      "https://www.typescriptlang.org/docs/handbook/2/everyday-types.html",
    lessons: [
      lesson(
        [
          "programming-functions",
          "Functions, arrays, and typed input",
          "Functions",
          "A function maps input to behavior and may return a value. A pure function depends only on its inputs and leaves external state alone. Arrays hold ordered items. A TypeScript annotation checks expected types during development; untrusted runtime data requires its own validation.",
          "Sum study minutes by reducing an array with initial value zero. An empty array should give zero, making it a useful boundary test. Add another test with several durations to catch an accumulator bug.",
          "Pure function · accumulator · annotation · runtime validation",
          ["0", "undefined", "NaN"],
          "A reduction with the supplied initial value returns that value for an empty array.",
        ],
        {
          prompt: "What does totalMinutes([]) return in the example?",
          code: {
            language: "typescript",
            value:
              "function totalMinutes(items: number[]): number {\n  return items.reduce((sum, minutes) => sum + minutes, 0);\n}",
          },
        },
      ),
      lesson(
        [
          "programming-testing",
          "Trace control flow and test boundaries",
          "Testing",
          "Conditions select paths, loops repeat steps, and classes bundle behavior with state when that model fits. Unit tests expose errors by checking independently meaningful inputs and expected outputs. Include invalid input, lower boundaries, and cases that exercise opposite branches.",
          "For a study goal of at least 30 minutes, 29 and 30 distinguish > from >=. An unrelated high value could pass both implementations. Validate negative values before applying the goal rule.",
          "Boundary test · condition · regression · validation",
          ["29 and 30 minutes", "60 and 120 minutes", "Only 0 minutes"],
          "These two cases straddle the exact condition and detect a wrong comparison operator.",
        ],
        {
          prompt:
            "Which pair best tests the threshold for a goal of at least 30 minutes?",
          code: {
            language: "python",
            value:
              "def reached_goal(minutes: int) -> bool:\n    return minutes >= 30\n\nassert not reached_goal(29)\nassert reached_goal(30)",
          },
        },
      ),
    ],
  },
  {
    id: "web",
    title: "Web Development",
    short: "Web Development",
    description:
      "Build accessible markup and handle a request through the browser.",
    color: "violet",
    difficulty: "Foundation",
    prerequisite: "Programming Fundamentals is recommended.",
    source: "https://developer.mozilla.org/en-US/docs/Web",
    lessons: [
      lesson(
        [
          "web-semantic",
          "Semantic HTML and keyboard behavior",
          "Accessibility",
          "Semantic elements expose purpose and native behavior to browsers. Use a button for an action and a link for navigation. Label form inputs with visible text and an associated label element. CSS grid and flex layout can reorder presentation, so keep DOM order meaningful for keyboard and screen-reader users.",
          "A submit action inside a form can use a native button. A plain div would require keyboard focus, semantics, and equivalent behavior. Keep the visible focus outline and ensure it is not clipped.",
          "Accessible name · keyboard focus · form label",
          [
            "A native button with a visible label",
            "An unlabelled div with a click handler",
            "A picture with an empty alt value",
          ],
          "A button provides focus, keyboard activation, and role semantics out of the box.",
        ],
        {
          prompt:
            "What is the appropriate element for an action that submits a form?",
        },
      ),
      lesson(
        [
          "web-fetch",
          "Fetch, HTTP status, and React state",
          "Browser APIs",
          "A request has a method, URL, headers, and optional body. Fetch rejects for some network errors, but resolves with a Response for HTTP statuses such as 404. Check response.ok before parsing success data. Reflect loading, success, empty, and error states through the UI.",
          "A dashboard loads a static JSON resource. If the request returns 404, render an error and offer retry. Keep the previous listing until new validated data is available when rapid refresh is expected.",
          "Response · status · loading state · JSON",
          [
            "Check response.ok before parsing success data",
            "Assume all non-2xx statuses reject the fetch promise",
            "Parse every response as a successful list",
          ],
          "An HTTP response can be received successfully at the transport level even though the request failed at the HTTP level.",
        ],
        {
          prompt: "How should a frontend detect an HTTP 404 returned by fetch?",
          code: {
            language: "javascript",
            value:
              'const response = await fetch("/courses.json");\nif (!response.ok) throw new Error(String(response.status));\nconst courses = await response.json();',
          },
        },
      ),
    ],
  },
  {
    id: "databases",
    title: "Database Management",
    short: "Databases",
    description:
      "Query related data and understand constraints and transactions.",
    color: "teal",
    difficulty: "Foundation",
    prerequisite: "Comfort reading tables and simple expressions.",
    source: "https://www.sqlite.org/lang.html",
    lessons: [
      lesson(
        [
          "sql-joins",
          "Keys, joins, and missing rows",
          "SQL",
          "A primary key identifies a row. A foreign key references a row in a related table and can enforce referential integrity. An INNER JOIN yields matching row pairs. A LEFT JOIN keeps unmatched rows on the left, representing missing right-hand values with NULL.",
          "List every department and its ticket count by left joining tickets and grouping by department ID and name. Count tickets.id so unmatched rows yield zero. COUNT(*) would count the retained department row.",
          "Primary key · foreign key · LEFT JOIN · NULL",
          ["COUNT(tickets.id)", "COUNT(*)", "SUM(departments.id)"],
          "COUNT(column) ignores NULL values, so unmatched department rows report zero tickets.",
        ],
        {
          prompt:
            "Which aggregate counts zero tickets for an empty department after a LEFT JOIN?",
          code: {
            language: "sql",
            value:
              "SELECT d.name, COUNT(t.id) AS ticket_count\nFROM departments d LEFT JOIN tickets t ON t.department_id = d.id\nGROUP BY d.id, d.name;",
          },
        },
      ),
      lesson(
        [
          "sql-transactions",
          "Transactions, indexes, and durable changes",
          "Data integrity",
          "A transaction groups changes so the result is committed atomically or rolled back. Consistency includes respecting stated constraints, isolation limits interaction between concurrent transactions, and durability preserves committed data through supported failures. Indexes can accelerate suitable lookups and incur write and storage cost.",
          "A transfer subtracts one balance and adds to another. If the second change fails due to a constraint, roll back the transaction to avoid leaving a partial transfer. Test both success and failure paths with a disposable database.",
          "ACID · transaction · rollback · index",
          [
            "Roll back both related changes on failure",
            "Commit the first update immediately",
            "Replace all constraints with indexes",
          ],
          "Atomicity prevents a partial logical change from becoming permanent.",
        ],
        {
          prompt:
            "What should happen when one of two logically inseparable updates fails?",
        },
      ),
    ],
  },
  {
    id: "cloud",
    title: "Cloud Computing and DevOps",
    short: "Cloud Computing",
    description:
      "Understand service boundaries, delivery pipelines, and operational signals.",
    color: "blue",
    difficulty: "Foundation",
    prerequisite: "Networking and browser fundamentals are useful.",
    source: "https://csrc.nist.gov/pubs/sp/800/145/final",
    lessons: [
      lesson(
        [
          "cloud-shared",
          "Service models and shared responsibility",
          "Cloud models",
          "IaaS exposes infrastructure such as virtual machines. PaaS supplies more managed runtime capabilities. SaaS delivers the application as a service. Responsibility varies by provider and service, so verify the documented boundary. Customer access permissions and data classification still require intentional choices.",
          "On a managed static site, the host handles the web-serving infrastructure. The project owner still decides which files are public and what Git branch triggers production. A public build must contain only intended public assets.",
          "IaaS · PaaS · SaaS · shared responsibility",
          [
            "The project owner controls what is published",
            "The CDN makes every published URL private",
            "A static host automatically encrypts files against site visitors",
          ],
          "Infrastructure management does not replace decisions about public data and content ownership.",
        ],
        {
          prompt:
            "Who must ensure a static build includes only intended public files?",
        },
      ),
      lesson(
        [
          "cloud-delivery",
          "CI/CD and atomic static releases",
          "Delivery",
          "Continuous integration checks proposed changes early. A deployment pipeline promotes a reviewed artifact to an environment. Hash-named assets allow long-lived caching, while HTML and service worker updates should be checked often so they can refer to current assets. Monitor error rate and latency after release.",
          "A feature branch runs unit and browser tests. The production branch builds hashed assets for Cloudflare Pages. Preview a direct SPA route and check the service worker before announcing release.",
          "Artifact · CI · cache busting · preview deployment",
          [
            "Cache hash-named assets aggressively and revalidate HTML",
            "Cache all HTML permanently",
            "Store credentials inside frontend environment variables",
          ],
          "Revalidated HTML can point to new immutable asset filenames after each release.",
        ],
        {
          prompt:
            "Which caching policy supports quick updates without sacrificing asset caching?",
          source:
            "https://developers.cloudflare.com/pages/framework-guides/deploy-a-react-site/",
        },
      ),
    ],
  },
  {
    id: "career",
    title: "Career and Interview Preparation",
    short: "Career Preparation",
    description:
      "Turn technical coursework and labs into evidence for entry-level roles.",
    color: "amber",
    difficulty: "Foundation",
    prerequisite: "An example from a class, lab, or personal project helps.",
    source:
      "https://www.careeronestop.org/JobSearch/Interview/interview-tips.aspx",
    lessons: [
      lesson(
        [
          "career-star",
          "Use STAR to explain your contribution",
          "Interviews",
          "STAR organizes an answer into Situation, Task, Action, and Result. Give enough context to establish stakes, describe what you personally did, and name an observed result or learning. Class projects and volunteer work can establish evidence when you have no formal IT experience.",
          "A lab team lost connectivity after moving a test client. Explain your assigned task, the evidence you collected, and how your team confirmed the port settings restored access. Acknowledge the collaborators and simulator limits.",
          "Situation · task · action · result",
          [
            "Describe a specific action and how you verified the result",
            "Invent production ownership",
            "List tools without explaining decisions",
          ],
          "A concrete action and verified result show practical judgment and credibility.",
        ],
        {
          prompt:
            "Which detail makes an entry-level interview example easier to assess?",
        },
      ),
      lesson(
        [
          "career-portfolio",
          "Write a verifiable project entry",
          "Portfolio",
          "A project entry should name the problem, your scope, the approach, and observable evidence. A README should help a reviewer reproduce the work or understand its constraints. Include screenshots or a demo only when they use approved data. Use widely understood terms from the role where they reflect your actual practice.",
          "For a network lab, document the drawing, address plan, permitted test cases, and a short troubleshooting record. List a measurable outcome only if recorded. Hide identifiers and credentials in any screenshot.",
          "Reproducibility · evidence · scope · ATS",
          [
            "Use a documented lab with specific verification and scope",
            "Claim a certification you are studying for",
            "Link a screenshot containing real credentials",
          ],
          "Evidence and accurate scope make the experience credible and safe to share.",
        ],
        {
          prompt:
            "Which portfolio entry best supports a fresh graduate’s networking skills?",
        },
      ),
    ],
  },
];
