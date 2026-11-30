export type Difficulty = "Foundation" | "Intermediate" | "Advanced";
export interface Lesson {
  id: string;
  title: string;
  topic: string;
  minutes: number;
  explanation: string;
  example: string;
  terminology: string;
  prompt: string;
  choices: [string, string, string];
  why: string;
  source?: string;
  code?: { language: string; value: string };
  diagram?: { alt: string; value: string };
}
export interface Course {
  id: string;
  title: string;
  short: string;
  description: string;
  color: string;
  difficulty: Difficulty;
  prerequisite: string;
  source: string;
  lessons: Lesson[];
}
export const editionDate = "2026-11-30";

export const cisco = "https://learningnetwork.cisco.com/s/ccna-exam-topics";
export const blueprint = {
  version: "200-301 v1.1",
  reviewed: "2026-11-30",
  end: "2027-02-02",
  next: "2027-02-03",
  source: cisco,
};

type LessonSeed = [
  string,
  string,
  string,
  string,
  string,
  string,
  [string, string, string],
  string,
];
const lesson = (seed: LessonSeed, extra: Partial<Lesson> = {}): Lesson => {
  const [id, title, topic, explanation, example, terminology, choices, why] =
    seed;
  return {
    id,
    title,
    topic,
    minutes: 8,
    explanation,
    example,
    terminology,
    prompt: "",
    choices,
    why,
    ...extra,
  };
};
const networking: Lesson[] = [
  lesson(
    [
      "network-models",
      "Follow a packet through the layers",
      "Network models",
      "Layering gives each protocol a different job. Ethernet transfers a frame across a local link. IP carries a packet toward an address across networks. TCP or UDP identifies application endpoints by port. The application defines the message itself. Routers replace link-layer framing when forwarding between Ethernet segments, while the IP destination generally stays stable.",
      "When a browser opens a page, the local Ethernet frame may address the gateway MAC, the IP packet addresses the web server, and the TCP segment addresses port 443. At the next hop the frame changes again. The web server may be many networks away.",
      "Encapsulation · frame · packet · transport port",
      [
        "A frame is forwarded on the local link",
        "IP addressing belongs to the Ethernet frame header",
        "Every router replaces the destination TCP port",
      ],
      "Ethernet delivers a frame over one link. IP routing and transport ports have separate scopes.",
    ],
    {
      prompt:
        "Which statement correctly describes Ethernet when the destination server is across several routers?",
      diagram: {
        alt: "Application data is carried in a TCP segment, then an IP packet, then an Ethernet frame.",
        value:
          "flowchart LR\nA[Application data] --> B[TCP segment] --> C[IP packet] --> D[Ethernet frame]",
      },
    },
  ),
  lesson(
    [
      "ipv4-subnetting",
      "IPv4 addressing and subnetting",
      "Addressing",
      "A CIDR prefix counts network bits from the left. Remaining bits identify addresses inside the block. A /26 has six host bits and 64 total addresses. In a conventional subnet the all-zero and all-one host values are reserved. RFC 3021 allows both values on /31 point-to-point links, while /32 identifies a single address.",
      "For 192.0.2.77/26, the fourth-octet blocks begin at 0, 64, 128, and 192. The relevant block begins at 64 and ends at 127. Hosts use 65–126. The mask is 255.255.255.192 and its wildcard inverse is 0.0.0.63.",
      "CIDR · prefix · subnet mask · wildcard mask · broadcast",
      ["192.0.2.64", "192.0.2.77", "192.0.2.128"],
      "The block size is 64. Address 77 is in the interval 64–127.",
    ],
    {
      prompt: "What is the network address for 192.0.2.77/26?",
      source: "https://www.rfc-editor.org/rfc/rfc4632",
    },
  ),
  lesson(
    [
      "network-services",
      "DHCP, DNS, and the default gateway",
      "IP services",
      "DHCP can provide a leased address, subnet mask, gateway, and resolver. DNS translates names into records, including A and AAAA addresses. A default gateway forwards packets whose destinations are outside the connected subnet when no more specific route matches. These functions may run on different devices.",
      "A client can reach its gateway and a known external IP, but DNS lookups time out. Inspect the configured resolver and try a direct lookup against an approved resolver. Replacing the Ethernet cable or renewing DHCP may be unrelated to the fault.",
      "Lease · recursive resolver · default route · A and AAAA",
      [
        "Test the configured DNS resolver",
        "Replace the default gateway immediately",
        "Increase the Ethernet speed",
      ],
      "Successful reachability by IP narrows the issue toward name resolution. A resolver query tests that layer.",
    ],
    {
      prompt:
        "What is the next targeted test when IP reachability works but names fail?",
      code: { language: "text", value: "nslookup example.com\nipconfig /all" },
    },
  ),
  lesson(
    [
      "ethernet-arp",
      "Ethernet switching and ARP",
      "Network access",
      "A switch learns source MAC addresses on ingress, within each VLAN. A known unicast destination goes to its learned port, while an unknown unicast floods eligible ports in that VLAN. ARP resolves a local IPv4 next-hop address to a link-layer address. IPv6 uses Neighbor Discovery instead.",
      "When a host sends to a remote subnet, it resolves the gateway IP, then sends the frame to the gateway MAC. The IP packet still addresses the remote host. If the remote address is on-link, ARP instead resolves that destination.",
      "MAC table · unknown unicast · ARP cache · next hop",
      [
        "The default gateway IP",
        "The remote host IP",
        "The DNS resolver’s hostname",
      ],
      "ARP is scoped to the local link. The gateway is the Ethernet next hop for this remote destination.",
    ],
    {
      prompt:
        "Which IPv4 address does the sender resolve with ARP for a remote destination?",
    },
  ),
  lesson(
    [
      "ipv6",
      "Read and plan IPv6 addresses",
      "Addressing",
      "IPv6 addresses are 128 bits written as eight hexadecimal fields. Leading zeros can be dropped and one consecutive zero run can be written as ::. The canonical form compresses the longest run of at least two fields, choosing the first run on a tie. Link-local addresses begin in fe80::/10; they are used on a single link.",
      "2001:0db8:0000:0000:0000:0000:0000:0042 becomes 2001:db8::42. With /64, the network prefix is 2001:db8::/64. This prefix is reserved for documentation, so it is suitable for examples.",
      "Hextet · link-local · multicast · prefix length",
      ["2001:db8::42", "2001::db8::42", "2001:db8:42"],
      "A single :: replaces the contiguous zero fields without making position ambiguous.",
    ],
    {
      prompt:
        "Which form correctly compresses 2001:0db8:0000:0000:0000:0000:0000:0042?",
      source: "https://www.rfc-editor.org/rfc/rfc5952",
    },
  ),
  lesson(
    [
      "transport",
      "TCP, UDP, and testing connectivity",
      "Network models",
      "TCP provides an ordered byte stream with acknowledgments and retransmissions. UDP sends discrete datagrams without built-in delivery guarantees or ordering. Applications can build reliability on UDP. ICMP carries network-layer control messages, including echo requests and path-related errors.",
      "A server may ignore ICMP echo while accepting HTTPS. Test the relevant transport endpoint and application response before escalating a ping failure. On Windows, Test-NetConnection can distinguish a successful TCP connection from ICMP response.",
      "TCP handshake · UDP datagram · ICMP echo · socket",
      [
        "Test the actual TCP port and service",
        "Assume the server is offline",
        "Change the host subnet mask",
      ],
      "ICMP can be filtered separately. A transport or application check supplies more relevant evidence.",
    ],
    {
      prompt:
        "A ping fails but a web service is suspected to be reachable. What is the best next step?",
    },
  ),
];
const ccna: Lesson[] = [
  lesson(
    [
      "ccna-fundamentals",
      "Network fundamentals and addressing",
      "Network fundamentals",
      "Cisco’s first domain distinguishes forwarding devices from services and endpoint roles. Check physical state first, then data-link counters, then IP parameters. A port that is up can still lose traffic when duplex, speed, or media settings are incompatible. Use historical counters or rates rather than interpreting a cumulative number in isolation.",
      "Two ports show up/up but one side reports increasing late collisions. Compare negotiated speed and duplex on both endpoints and inspect the cabling. After correcting the mismatch, compare the rate of new errors.",
      "Duplex · PoE · CRC · spine–leaf",
      [
        "Compare both endpoints and whether errors are increasing",
        "Reset every switch port",
        "Change the DNS suffix",
      ],
      "Interface counters point to a link issue. Comparing both ends and trending errors tests the suspected cause.",
    ],
    {
      prompt:
        "What should you do first when late collisions are increasing on a connected switch port?",
      code: {
        language: "text",
        value: "show interfaces\nshow interfaces status",
      },
    },
  ),
  lesson(
    [
      "ccna-vlans",
      "VLANs, trunks, and spanning tree",
      "Network access",
      "An access port places untagged host traffic in one VLAN. An IEEE 802.1Q trunk transports multiple VLANs over one link. Both ends must agree on allowed VLANs and native VLAN behavior. STP elects a root bridge and blocks redundant paths as needed to avoid loops. EtherChannel makes compatible physical links behave as one logical link.",
      "A workstation in VLAN 20 reaches another host on its switch but fails to reach a peer across a trunk. Compare trunk state, allowed VLANs, VLAN existence, and the spanning-tree state for VLAN 20 before changing the port.",
      "Access port · native VLAN · STP root · LACP",
      [
        "VLAN 20 is absent from the trunk allowed list",
        "DNS uses a short TTL",
        "The host has a browser cache",
      ],
      "Local forwarding can continue while a trunk filters this VLAN between switches.",
    ],
    {
      prompt:
        "What explains same-VLAN local connectivity but failure across a working trunk?",
      code: {
        language: "text",
        value:
          "show vlan brief\nshow interfaces trunk\nshow spanning-tree vlan 20\nshow etherchannel summary",
      },
    },
  ),
  lesson(
    [
      "ccna-routing",
      "Routing tables, static routes, and OSPF",
      "IP connectivity",
      "Routers prefer the longest matching prefix when forwarding. Administrative distance helps choose among sources for the same prefix, and the routing protocol uses its own metric within that protocol. OSPF is a link-state protocol. Routers in an area exchange link-state information and independently compute best paths.",
      "If 0.0.0.0/0, 198.51.100.0/24 and 198.51.100.64/26 are installed, traffic for 198.51.100.70 uses /26. For an OSPF adjacency that will not form, compare area, timers, network type, and authentication before changing configuration.",
      "Longest prefix · administrative distance · OSPF · default route",
      ["198.51.100.64/26", "198.51.100.0/24", "0.0.0.0/0"],
      "The /26 is the most specific matching route for .70.",
    ],
    {
      prompt:
        "Which route forwards traffic to 198.51.100.70 in the worked example?",
      code: {
        language: "text",
        value: "show ip route\nshow ip ospf neighbor\nshow ip ospf interface",
      },
    },
  ),
  lesson(
    [
      "ccna-services",
      "IP services and operational visibility",
      "IP services",
      "DHCP relay forwards client requests to a DHCP server across a routed boundary. Source NAT rewrites addresses, and PAT can distinguish flows by transport ports. NTP synchronizes clocks, syslog carries events, and SNMP can report device counters. QoS classifies and treats traffic differently under contention without creating bandwidth.",
      "A DHCP server is in a central services VLAN. A client broadcasts on an access VLAN. A relay configured on the client VLAN gateway forwards the request to the server and provides data that allows it to choose the correct scope.",
      "Relay · PAT · NTP · syslog · QoS",
      [
        "DHCP relay on the client-facing routed interface",
        "A second DNS record",
        "A clock offset on the switch",
      ],
      "The relay moves DHCP messages across the boundary without routing the original Ethernet broadcast.",
    ],
    {
      prompt:
        "Which feature helps clients reach a DHCP server on a different subnet?",
    },
  ),
  lesson(
    [
      "ccna-controls",
      "Access policy and Layer 2 safeguards",
      "Security fundamentals",
      "ACLs evaluate rules in order and use the first match. A standard IPv4 ACL matches source addresses, whereas extended ACLs can match destination and protocol fields. DHCP snooping builds a binding table from legitimate exchanges and distinguishes trusted from untrusted ports. Dynamic ARP inspection can verify ARP messages against bindings, with documented exceptions for static hosts.",
      "Before applying a policy, write expected permit and deny cases, identify its interface and direction, and maintain approved management access. Verify counters and test each expected case. A rule below a matching broader rule will never get a chance to match.",
      "First match · implicit deny · DHCP snooping · ARP inspection",
      [
        "Move the exception ahead of the broader deny",
        "Place the exception after the broader deny",
        "Change the interface description",
      ],
      "The broader deny would match first, preventing any later exception from being evaluated.",
    ],
    {
      prompt:
        "Where should an allowed exception go relative to a broad deny rule?",
      code: {
        language: "text",
        value:
          "show access-lists\nshow ip dhcp snooping binding\nshow ip arp inspection",
      },
    },
  ),
  lesson(
    [
      "ccna-automation",
      "Controllers, APIs, and network automation",
      "Automation and programmability",
      "A controller can maintain a network-wide view and expose APIs to applications. A REST-style interface commonly represents resources using URLs and HTTP methods, with JSON for structured data. Configuration-as-code records intended state for review. Predictive models may flag unusual counters, while generative models can draft suggestions that need operator validation.",
      "An inventory endpoint returns a JSON array of interfaces. A read-only script can compare administrative settings with an approved baseline. Before applying changes, validate the diff, run a staged rollout, and keep a recovery path.",
      "Control plane · JSON · desired state · drift · model validation",
      [
        "Compare the returned state with a reviewed baseline",
        "Treat AI-generated commands as preapproved changes",
        "Store management credentials in the source file",
      ],
      "Read-only comparison detects drift with minimal risk and produces evidence for a human review.",
    ],
    {
      prompt:
        "What is an appropriate first automation for verifying network state?",
      code: {
        language: "json",
        value: '{"interfaces":[{"name":"GigabitEthernet1","enabled":true}]}',
      },
    },
  ),
];
const support: Lesson[] = [
  lesson(
    [
      "support-tickets",
      "Triage tickets by impact and urgency",
      "Service desk",
      "An incident is an interruption or degradation. A service request asks for a standard action, such as installing approved software. Prioritization combines how widely a fault affects the organization with how soon a business need is blocked. Escalate when the issue exceeds your access, responsibility, or time budget.",
      "A payroll outage affecting an entire team before a cutoff usually ranks ahead of a single user’s low-impact display issue. Record who is affected, the deadline, reproducible steps, actions tried, and the next update time.",
      "Incident · service request · impact · urgency · SLA",
      [
        "Assess affected scope and time sensitivity",
        "Sort exclusively by ticket age",
        "Escalate all incidents without collecting context",
      ],
      "Impact and urgency make the business consequences explicit. Age alone can hide a new critical outage.",
    ],
    { prompt: "What evidence should drive priority for an unfamiliar ticket?" },
  ),
  lesson(
    [
      "support-network",
      "Diagnose a connection with no internet",
      "Troubleshooting",
      "Start by asking what changed and whether the failure affects one app, one device, or multiple users. Check link and Wi‑Fi association, inspect the address and gateway, and test a known approved endpoint. Compare IP reachability with name resolution. Record each observation before changing the next variable.",
      "A single Windows client has 169.254.27.8/16 and no default gateway while the neighboring workstation is healthy. The self-assigned IPv4 link-local address suggests the client did not obtain a DHCP lease. Check client link, VLAN assignment, and DHCP reachability.",
      "APIPA · lease · scope · default gateway",
      [
        "Investigate why the client did not receive a DHCP lease",
        "Replace the organization’s public DNS zone",
        "Clear cookies and close the browser",
      ],
      "A link-local address and absent gateway explain the missing off-link access and point toward DHCP or its path.",
    ],
    {
      prompt:
        "What should you investigate first when a client self-assigns 169.254.27.8 and lacks a gateway?",
      code: {
        language: "text",
        value: "ipconfig /all\nGet-NetAdapter\nResolve-DnsName example.com",
      },
    },
  ),
  lesson(
    [
      "support-identity",
      "Resolve access and account issues",
      "Identity support",
      "Verify identity through the approved support procedure before changing access or resetting a password. Distinguish a locked account, expired credentials, wrong group membership, and an unavailable identity provider. Use minimum necessary permissions and record the actions without storing the secret.",
      "A user can sign in but cannot read a departmental share. Check whether the user belongs to the approved group, whether access is expected, and whether share and filesystem permissions both allow read.",
      "Group membership · least privilege · identity verification",
      [
        "Check the approved access group and effective share permissions",
        "Ask for the user’s password",
        "Grant universal write access",
      ],
      "The user already authenticated. The remaining question is whether the resource authorizes that identity.",
    ],
    {
      prompt:
        "What should you check when a signed-in user cannot access a departmental share?",
    },
  ),
  lesson(
    [
      "support-communication",
      "Communicate, escalate, and close a ticket",
      "Service desk",
      "A useful ticket separates user reports from verified evidence. Describe symptoms, timestamps, business impact, scope, and tests. Give a time for the next update. Escalate with specific ownership and a concise rationale. At closure, verify that the user can perform the original task.",
      "Instead of recording “fixed printer,” write “the client queue was paused; resumed the queue at 10:25 and printed a test page; the user confirmed their document printed.” Capture the known cause only when the evidence supports it.",
      "Reproduction steps · escalation · verification · root cause",
      [
        "Verify the original task with the user and document the result",
        "Close as soon as one test command succeeds",
        "Record a guessed cause as confirmed",
      ],
      "Closure needs evidence that the original service is restored. An unrelated successful command may miss the problem.",
    ],
    {
      prompt:
        "What constitutes useful verification before closing a support ticket?",
    },
  ),
];
const modules: [Omit<Course, "lessons">, Lesson[]][] = [
  [
    {
      id: "networking",
      title: "Networking Fundamentals",
      short: "Networking",
      description:
        "Build a packet-level mental model, then troubleshoot by layer.",
      color: "blue",
      difficulty: "Foundation",
      prerequisite: "Comfort using a computer and reading addresses.",
      source: "https://www.rfc-editor.org/rfc/rfc1122",
    },
    networking,
  ],
  [
    {
      id: "ccna",
      title: "CCNA Reviewer",
      short: "CCNA Reviewer",
      description:
        "Study the six Cisco 200-301 v1.1 domains with original worked examples.",
      color: "violet",
      difficulty: "Intermediate",
      prerequisite: "Networking Fundamentals and basic CIDR calculations.",
      source: cisco,
    },
    ccna,
  ],
  [
    {
      id: "it-support",
      title: "IT Support and Help Desk",
      short: "IT Support",
      description: "Triage requests, isolate faults, and document resolutions.",
      color: "teal",
      difficulty: "Foundation",
      prerequisite: "Basic desktop operating system familiarity.",
      source: "https://learn.microsoft.com/en-us/troubleshoot/windows-client/",
    },
    support,
  ],
];
export { lesson };
export const coreCourses: Course[] = modules.map(([course, lessons]) => ({
  ...course,
  lessons,
}));
