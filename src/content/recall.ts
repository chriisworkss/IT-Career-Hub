import type { Answer, QuestionKind } from "../algorithms/exams";

interface Exercise {
  id: string;
  lesson: string;
  kind: QuestionKind;
  prompt: string;
  answer: Answer;
  explanation: string;
  choices?: string[];
  pairs?: string[];
}
export const exercises: Exercise[] = [
  {
    id: "prefix-hostbits",
    lesson: "ipv4-subnetting",
    kind: "numeric",
    prompt: "How many host bits remain in an IPv4 /19 prefix?",
    answer: "13",
    explanation:
      "IPv4 has 32 bits. Subtracting 19 network bits leaves 13 host bits.",
  },
  {
    id: "p2p-addresses",
    lesson: "ipv4-subnetting",
    kind: "numeric",
    prompt:
      "How many usable addresses does RFC 3021 allow on one /31 point-to-point link?",
    answer: "2",
    explanation:
      "Both addresses of the two-address block are usable as endpoints on a point-to-point link.",
  },
  {
    id: "noncontiguous-mask",
    lesson: "binary-model",
    kind: "boolean",
    prompt:
      "The dotted mask 255.255.64.0 corresponds to a valid contiguous CIDR prefix.",
    answer: "False",
    choices: ["True", "False"],
    explanation:
      "64 is 01000000 in binary. A one after a zero appears in the prefix, so the mask is not contiguous.",
  },
  {
    id: "usable-upper",
    lesson: "vlsm-plan",
    kind: "fill",
    prompt:
      "What is the last usable IPv4 address in the conventional subnet 198.51.100.64/27?",
    answer: "198.51.100.94",
    explanation:
      "The /27 has 32 addresses ending at .95. The last ordinary host address is one below that broadcast address.",
  },
  {
    id: "next-hop-header",
    lesson: "ethernet-arp",
    kind: "single",
    prompt:
      "A frame is forwarded by a router to another Ethernet segment. Which destination field is selected again for the next link?",
    answer: "Destination MAC address",
    choices: [
      "Destination MAC address",
      "Destination transport port",
      "Destination DNS name",
    ],
    explanation:
      "The router builds a new Ethernet frame for the next link and resolves its next-hop MAC if needed.",
  },
  {
    id: "ipv6-link-match",
    lesson: "ipv6",
    kind: "matching",
    prompt: "Match each IPv6 value to its usual designation.",
    pairs: ["::1", "fe80::42", "2001:db8::10"],
    choices: ["Loopback", "Link-local", "Documentation address"],
    answer: {
      "::1": "Loopback",
      "fe80::42": "Link-local",
      "2001:db8::10": "Documentation address",
    },
    explanation:
      "The loopback value is ::1, fe80::/10 is link-local space, and 2001:db8::/32 is reserved for documentation.",
  },
  {
    id: "tcp-records",
    lesson: "transport",
    kind: "boolean",
    prompt:
      "Two calls to send over TCP necessarily appear as two separate messages to the receiver.",
    answer: "False",
    choices: ["True", "False"],
    explanation:
      "TCP transports a byte stream and does not preserve application send boundaries. The application defines any message framing.",
  },
  {
    id: "dhcp-scope",
    lesson: "network-services",
    kind: "multiple",
    prompt:
      "Which three fields are typical DHCPv4 configuration options in addition to an assigned address?",
    choices: [
      "Subnet mask",
      "Default router",
      "DNS resolver",
      "Ethernet cable category",
      "Browser homepage",
    ],
    answer: ["Subnet mask", "Default router", "DNS resolver"],
    explanation:
      "A host needs a mask, a route to off-link networks, and often resolver addresses. Physical media and browser preferences are separate.",
  },
  {
    id: "trunk-stp",
    lesson: "ccna-vlans",
    kind: "configuration",
    prompt:
      "A switch sees a redundant path for VLAN 20 and puts a port into a spanning-tree discarding role. What is the protocol protecting against?",
    choices: [
      "A Layer 2 forwarding loop",
      "An expired browser certificate",
      "An IPv6 notation error",
    ],
    answer: "A Layer 2 forwarding loop",
    explanation:
      "Spanning tree keeps a loop-free active topology by withholding forwarding on redundant paths where needed.",
  },
  {
    id: "svi-down-link",
    lesson: "ccna-inter-vlan",
    kind: "troubleshooting",
    prompt:
      "An SVI for VLAN 20 is down after its last active access port is disconnected. What should you verify first?",
    choices: [
      "Whether the VLAN has an operational forwarding member",
      "Whether a user’s password expired",
      "Whether an unrelated route has a smaller metric",
    ],
    answer: "Whether the VLAN has an operational forwarding member",
    explanation:
      "On many Cisco devices, an SVI depends on the associated VLAN and an eligible operational port.",
  },
  {
    id: "sla-escalation",
    lesson: "support-communication",
    kind: "single",
    prompt:
      "Which ticket detail makes an escalation ready for the next technician to act on?",
    choices: [
      "A reproducible symptom, relevant evidence, and a specific request for the next owner",
      "Only the reporter’s department",
      "Only the time the ticket was created",
    ],
    answer:
      "A reproducible symptom, relevant evidence, and a specific request for the next owner",
    explanation:
      "The next owner needs the problem, the evidence already established, and an actionable request.",
  },
  {
    id: "recovery-objectives",
    lesson: "support-backup",
    kind: "matching",
    prompt: "Match each recovery concept to its question.",
    pairs: ["RPO", "RTO", "Restore test"],
    choices: [
      "How much recent data loss is acceptable?",
      "How long can recovery take?",
      "Can the expected content actually be recovered?",
    ],
    answer: {
      RPO: "How much recent data loss is acceptable?",
      RTO: "How long can recovery take?",
      "Restore test": "Can the expected content actually be recovered?",
    },
    explanation:
      "RPO measures tolerated data loss in time, RTO measures acceptable restoration time, and a restore exercise checks actual recoverability.",
  },
  {
    id: "linux-traverse",
    lesson: "linux-permissions",
    kind: "fill",
    prompt:
      "Name the permission bit that lets a Linux user traverse a directory.",
    answer: "execute",
    explanation:
      "Directory execute permission allows traversal. Reading directory entries and writing directory contents are separate operations.",
  },
  {
    id: "all-tickets-threshold",
    lesson: "sql-grouping",
    kind: "single",
    prompt:
      "You need to ignore low-priority tickets before count aggregation. Which stage first applies that row-level predicate?",
    choices: ["WHERE", "HAVING", "ORDER BY"],
    answer: "WHERE",
    explanation:
      "WHERE filters individual rows before GROUP BY. HAVING would filter the completed groups after aggregation.",
  },
  {
    id: "white-space-command",
    lesson: "linux-paths",
    kind: "single",
    prompt:
      "Why are quotes needed around a Bash path such as sample logs/report.txt?",
    choices: [
      "To pass a single argument containing a space",
      "To add directory traversal privileges",
      "To convert a relative path to an absolute path",
    ],
    answer: "To pass a single argument containing a space",
    explanation:
      "Shell quoting protects whitespace from splitting into two words. It does not change the contents or permissions of the path.",
  },
  {
    id: "md-private",
    lesson: "web-trust-boundaries",
    kind: "multiple",
    prompt:
      "Which two options protect the privacy of notes rendered from user Markdown?",
    choices: [
      "Disable raw HTML processing",
      "Prevent embedded images from loading external URLs",
      "Embed every note in the document title",
      "Upload all Markdown to a sanitization service",
    ],
    answer: [
      "Disable raw HTML processing",
      "Prevent embedded images from loading external URLs",
    ],
    explanation:
      "Raw HTML can introduce active elements, and external image loading can reveal the user’s reading activity.",
  },
  {
    id: "cloud-readiness",
    lesson: "cloud-containers",
    kind: "single",
    prompt:
      "A container is started but still loading required application data. What should a readiness check report during that time?",
    choices: [
      "Unready until it can handle intended requests",
      "Ready merely because the process has started",
      "Ready if the image was built successfully",
    ],
    answer: "Unready until it can handle intended requests",
    explanation:
      "Readiness should reflect whether traffic can be served, which can differ from whether the process exists.",
  },
  {
    id: "repo-cache",
    lesson: "cloud-delivery",
    kind: "single",
    prompt:
      "Why should a release avoid changing the contents behind an already cached hash-named asset URL?",
    choices: [
      "The same hash-based URL represents the same content to clients",
      "Browsers interpret hashes as live source code",
      "HTML cannot reference new asset URLs",
    ],
    answer: "The same hash-based URL represents the same content to clients",
    explanation:
      "Changing bytes behind an immutable URL causes different users to receive different versions. New bytes should receive a new asset URL.",
  },
  {
    id: "star-result",
    lesson: "career-star",
    kind: "single",
    prompt:
      "In the Result part of STAR, what evidence fits a team assignment where no timing metrics were collected?",
    choices: [
      "The team reproduced the task from the verification steps",
      "A fabricated percentage reduction",
      "A list of unrelated certifications",
    ],
    answer: "The team reproduced the task from the verification steps",
    explanation:
      "An observed and relevant outcome is useful evidence even when no quantitative metric exists.",
  },
  {
    id: "crypto-confidentiality",
    lesson: "security-integrity",
    kind: "single",
    prompt:
      "Which cryptographic property does encryption primarily provide when the algorithm and keys are managed correctly?",
    choices: [
      "Confidentiality",
      "File compression",
      "Guaranteed authorship without identity checks",
    ],
    answer: "Confidentiality",
    explanation:
      "Encryption protects secrecy. Authenticity and integrity require appropriate complementary mechanisms, depending on the construction.",
  },
];

