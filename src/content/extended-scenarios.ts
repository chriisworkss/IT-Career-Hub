export const extraScenarios = [
  {
    id: "gateway",
    title: "Local services work but off-link services fail",
    symptom:
      "A workstation can reach peers on its own subnet and cannot reach any known remote IP.",
    actions: [
      ["Inspect routes", "192.0.2.0/24 on-link; default via 192.0.2.254"],
      ["Compare healthy client", "Default gateway 192.0.2.1"],
      ["Check DNS", "Internal names resolve normally"],
      ["Test .254", "No response from the configured next hop"],
    ],
    choices: [
      "Incorrect default gateway",
      "Resolver returned NXDOMAIN",
      "Switch link is down",
    ],
    answer: "Incorrect default gateway",
    evidence: "Compare healthy client",
    resolution:
      "Compare the workstation against the documented address policy, correct the default gateway, and verify remote IP and application reachability.",
  },
  {
    id: "duplicate",
    title: "Address conflict after a new device is added",
    symptom:
      "Two training clients intermittently lose service and one reports an IPv4 address conflict.",
    actions: [
      [
        "Inspect IP assignments",
        "Client A and Client B both report 192.0.2.40",
      ],
      ["Check name resolution", "Approved names resolve"],
      ["Read DHCP reservation", "192.0.2.40 belongs to Client A"],
      ["Check cables", "Both switch ports are up"],
    ],
    choices: [
      "Duplicate IPv4 assignment",
      "DNS suffix mismatch",
      "Default gateway missing",
    ],
    answer: "Duplicate IPv4 assignment",
    evidence: "Inspect IP assignments",
    resolution:
      "Remove the unauthorized duplicate assignment, follow the documented reservation policy, and verify both devices have unique valid addresses.",
  },
  {
    id: "cable",
    title: "A relocated desktop shows no Ethernet link",
    symptom:
      "The network adapter reports “Media disconnected” immediately after a desk move.",
    actions: [
      ["Inspect adapter", "Enabled · media disconnected"],
      ["Inspect patch cable", "Cable is visibly unseated at the desk jack"],
      ["Inspect DNS settings", "Approved resolver configured"],
      [
        "Compare neighboring desk",
        "A different wall jack is operating normally",
      ],
    ],
    choices: ["Disconnected cable", "Expired DNS record", "Duplicate VLAN ID"],
    answer: "Disconnected cable",
    evidence: "Inspect patch cable",
    resolution:
      "Seat the approved cable, inspect link indicators, and verify lease and application access. Record whether the issue recurs under normal movement.",
  },
  {
    id: "mask",
    title: "Client treats a remote subnet as local",
    symptom:
      "A computer can reach its own gateway but fails to reach remote 192.0.2.150.",
    actions: [
      [
        "Read client settings",
        "192.0.2.23/24, gateway .1. Documented access subnet is 192.0.2.0/25.",
      ],
      ["Inspect route choice", "Client treats 192.0.2.150 as on-link"],
      [
        "Check target from healthy device",
        "Host .150 responds via a routed gateway",
      ],
      ["Query name", "DNS returns 192.0.2.150"],
    ],
    choices: [
      "Incorrect IPv4 mask",
      "Remote DNS record missing",
      "Destination host powered off",
    ],
    answer: "Incorrect IPv4 mask",
    evidence: "Read client settings",
    resolution:
      "Apply the approved /25 configuration or repair the DHCP scope. Confirm the client routes off-link traffic via its gateway.",
  },
  {
    id: "slow",
    title: "Workstation slows down only during a workload",
    symptom: "A training workstation stutters while generating a large report.",
    actions: [
      [
        "Compare memory pressure",
        "Committed memory rises close to its limit and paging increases sharply",
      ],
      ["Check CPU", "CPU averages 22% during the slowdown"],
      ["Read update status", "No installation is active"],
      ["Compare lighter workload", "Paging drops and interactivity improves"],
    ],
    choices: [
      "Memory pressure and paging",
      "CPU saturation",
      "Windows Update is running",
    ],
    answer: "Memory pressure and paging",
    evidence: "Compare memory pressure",
    resolution:
      "Identify the process consuming unnecessary memory, validate the workload requirement, and compare the workflow after an approved resource or application adjustment.",
  },
  {
    id: "disk",
    title: "Application cannot write new log records",
    symptom:
      "A service reports “No space left on device” while a different volume still has free space.",
    actions: [
      [
        "Check target mount",
        "The log directory is on /var, with 0 bytes available",
      ],
      ["Check root volume", "The root filesystem has 18 GiB free"],
      ["Look at service status", "The service is running but writes fail"],
      ["Check ownership", "The service account owns the log directory"],
    ],
    choices: [
      "Log volume is full",
      "Service account is locked",
      "Root filesystem is read-only",
    ],
    answer: "Log volume is full",
    evidence: "Check target mount",
    resolution:
      "Follow retention policy to move or rotate approved logs or provision capacity, then confirm that new writes succeed and set a capacity threshold.",
  },
  {
    id: "locked",
    title: "Account authentication fails across approved devices",
    symptom:
      "The same user cannot sign in to two devices that other test users can access.",
    actions: [
      [
        "Check directory status",
        "The account is locked after repeated failed sign-ins",
      ],
      ["Check service availability", "Other users successfully authenticate"],
      ["Check network", "Client reaches the directory service"],
      ["Review expiry", "Password expiration field is in the future"],
    ],
    choices: [
      "Directory account locked",
      "Site-wide authentication outage",
      "Password expired",
    ],
    answer: "Directory account locked",
    evidence: "Check directory status",
    resolution:
      "Verify identity using the authorized process. Review policy and source of repeated failures before approved recovery, then verify sign-in.",
  },
  {
    id: "permission",
    title: "A new team member can open a shared folder but cannot edit",
    symptom:
      "Two teammates can edit the report, while a newly onboarded colleague receives “Access denied.”",
    actions: [
      [
        "Inspect effective access",
        "New user is in Report Readers and lacks the approved Report Editors group",
      ],
      ["Check share availability", "Share is available with no errors"],
      ["Inspect file ownership", "Department service account owns the file"],
      ["Check storage capacity", "Volume is 46% used"],
    ],
    choices: [
      "Missing authorized editor membership",
      "Share endpoint is unavailable",
      "Storage capacity exhausted",
    ],
    answer: "Missing authorized editor membership",
    evidence: "Inspect effective access",
    resolution:
      "Confirm the approved access request before changing membership. Reauthenticate if necessary and test with the intended account.",
  },
  {
    id: "trunk-filter",
    title: "One VLAN stops crossing a switch trunk",
    symptom:
      "VLAN 30 works across the uplink, while same-VLAN 20 hosts communicate only locally.",
    actions: [
      [
        "Inspect trunk membership",
        "Operational trunk permits VLAN 10 and VLAN 30 only",
      ],
      ["Inspect access port", "Client access VLAN 20"],
      ["Check other switch", "VLAN 20 exists and is active"],
      ["Check DHCP lease", "Both test clients have valid VLAN 20 addresses"],
    ],
    choices: [
      "VLAN 20 missing from trunk allowed list",
      "Client is assigned to VLAN 30",
      "VLAN 20 is absent on the second switch",
    ],
    answer: "VLAN 20 missing from trunk allowed list",
    evidence: "Inspect trunk membership",
    resolution:
      "Confirm the VLAN design and scoped trunk change in the lab. Allow VLAN 20 consistently where intended and test that VLAN 30 still works.",
  },
  {
    id: "access-port-down",
    title: "Newly connected lab endpoint cannot establish link",
    symptom:
      "A known-good patch cable and client are attached to a switch, but link remains down.",
    actions: [
      ["Inspect interface state", "Gi0/8 is administratively down"],
      ["Check peer settings", "Client adapter is enabled"],
      ["Read VLAN assignment", "Correct access VLAN is configured"],
      [
        "Check change record",
        "Gi0/8 is approved for the new training endpoint",
      ],
    ],
    choices: [
      "Switch interface administratively disabled",
      "Incorrect DNS record",
      "DHCP address pool exhausted",
    ],
    answer: "Switch interface administratively disabled",
    evidence: "Inspect interface state",
    resolution:
      "Confirm port ownership and approval, enable the correct lab interface, and verify link, admission policy, and address assignment.",
  },
  {
    id: "print-offline",
    title: "A printer is reachable but uses an old queue address",
    symptom:
      "Printing software reports the device offline after its network settings change.",
    actions: [
      ["Check printer panel", "Current IPv4 address is 192.0.2.80"],
      ["Inspect queue port", "Configured TCP/IP destination 192.0.2.62"],
      ["Check host spooler", "Service status Running"],
      ["Run printer self-test", "Printed successfully"],
    ],
    choices: [
      "Queue points to the old printer address",
      "Print Spooler stopped",
      "Printer cannot print a local test page",
    ],
    answer: "Queue points to the old printer address",
    evidence: "Inspect queue port",
    resolution:
      "Verify the new address and approved stable naming or reservation. Update the training queue and test an actual submitted document.",
  },
];
