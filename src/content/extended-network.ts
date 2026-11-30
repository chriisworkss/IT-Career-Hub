import { lesson, type Lesson } from "./catalog";

export const networkExtensions: Record<string, Lesson[]> = {
  networking: [
    lesson(
      [
        "binary-model",
        "Binary weights and prefix boundaries",
        "Addressing",
        "An IPv4 octet is eight bits with weights 128, 64, 32, 16, 8, 4, 2, and 1. To convert an octet to decimal, sum only the weights where the bit is one. For subnet masks, the set bits appear consecutively from the most significant bit. An isolated set bit after a zero cannot occur in a CIDR mask.",
        "11000000 equals 192, so a mask of 255.255.255.192 has two mask bits in the final octet. Three full octets contribute 24 bits, making /26. Subtracting 192 from 256 gives a block size of 64.",
        "Most significant bit · contiguous mask · positional weight",
        ["A /26 prefix", "A /24 prefix", "A /30 prefix"],
        "Three full octets account for 24 bits. The two set bits in 192 add two more.",
      ],
      {
        prompt: "What is the CIDR prefix for 255.255.255.192?",
        source: "https://www.rfc-editor.org/rfc/rfc4632",
      },
    ),
    lesson(
      [
        "vlsm-plan",
        "Plan mixed-size subnets with VLSM",
        "Addressing",
        "VLSM assigns different prefix lengths from one parent block. For a conventional subnet, choose the smallest power of two that fits the host requirement plus two reserved addresses. Allocate larger blocks first. Each child must start on its own block boundary and fit entirely within the parent.",
        "A /24 must hold departments of 50 and 20 hosts. Allocate 192.0.2.0/26 first and 192.0.2.64/27 next. A /27 starts on a multiple of 32, and .64 satisfies that boundary. Neither allocation overlaps the other.",
        "VLSM · alignment · allocation · address reservation",
        [
          "A /27 beginning at 192.0.2.64",
          "A /28 beginning at 192.0.2.64",
          "A /27 beginning at 192.0.2.80",
        ],
        "Twenty hosts need 22 addresses with reservations. The next power of two is 32, and .64 is an aligned free boundary.",
      ],
      {
        prompt:
          "Once the first /26 is allocated, what is the first suitable block for 20 hosts?",
      },
    ),
    lesson(
      [
        "media-wifi",
        "Copper, fiber, and wireless link evidence",
        "Network access",
        "Copper Ethernet is common over short building runs. Fiber supports longer and electrically isolated links, with reach depending on optic standard and fiber type. Wi-Fi shares radio airtime. Signal level, noise, retries, and channel use help distinguish weak coverage from contention.",
        "A client near the access point still transfers data slowly at a crowded conference. Compare the retry rate and channel utilization with a quiet location. Replacing the gateway is unlikely to change a busy radio channel.",
        "Optic · channel utilization · contention · retry rate",
        [
          "Inspect channel utilization and retransmissions",
          "Replace the gateway before collecting evidence",
          "Assume strong signal guarantees capacity",
        ],
        "A strong signal does not reserve channel airtime. Utilization and retransmissions are better evidence of congestion.",
      ],
      {
        prompt:
          "Which observation best tests the contention hypothesis on a strong Wi-Fi connection?",
      },
    ),
    lesson(
      [
        "nat-state",
        "Network address translation and VPN boundaries",
        "IP services",
        "NAT alters addresses as traffic crosses a device. Port address translation can map multiple private flows to one public address using distinct translated source ports where appropriate. A VPN is a logical tunnel and may encrypt traffic. A firewall separately applies traffic policy based on state, direction, and rules.",
        "Two clients connect to the same HTTPS server. Packet captures on the WAN see the same translated source IP with different source ports. The translator tracks those mappings to send replies to the right internal clients.",
        "NAT · PAT · state table · tunnel · stateful firewall",
        [
          "The translator tracks distinct source-port mappings",
          "A VPN is automatically created for each client",
          "The DNS names encode each internal port",
        ],
        "PAT distinguishes concurrent flows in its translation table, allowing replies to reach the original clients.",
      ],
      {
        prompt:
          "How can two private clients share one public IP when contacting the same service?",
      },
    ),
  ],
  ccna: [
    lesson(
      [
        "ccna-inter-vlan",
        "Route between two access VLANs",
        "Network access",
        "Hosts in separate VLANs require a Layer 3 path. A router can use one subinterface per VLAN on an 802.1Q trunk. A Layer 3 switch can instead use a switched virtual interface in each VLAN with routing enabled. Each host uses the routed address in its own subnet as its gateway.",
        "VLAN 10 uses 192.0.2.0/25 and VLAN 20 uses 192.0.2.128/25. An SVI at .1 serves VLAN 10 and an SVI at .129 serves VLAN 20. If one SVI is down, verify the VLAN exists and at least one appropriate port is operational.",
        "SVI · subinterface · inter-VLAN routing · gateway",
        [
          "The Layer 3 gateway address in VLAN 20",
          "The access port’s MAC address",
          "The SVI address from VLAN 10",
        ],
        "The gateway must be the reachable routed next hop on the client’s own IP subnet.",
      ],
      {
        prompt: "Which default gateway belongs on a host in VLAN 20?",
        code: {
          language: "text",
          value:
            "show ip interface brief\nshow ip route connected\nshow interfaces trunk",
        },
      },
    ),
    lesson(
      [
        "ccna-discovery",
        "Map adjacent devices with CDP and LLDP",
        "Network access",
        "CDP is Cisco discovery; LLDP is standardized link-layer discovery. When enabled, neighboring devices can advertise identity and port information on a directly connected link. An absent discovery record can reflect a disabled protocol, a nonparticipating neighbor, or a physical problem. It does not by itself prove a failed cable.",
        "A switch’s uplink link state is up, but its CDP neighbor list is empty after a change to a mixed-vendor device. Compare LLDP output and interface state. Use link labels, descriptions, and captures only where authorized.",
        "CDP · LLDP · neighbor hold time · uplink",
        [
          "Check whether the adjacent device advertises LLDP",
          "Treat all missing CDP neighbors as a failed link",
          "Change the trunk native VLAN to restore discovery",
        ],
        "LLDP can identify a standards-based adjacent device that does not send CDP.",
      ],
      {
        prompt:
          "What is a reasonable next check when a mixed-vendor uplink has no CDP record?",
        code: {
          language: "text",
          value:
            "show cdp neighbors detail\nshow lldp neighbors detail\nshow interfaces status",
        },
      },
    ),
    lesson(
      [
        "ccna-wireless",
        "Understand wireless controllers and client paths",
        "Network access",
        "A lightweight access point can receive configuration from a wireless controller. The management relationship and client traffic path are related but distinct. A deployment may centrally tunnel traffic or use local switching. A functional radio and visible SSID do not establish successful authentication or IP configuration.",
        "A test client sees the training SSID and authenticates, yet has no address. Verify the WLAN-to-VLAN mapping and the applicable switching path, then check whether client DHCP messages reach the addressing service.",
        "WLC · SSID · CAPWAP · local switching",
        [
          "Verify the WLAN’s client VLAN and DHCP path",
          "Change channel after every association",
          "Enable a second SSID without examining traffic",
        ],
        "A successful association and authentication narrow the remaining failure to address assignment or its forwarding path.",
      ],
      {
        prompt:
          "What should you examine when a client joins the WLAN but cannot obtain an address?",
      },
    ),
    lesson(
      [
        "ccna-firsthop",
        "Keep a first hop available during failures",
        "IP connectivity",
        "First-hop redundancy gives hosts a virtual gateway address shared by router participants. An active device handles traffic for the virtual presence and another takes over according to protocol state. This maintains the host gateway configuration during a first-hop failure. It does not replace upstream routing or application resiliency.",
        "Two routers use physical addresses .2 and .3, and hosts use virtual address .1. Verify which router currently owns the virtual gateway, simulate failure in the lab, and test that the other can reach both the hosts and the upstream service.",
        "Virtual gateway · active router · failover · upstream path",
        [
          "The virtual address .1",
          "The active router’s physical address .2",
          "An arbitrary DNS server address",
        ],
        "The virtual gateway remains the configured next hop while the router serving that address changes.",
      ],
      {
        prompt:
          "Which gateway stays configured on clients when first-hop ownership changes?",
      },
    ),
    lesson(
      [
        "ccna-ipv6-interface",
        "Verify an IPv6 routed interface",
        "Network fundamentals",
        "An IPv6 routed interface may hold a global or unique-local address and a link-local address. Neighbor Discovery resolves addresses and discovers routers. A link-local next hop is ambiguous across multiple links unless the outgoing interface is known. IPv6 address readiness can depend on Duplicate Address Detection.",
        "On a training router, inspect the connected prefix and link-local address before troubleshooting a default route using fe80::1. If the next hop is link-local, include the correct egress interface where the platform requires it.",
        "Connected prefix · Neighbor Discovery · DAD · link-local next hop",
        [
          "Link-local addresses have link scope",
          "All IPv6 routes use a remote DNS name",
          "A link-local address contains its VLAN ID",
        ],
        "The same link-local value can be present on other interfaces. An outgoing interface identifies the intended link.",
      ],
      {
        prompt:
          "Why does a route using a link-local next hop need interface context?",
        code: {
          language: "text",
          value:
            "show ipv6 interface brief\nshow ipv6 route\nshow ipv6 neighbors",
        },
      },
    ),
    lesson(
      [
        "ccna-ssh",
        "Plan secure device administration",
        "Security fundamentals",
        "SSH is used for encrypted management sessions and host identity checking. Switches and routers can restrict management by authorized network and user identity. Password policy, named accounts, management logging, and approved key handling complement encrypted transport. Review connectivity before removing a legacy access method.",
        "In an isolated training topology, set up an approved read-only management identity and confirm host identity for a test SSH session. Verify the management policy permits the intended source and inspect log entries for a successful session.",
        "SSH · host key · VTY · management access",
        [
          "Verify the device identity and approved source before relying on the session",
          "Publish the device’s private key to the class folder",
          "Allow unencrypted management from every network",
        ],
        "Encryption protects the transport and host verification helps establish the session reaches the intended device.",
      ],
      {
        prompt:
          "Besides encryption, what should you verify for a new managed SSH endpoint?",
        code: {
          language: "text",
          value: "show ip ssh\nshow users\nshow logging",
        },
      },
    ),
    lesson(
      [
        "ccna-port-security",
        "Distinguish port security from network authentication",
        "Security fundamentals",
        "Port security can restrict how many source MAC addresses a switch access port accepts or which addresses it accepts. Behavior on violation varies with configured mode. An inventory or link event can help a technician distinguish an authorized move from policy enforcement. MAC recognition by itself does not prove a user’s identity.",
        "A port with a limit of one secure address stops forwarding after an attached phone is replaced by a phone-and-PC setup. Inspect secure MACs, the violation mode, and the approved endpoint design before clearing state or changing the limit.",
        "Secure MAC · access port · violation counter · endpoint inventory",
        [
          "Compare the secure MAC limit and observed devices with the approved design",
          "Clear all logs immediately",
          "Assume the user’s credentials expired",
        ],
        "An additional approved device can exceed a single-address limit. Confirm the policy and observations before changing either.",
      ],
      {
        prompt:
          "What explains a port-security alert after increasing the number of connected endpoints?",
        code: {
          language: "text",
          value:
            "show port-security interface FastEthernet0/1\nshow mac address-table interface FastEthernet0/1",
        },
      },
    ),
    lesson(
      [
        "ccna-api-methods",
        "Read inventory and stage configuration changes",
        "Automation and programmability",
        "An API request method conveys intent. GET is for retrieval, while PUT generally replaces a representation and PATCH requests partial changes. Check the response status and schema, handle transient failures, and do not assume retries are safe for arbitrary writes. Inventory and change workflows should have distinct permissions.",
        "Before a change, GET an interface record and compare it to an approved baseline. If the controller returns an ETag and supports conditional writes, the change can use If-Match so a concurrent edit fails rather than being overwritten.",
        "Resource · idempotency · conditional write · ETag",
        [
          "Reject a write when the observed representation is stale",
          "Automatically bypass the authentication policy",
          "Measure the link’s physical speed",
        ],
        "A conditional write can compare the submitted validator with current resource state and prevent a lost update.",
      ],
      {
        prompt:
          "What risk can an If-Match check reduce when updating a resource?",
        source: "https://www.rfc-editor.org/rfc/rfc9110",
      },
    ),
  ],
  "it-support": [
    lesson(
      [
        "support-hardware",
        "Collect evidence before replacing a component",
        "Troubleshooting",
        "Hardware faults can appear as intermittent power, missing devices, errors, or poor performance. Gather symptoms, repeatable conditions, and a working comparison. Change one variable at a time so the result has diagnostic meaning. Preserve user data before storage repairs and use approved handling for powered equipment.",
        "An external display flickers when its cable moves but a known-good display on the same cable also flickers. Swap just the cable next and compare results at the same resolution and refresh rate.",
        "Known-good comparison · variable isolation · reproduction",
        [
          "Swap only the cable and compare",
          "Replace the monitor, cable, and GPU together",
          "Change the user’s password",
        ],
        "A single controlled replacement tests the cable while keeping the other factors stable.",
      ],
      {
        prompt:
          "What is the most informative next step after two monitors flicker on the same video cable?",
      },
    ),
    lesson(
      [
        "support-email",
        "Distinguish message delivery from client sync",
        "Troubleshooting",
        "Email delivery and client synchronization are separate paths. A missing message may never have reached the mailbox, may have been filtered or quarantined, or may already be on the server and absent only from a client view. Begin with sender, recipient, timestamp, and whether the issue affects one message or the entire account.",
        "The user sees new mail in the authorized web mailbox but not the desktop client. Verify account synchronization status, cached mode behavior, and visible filters before escalating to the transport team.",
        "Mailbox · synchronization · message trace · quarantine",
        [
          "Compare sync status and view filters in the desktop client",
          "Replace the mail exchange record immediately",
          "Assume every message was rejected",
        ],
        "A message visible in the web mailbox was delivered there. The discrepancy points to client state or synchronization.",
      ],
      {
        prompt:
          "What should you inspect if the missing message already appears in the web mailbox?",
      },
    ),
    lesson(
      [
        "support-backup",
        "Verify recovery rather than relying on backup logs",
        "Data protection",
        "A backup records a recoverable copy at a point in time. A successful job report confirms the backup workflow reached its reported completion state. Restore validation confirms that expected files and metadata can actually be recovered. Define a recovery point objective for acceptable data loss and a recovery time objective for acceptable downtime.",
        "Restore one non-sensitive sample from yesterday to an isolated directory and compare expected content, timestamp, and permissions. Record the actual result and elapsed time without overwriting the live file.",
        "RPO · RTO · restore test · retention",
        [
          "Restore a representative sample to an isolated destination",
          "Delete the original to see what happens",
          "Treat a green backup icon as proof of application recovery",
        ],
        "A controlled restore produces evidence of recoverability while protecting the live copy.",
      ],
      {
        prompt:
          "Which test provides the best evidence that a file backup can be used?",
      },
    ),
    lesson(
      [
        "support-remote",
        "Run a consent-based remote support session",
        "Service desk",
        "A remote session extends a technician’s access to the user’s device. Verify identity and authorization, obtain consent, and agree on what will be viewed or changed. Use the approved tool, avoid asking the user to share credentials, and stop access when the work is verified.",
        "Before checking a printer queue remotely, ask the user to close unrelated sensitive windows. Explain the print test and report what changed. Verify the original task and record the ticket update after terminating access.",
        "Consent · monitored session · minimum access · handoff",
        [
          "Verify identity, obtain consent, and agree on scope",
          "Request the user’s current password",
          "Keep the connection open indefinitely",
        ],
        "Consent and scope protect user data and establish which support actions are authorized.",
      ],
      {
        prompt: "What should happen before beginning a remote support session?",
      },
    ),
  ],
};
