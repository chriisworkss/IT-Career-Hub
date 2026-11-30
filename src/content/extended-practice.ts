import { lesson, type Lesson } from "./catalog";

export const practiceExtensions: Record<string, Lesson[]> = {
  computer: [
    lesson(
      [
        "hardware-io",
        "Trace a device through hardware and drivers",
        "Hardware",
        "Input and output devices exchange signals through hardware interfaces. A USB device first needs power and data connectivity, then enumeration, a driver, and application access. A charging indicator shows power is available but does not prove the port or cable carries usable data.",
        "A phone charges on a training computer but does not appear as a data device. Compare with a known data-capable cable and approved device mode before reinstalling drivers. Use system device information to verify whether the phone enumerates.",
        "USB enumeration · driver · data cable · application access",
        [
          "Try a known data-capable cable and inspect device enumeration",
          "Treat charging as proof that the data connection works",
          "Replace the computer motherboard immediately",
        ],
        "Charge delivery and digital enumeration are different. A known-good cable isolates the data path.",
      ],
      {
        prompt:
          "Which test distinguishes working USB power from a usable data path?",
      },
    ),
    lesson(
      [
        "hardware-maintenance",
        "Plan a safe computer maintenance window",
        "Maintenance",
        "Maintenance can improve reliability but also introduces a change that needs verification. Identify the authorized work, equipment, recovery copy, expected downtime, and how to evaluate success. Follow manufacturer procedures for powering down equipment and preventing electrostatic damage.",
        "Before replacing RAM in a training desktop, record the current module arrangement and firmware-reported amount. Follow the model’s installation guidance, then confirm startup and expected memory capacity before reporting success.",
        "Maintenance window · electrostatic discharge · baseline · verification",
        [
          "Capture a baseline, follow model guidance, and verify reported capacity after the change",
          "Change unrelated parts at the same time",
          "Declare completion when the machine only shows a power light",
        ],
        "Comparing known before-and-after readings can validate the intended result and reveal hidden installation issues.",
      ],
      {
        prompt:
          "What evidence should close a memory replacement maintenance task?",
      },
    ),
  ],
  networking: [
    lesson(
      [
        "network-topologies",
        "Recognize LAN, WAN, and campus topology trade-offs",
        "Network design",
        "A LAN links local endpoints and devices within a limited administrative scope. A WAN connects locations or networks across longer distances and may depend on a carrier. Many campus designs organize access, distribution, and core functions. Topology shapes where redundancy lives and how far a fault can propagate.",
        "A small training building uses access switches connected to a pair of distribution devices. First document whether both uplinks forward or one is redundant for a VLAN. Then test the effect of losing one uplink in the simulator.",
        "LAN · WAN · access layer · distribution · fault domain",
        [
          "The failure scope and whether the alternate path can carry intended traffic",
          "Only the color of the network cable",
          "Whether the switch names are in alphabetical order",
        ],
        "A topology plan should establish what depends on each path and how intended recovery can be verified.",
      ],
      { prompt: "What should a redundant campus uplink test establish?" },
    ),
    lesson(
      [
        "network-icmp",
        "Interpret ICMP path messages and MTU symptoms",
        "Troubleshooting",
        "IPv4 and IPv6 carry control or diagnostic information using their respective ICMP protocols. Echo requests can help test reachability, but filtering affects results. Path MTU is the maximum packet size supported along the path. An IPv6 router reports a packet that is too large rather than fragmenting it for the sender.",
        "An application connects across a tunnel and exchanges small messages, while large transfers stall. Compare path behavior and approved MTU diagnostics rather than assuming authentication failed. Check whether necessary packet-size feedback reaches the sender.",
        "Path MTU · ICMP · packet size · fragmentation",
        [
          "Compare path MTU evidence and whether necessary feedback is filtered",
          "Assume DNS success proves every packet size works",
          "Set the same static IP on both tunnel endpoints",
        ],
        "A size-dependent failure points toward MTU or feedback. Successful small packets do not verify larger ones.",
      ],
      {
        prompt:
          "Which hypothesis fits a tunnel that carries small packets but fails on larger transfers?",
        source: "https://www.rfc-editor.org/rfc/rfc8201",
      },
    ),
  ],
  ccna: [
    lesson(
      [
        "ccna-platforms",
        "Compare campus, spine–leaf, and virtual network roles",
        "Network fundamentals",
        "Access networking connects endpoints, a distribution layer aggregates access and policies, and a core transports traffic between portions of a network at scale. Spine–leaf designs normally connect each leaf to each spine and can provide multiple equal-cost paths. A VRF can keep separate routing tables on a shared device.",
        "Two training departments use conflicting addressing and need isolation. Model each department in a separate VRF rather than placing both identical connected prefixes in one global routing table. Explicit route exchange or policy is needed where communication is approved.",
        "Spine–leaf · collapsed core · VRF · routing table",
        [
          "Maintain separate routing tables using VRFs",
          "Use a DNS suffix to separate overlapping connected prefixes",
          "Create two identical connected routes in one global table without isolation",
        ],
        "A VRF provides a separate forwarding context for each set of addresses.",
      ],
      {
        prompt:
          "Which mechanism keeps overlapping prefixes independent on one capable routing device?",
      },
    ),
    lesson(
      [
        "ccna-etherchannel",
        "Diagnose link aggregation member consistency",
        "Network access",
        "EtherChannel combines compatible links into a logical interface. LACP negotiates membership with its partner. Speed, duplex, VLAN, and trunk settings generally need to align. Distribution across physical links depends on a flow hash, so one flow commonly uses a single member rather than combining all member capacities.",
        "A two-member bundle is expected, but one candidate port reports suspended by the platform. Compare both endpoints and interface mode before assuming physical failure. Confirm channel-group status and that forwarded traffic survives an approved member loss in the lab.",
        "LACP · logical bundle · member mode · flow hash",
        [
          "Compare member settings on both sides and inspect bundle status",
          "Assume any two connected cables automatically form a bundle",
          "Change the IP address of every client",
        ],
        "Aggregation depends on compatible settings and the negotiated member state.",
      ],
      {
        prompt:
          "What should you inspect when one candidate link does not join an EtherChannel?",
        code: {
          language: "text",
          value:
            "show etherchannel summary\nshow interfaces port-channel 1\nshow lacp neighbor",
        },
      },
    ),
    lesson(
      [
        "ccna-wireless-security",
        "Compare wireless identity and encryption policies",
        "Security fundamentals",
        "A wireless security policy controls how clients authenticate and what protection applies to traffic. A shared passphrase is convenient for small networks but complicates individual revocation. Enterprise authentication can provide separate identities through 802.1X and an authentication server. Exact options depend on client and infrastructure support.",
        "Guests and employees need different access in an isolated exercise. Define separate WLANs or appropriate policy assignments, document permitted paths, and verify that a guest client cannot access a management subnet while still reaching approved resources.",
        "WPA2/WPA3 · 802.1X · WLAN policy · RADIUS",
        [
          "Individual enterprise authentication",
          "A shared password written on the team’s whiteboard",
          "An open network with a hidden SSID",
        ],
        "Individual identity makes an individual credential or authorization revocable, subject to the organization’s policies.",
      ],
      {
        prompt:
          "Which approach supports revoking one staff member without changing a single shared Wi-Fi password?",
      },
    ),
    lesson(
      [
        "ccna-qos-clock",
        "Use clock and quality indicators to troubleshoot voice",
        "IP services",
        "NTP keeps device clocks aligned so separate log streams can be correlated. QoS can prioritize selected traffic when a link becomes congested, based on classification, marking, policy, and available queue capacity. It cannot increase the bandwidth physically available. Identify bottlenecks before changing markings.",
        "Calls sound choppy when a large download fills a constrained link. Use synchronized timestamps to compare voice reports with output drops or queue statistics. Confirm the voice class is identified as intended and verify improvements under equivalent load.",
        "NTP · traffic classification · congestion · queue drops",
        [
          "Compare synchronized timestamps and queue counters under equivalent load",
          "Assume marking changes increase the circuit bit rate",
          "Use timestamps from unrelated unsynchronized devices",
        ],
        "Consistent clocks and queue evidence link symptoms to actual contention and allow repeatable validation.",
      ],
      {
        prompt:
          "What evidence can support a QoS diagnosis for choppy voice during large transfers?",
      },
    ),
  ],
  "it-support": [
    lesson(
      [
        "support-sla",
        "Manage response commitments during an incident",
        "Service desk",
        "A service-level agreement may define targets for first response, update frequency, or resolution. Those targets are distinct. A timely response can acknowledge impact and give a next update while diagnosis is ongoing. When coverage changes, name the owner and the time of the next action.",
        "A team’s first response target is thirty minutes and an issue cannot be fully diagnosed within that window. Acknowledge the incident, record affected scope, assign an owner, and schedule the next update while technical investigation continues.",
        "SLA · first response · update cadence · owner",
        [
          "Acknowledge the impact, identify the owner, and set a next update time",
          "Wait for a confirmed root cause before replying",
          "Close the ticket without verifying the user task",
        ],
        "A response target can be met by a useful acknowledgment while investigation and resolution continue.",
      ],
      {
        prompt:
          "How can you meet a response target while the technical diagnosis is still in progress?",
      },
    ),
    lesson(
      [
        "support-printer",
        "Separate printer hardware, transport, and queue problems",
        "Troubleshooting",
        "A print job travels from the application through a client queue and spooler to a printer over an interface such as USB or TCP/IP. A local printer self-test bypasses the client print path. A host test page checks more of the client path and is distinct from an application-specific print request.",
        "When a printer self-test works but every Windows job stalls in one queue, compare spooler service and queue destination with a working queue. Check whether the queue is paused and confirm that its configured endpoint matches the intended printer.",
        "Spooler · printer self-test · device address · client queue",
        [
          "Inspect the client queue and its delivery path",
          "Replace toner as the first step",
          "Assume the printer is physically unable to print",
        ],
        "A working local self-test narrows the failure away from the basic printer mechanism toward the client path.",
      ],
      {
        prompt:
          "What does a successful printer self-test narrow the next troubleshooting step toward?",
      },
    ),
  ],
  windows: [
    lesson(
      [
        "windows-admin-tools",
        "Choose the correct Windows management console",
        "Administration",
        "Device Manager tracks detected devices, driver information, and hardware status. Disk Management exposes disks, partitions, and volumes. Task Manager shows processes and resource utilization. Each console sees a different part of the operating system, so choose the one that can confirm the observed symptom.",
        "An external storage device is detected in Device Manager, but Explorer does not show a drive. Inspect Disk Management to see whether an existing volume is offline, missing a mount letter, or using an unsupported format. Preserve existing data before modifying the disk.",
        "Device Manager · Disk Management · Task Manager · volume state",
        [
          "Disk Management",
          "Task Manager only",
          "The web browser’s developer console",
        ],
        "Disk Management shows partitions and volume status independently from Explorer’s mounted-drive view.",
      ],
      {
        prompt:
          "Which Windows console exposes a detected disk’s partition and volume state?",
      },
    ),
    lesson(
      [
        "windows-defender",
        "Separate endpoint scans from network firewall rules",
        "Security",
        "Endpoint security tools can inspect files and process behavior. Windows Firewall applies network connection rules according to active profiles and policy. A network timeout and a file detection report suggest different starting points. Check event evidence and policy owner before changing protection settings.",
        "An approved lab service is listening locally, but clients cannot connect from another device. Inspect firewall rules and the active profile and check whether the service is bound to the expected interface. Keep any scoped changes subject to lab authorization.",
        "Defender · firewall profile · listening socket · scoped rule",
        [
          "Check the listener address and relevant firewall rule under the active profile",
          "Disable all endpoint protection indefinitely",
          "Remove unrelated application files from the client",
        ],
        "A remote connection requires a reachable listener and permitted traffic under the effective rules.",
      ],
      {
        prompt:
          "What is a targeted diagnostic when a service works locally but rejects traffic from approved lab peers?",
      },
    ),
  ],
  linux: [
    lesson(
      [
        "linux-identity",
        "Inspect users, groups, and environment values",
        "Permissions",
        "A process has an effective identity and a set of groups that affect file access. Environment variables provide process settings and can be inherited by child processes. Login shells and service managers often provide different environments. Avoid assuming an interactive configuration automatically applies to a background service.",
        "A script works in your interactive shell but a managed training service cannot find a tool. Check the service account, executable path, and service environment. Use an explicit supported path or a documented service setting instead of relying on your profile.",
        "Effective UID · group membership · environment · PATH",
        [
          "Compare the service identity and environment with the interactive shell",
          "Grant all users write access to system paths",
          "Assume a script always inherits your personal login settings",
        ],
        "The service can run with different credentials and a smaller or different environment.",
      ],
      {
        prompt:
          "What difference commonly explains a command found in an interactive shell but missing from a service?",
        code: {
          language: "bash",
          value: "id\nprintf '%s\\n' \"$PATH\"\ncommand -v example-tool",
        },
      },
    ),
    lesson(
      [
        "linux-network",
        "Read addresses, routes, and listening sockets",
        "Networking",
        "Linux systems provide read-only tools for inspecting interfaces, route selection, and listening sockets. An address on a network interface does not prove a service listens on that interface. A listener bound only to loopback can support local clients while refusing all connections from other devices.",
        "A service is healthy when requested from the same host and unreachable from a second training VM. Use ss to check the listen address and port, then inspect the route and approved firewall state before editing configuration.",
        "iproute2 · listen address · loopback · network scope",
        [
          "Inspect the listening address and port with ss",
          "Remove the interface prefix without checking it",
          "Assume every listening service accepts remote clients",
        ],
        "A listener on 127.0.0.1 or ::1 is limited to the host’s loopback interface.",
      ],
      {
        prompt:
          "Which read-only evidence distinguishes a local-only listener from a service bound to a reachable network address?",
        code: {
          language: "bash",
          value: "ip address show\nip route show\nss -ltn",
        },
      },
    ),
  ],
  security: [
    lesson(
      [
        "security-awareness",
        "Recognize and report social engineering cues",
        "Security awareness",
        "Social engineering tries to influence a person into taking an unsafe action. Common cues include unusual urgency, requests to bypass normal policy, and identity that cannot be independently verified. A familiar display name or phone number is weak evidence. Use an approved contact route and document the request.",
        "A caller claiming to be a supervisor requests an urgent password reset for someone else. Follow identity verification and reset procedures. Use a documented internal callback channel and report the suspicious request without sharing credentials.",
        "Independent verification · pretext · escalation · credential handling",
        [
          "Verify through an approved independent channel and follow the reset policy",
          "Trust the displayed caller ID as definitive",
          "Read an existing password to the caller",
        ],
        "A separately trusted channel and a documented procedure reduce the risk of acting on spoofed identity.",
      ],
      {
        prompt:
          "What is an appropriate response to an unexpected urgent credential request?",
      },
    ),
    lesson(
      [
        "security-backup",
        "Validate independent recovery copies",
        "Defensive controls",
        "Recovery planning should consider failure or compromise of the primary system and copies with the same access scope. Separate protective controls, document recovery sequence, and test representative restores. Recovery data can be sensitive and should have controlled access and a defined retention period.",
        "A training team keeps data on a local server and backup storage administered with separate permissions. It tests one restore in an isolated environment, verifies expected content and integrity, and records the elapsed time with the recovery owner.",
        "Independent copy · recovery test · integrity check · retention",
        [
          "An independently protected copy with a demonstrated restore",
          "A copy reachable through every ordinary account",
          "A backup log with no success or restore evidence",
        ],
        "Separating access scope and demonstrating a restore provides evidence for recovery if the primary system or credentials are compromised.",
      ],
      {
        prompt:
          "Which evidence is most useful when judging recovery readiness for an important system?",
      },
    ),
  ],
  programming: [
    lesson(
      [
        "programming-control",
        "Trace branches and loops with a small input",
        "Control flow",
        "A condition decides whether a branch runs, and loops repeatedly evaluate their stopping rule. Boundary mistakes often occur around empty collections and the last valid element. Trace a small input by listing the current index, branch decision, and changes to variables at each step.",
        "To count completed items, iterate through the collection and increment the count only when done is true. Test an empty list, one completed item, and a last element that satisfies the condition so skipped final entries are visible.",
        "Branch · loop invariant · stopping condition · off-by-one",
        [
          "An empty list and a list whose final item must be counted",
          "Only a long list with no completed items",
          "Only a negative index entered as text",
        ],
        "Those cases expose bad initialization or a loop that stops before processing the final element.",
      ],
      {
        prompt:
          "Which examples best reveal an initialization or last-element bug in a completion counter?",
        code: {
          language: "javascript",
          value:
            "let count = 0;\nfor (const item of items) {\n  if (item.done) count += 1;\n}",
        },
      },
    ),
  ],
  web: [
    lesson(
      [
        "web-events",
        "Keep browser events and forms accessible",
        "Browser APIs",
        "A DOM event can bubble from its target to ancestors. Forms emit a submit event for button activation and common keyboard submission behavior. Use the form event when validating or saving a form. Associate controls with labels and keep error updates perceivable without relying on color alone.",
        "For a search form, handle submit on the form itself, call preventDefault only if the application will handle the action, and include a labeled input and native submit button. Verify keyboard Enter triggers the same behavior as clicking the button.",
        "Event target · bubbling · submit event · preventDefault",
        [
          "Attach the handler to form submit and use a native submit button",
          "Attach click to a div and leave Enter unsupported",
          "Suppress every keyboard event in the document",
        ],
        "The form-level submit event covers both supported keyboard and button submission interactions.",
      ],
      {
        prompt: "How can a form support equivalent click and Enter submission?",
      },
    ),
    lesson(
      [
        "web-git-branch",
        "Review changes before merging a frontend feature",
        "Delivery",
        "A Git branch gives you a place to commit related changes without directly moving the production branch. The working tree, index, and commits contain different versions of content. Review both unstaged and staged changes, run checks from the intended commit, and document the visible behavior and tests for reviewers.",
        "For a change to the course reader, review git diff and git diff --staged, run the relevant browser checks, and commit only files required for that feature. Inspect the commit before the production branch triggers a deployment.",
        "Working tree · index · branch · review · commit",
        [
          "Inspect git diff --staged before committing",
          "Assume every local change is already staged",
          "Copy credentials into the README to help reviewers",
        ],
        "The staged diff shows what the next commit will contain. It may differ from the working-tree changes.",
      ],
      {
        prompt:
          "Which Git command displays exactly what is staged for the next commit?",
        source: "https://git-scm.com/docs/git-diff",
      },
    ),
  ],
  databases: [
    lesson(
      [
        "sql-views-subqueries",
        "Name reusable queries with views",
        "SQL",
        "A subquery represents a query nested inside another statement. A view gives a stored name to a query definition so consumers can use it as a relation when appropriate. Ordinary views generally read underlying data at query time. Permissions, supported updates, and materialized alternatives vary by engine.",
        "A ticket dashboard needs the same read-only filter for priority one and two across several reports. Define an urgent_tickets view in the disposable sample and query it by department. Verify it reflects current source rows after changes.",
        "Subquery · view · query definition · materialization",
        [
          "Expose a view that selects approved ticket columns and priorities",
          "Duplicate and manually synchronize all urgent records in a second table",
          "Use a view to guarantee results never reflect underlying updates",
        ],
        "An ordinary view reuses the query definition and normally reads current source data.",
      ],
      {
        prompt:
          "Which database object can expose a reusable query over current source rows?",
        code: {
          language: "sql",
          value:
            "CREATE VIEW urgent_tickets AS\nSELECT id, department_id, title, priority\nFROM tickets WHERE priority <= 2;\nSELECT * FROM urgent_tickets;",
        },
      },
    ),
  ],
  cloud: [
    lesson(
      [
        "cloud-serverless",
        "Choose a runtime by its execution boundaries",
        "Cloud models",
        "Managed function runtimes commonly run short-lived code in response to events. A static host serves prebuilt files and runs browser logic on the client. A container or VM may be appropriate when you need a long-lived process or more control. Check state, execution time, networking, and cost boundaries for a specific platform.",
        "An offline study app stores personal data in IndexedDB and performs calculations locally. Static hosting can serve that frontend without a persistent server. A later opt-in data sync would need authenticated storage and independent write policies.",
        "Event-driven runtime · static assets · process lifetime · durable data",
        [
          "Serve the prebuilt frontend on a static host",
          "Add a remote database to perform arithmetic",
          "Require a VM solely to display static lessons",
        ],
        "The existing requirements can be met by a browser application using static assets and local storage.",
      ],
      {
        prompt:
          "Which hosting model meets the needs of a fully browser-local static study app?",
      },
    ),
    lesson(
      [
        "cloud-environment",
        "Handle build-time settings and secrets correctly",
        "Delivery",
        "A build-time variable can be embedded in generated JavaScript and inspected by visitors. Use public settings for browser configuration and keep privileged credentials within a controlled service or deployment system. Keep build artifacts separate from local environment and backup files.",
        "A frontend build includes a configurable public product title. That value may be visible to every visitor. A private storage token should instead be held by an authorized server or automation and kept out of the compiled bundle and public files.",
        "Build-time variable · public configuration · privileged credential",
        [
          "Keep privileged credentials outside the frontend build and inspect generated files",
          "Assume minification hides any embedded credential",
          "Store a private token inside a public manifest",
        ],
        "Compiled browser code and public assets can be read by anyone with access to the application.",
      ],
      {
        prompt:
          "Where should privileged service credentials stay when building a public frontend?",
        source: "https://vite.dev/guide/env-and-mode.html",
      },
    ),
  ],
  career: [
    lesson(
      [
        "career-first-week",
        "Build a feedback loop in your first IT role",
        "Professional development",
        "Early in a role, clarify which workflows you own, how to document changes, and when to escalate. Ask for feedback on a concrete work sample rather than a general performance judgment. Record what you learned and use the next assignment to verify that the change improved the handoff.",
        "A new support technician asks their teammate to review one completed practice ticket for scope, diagnostic evidence, and user follow-up. They apply the feedback to their next ticket and ask whether its next action is clearer.",
        "Onboarding · work sample · feedback · escalation threshold",
        [
          "Ask for feedback tied to a specific work sample and apply it in the next task",
          "Wait for an annual review to learn escalation expectations",
          "Treat every problem as independently solvable without a handoff",
        ],
        "Specific feedback can be tested and refined in the next relevant task.",
      ],
      { prompt: "How can a new technician make early feedback actionable?" },
    ),
  ],
};