export const recallPrompts: [string, string, string, string][] = [
  [
    "cidr-mask-weight",
    "networking",
    "How can you find the block increment from the last partial octet of an IPv4 mask?",
    "Subtract the mask octet from 256. For 255.255.255.224 the increment is 32, so fourth-octet starts are 0, 32, 64, and so on.",
  ],
  [
    "routing-ad",
    "ccna",
    "When does administrative distance matter in route selection?",
    "It helps choose between sources offering the same prefix. Forwarding still uses longest prefix among routes installed in the routing table.",
  ],
  [
    "allowed-native",
    "ccna",
    "How do a trunk allowed list and a native VLAN differ?",
    "The allowed list filters which VLAN IDs can cross. The native VLAN defines how untagged traffic is handled on an 802.1Q trunk by default.",
  ],
  [
    "support-close",
    "it-support",
    "What is the difference between closing a ticket and running one successful command?",
    "A closure verifies the user can perform the original task, documents what changed, and records any limitations or follow-up.",
  ],
  [
    "local-file-mode",
    "linux",
    "What does the x bit mean on a regular file versus a directory?",
    "On a regular file it permits execution subject to other rules. On a directory it permits traversing the path or looking up an entry by name.",
  ],
  [
    "windows-event-provider",
    "windows",
    "Why capture the Windows event provider along with the event ID?",
    "Event IDs are defined by the provider. The same number can refer to different events when it comes from another provider.",
  ],
  [
    "tls-name",
    "security",
    "Which identity detail does a client verify when connecting to a TLS server?",
    "The expected host identity must be covered by the certificate and the validation chain must be trusted, in addition to other certificate validity checks.",
  ],
  [
    "array-map-order",
    "programming",
    "Why keep an ordered list of exercise IDs separate from answers keyed by ID?",
    "The list defines navigation order. The keyed answers represent current answers independently of any shuffle or display position.",
  ],
  [
    "web-response-errors",
    "web",
    "How do Fetch failures differ from non-success HTTP responses?",
    "A network failure can reject the promise. A received 404 or 500 generally resolves to a Response with ok false.",
  ],
  [
    "sql-null-count",
    "databases",
    "After a left join, which count includes an unmatched left row?",
    "COUNT(*) counts the retained row. COUNT(right_table.id) ignores that row’s NULL right-side ID.",
  ],
  [
    "cloud-saturation",
    "cloud",
    "What does saturation tell you about a service?",
    "It indicates how close a constrained resource is to capacity. It is most useful alongside latency, traffic, and errors.",
  ],
  [
    "career-scope",
    "career",
    "What can replace a fabricated performance metric in a project description?",
    "Describe a real result or verification, such as a reproduced deployment, a demonstrated query result, or tests that cover a boundary.",
  ],
];
