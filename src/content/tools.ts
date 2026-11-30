export const toolList = [
  {
    id: "ipv4",
    title: "IPv4 subnet calculator",
    group: "Networking",
    description: "Calculate CIDR masks, address ranges, and usable hosts.",
  },
  {
    id: "vlsm",
    title: "VLSM calculator",
    group: "Networking",
    description:
      "Allocate an IPv4 block to departments with different host counts.",
  },
  {
    id: "subnet-practice",
    title: "Subnetting practice",
    group: "Networking",
    description:
      "Solve randomized network address and host planning exercises.",
  },
  {
    id: "ipv6",
    title: "IPv6 calculator",
    group: "Networking",
    description: "Expand, compress, and inspect 128-bit IPv6 addresses.",
  },
  {
    id: "ports",
    title: "Common ports",
    group: "Reference",
    description: "Search port numbers, transports, and service purposes.",
  },
  {
    id: "dns",
    title: "DNS records",
    group: "Reference",
    description: "Look up routing, identity, and ownership record types.",
  },
  {
    id: "cisco",
    title: "Cisco IOS commands",
    group: "Reference",
    description: "Find diagnostic commands by task and execution mode.",
  },
  {
    id: "windows",
    title: "Windows commands",
    group: "Reference",
    description:
      "Read network, process, and service state from CMD and PowerShell.",
  },
  {
    id: "linux",
    title: "Linux commands",
    group: "Reference",
    description: "Inspect file permissions, processes, networking, and logs.",
  },
  {
    id: "http",
    title: "HTTP reference",
    group: "Reference",
    description: "Review response status codes, methods, and headers.",
  },
  {
    id: "topology",
    title: "Network topology builder",
    group: "Workspaces",
    description: "Create, save, and export an annotated network diagram.",
  },
  {
    id: "sql",
    title: "SQL playground",
    group: "Workspaces",
    description:
      "Practice SQLite queries in an isolated local sample database.",
  },
  {
    id: "number",
    title: "Number system converter",
    group: "Conversions",
    description: "Convert binary, decimal, hexadecimal, and octal integers.",
  },
  {
    id: "storage",
    title: "Data storage converter",
    group: "Conversions",
    description: "Compare decimal KB and binary KiB units.",
  },
  {
    id: "transfer",
    title: "Network transfer time",
    group: "Conversions",
    description: "Estimate a file transfer using link speed and overhead.",
  },
  {
    id: "password",
    title: "Password strength education",
    group: "Utilities",
    description: "Explore what makes an example password predictable.",
  },
  {
    id: "regex",
    title: "Regex playground",
    group: "Utilities",
    description: "Test expressions against sample text with a worker timeout.",
  },
  {
    id: "json",
    title: "JSON formatter",
    group: "Utilities",
    description: "Validate, format, minify, and export JSON.",
  },
  {
    id: "base64",
    title: "Base64 utility",
    group: "Utilities",
    description: "Encode and decode UTF-8 text.",
  },
];

export const references: Record<
  string,
  {
    source: string;
    columns: [string, string, string];
    rows: [string, string, string][];
  }
> = {
  ports: {
    source:
      "https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml",
    columns: ["Port", "Transport and service", "Purpose and notes"],
    rows: [
      [
        "20, 21",
        "TCP · FTP",
        "Active-mode data and control respectively. Prefer an approved encrypted alternative.",
      ],
      ["22", "TCP · SSH", "Encrypted remote access. Verify host keys."],
      [
        "25",
        "TCP · SMTP",
        "Mail relay between servers. Restrict unauthorized relaying.",
      ],
      [
        "53",
        "UDP and TCP · DNS",
        "Name resolution. TCP supports transfers and responses that cannot use UDP.",
      ],
      [
        "67, 68",
        "UDP · DHCPv4",
        "Server and client ports for address configuration. Control where offers can originate.",
      ],
      [
        "80",
        "TCP · HTTP",
        "Unencrypted HTTP by default. Prefer HTTPS for sensitive traffic.",
      ],
      ["123", "UDP · NTP", "Clock synchronization. Use approved time sources."],
      [
        "143",
        "TCP · IMAP",
        "Mailbox access. Use the secure policy approved by the mail provider.",
      ],
      [
        "161, 162",
        "UDP · SNMP",
        "Queries and notifications in common deployments. Use authenticated and encrypted SNMPv3 where supported.",
      ],
      [
        "443",
        "TCP/UDP · HTTPS",
        "HTTP/1.1 and HTTP/2 commonly use TCP with TLS. HTTP/3 uses QUIC over UDP.",
      ],
      [
        "445",
        "TCP · SMB",
        "File and printer sharing. Scope access to authorized networks.",
      ],
      [
        "587",
        "TCP · Submission",
        "Authenticated message submission, commonly upgraded with STARTTLS.",
      ],
      [
        "3389",
        "TCP and UDP · RDP",
        "Remote Desktop. Use approved access controls and avoid unrestricted exposure.",
      ],
    ],
  },
  dns: {
    source:
      "https://www.iana.org/assignments/dns-parameters/dns-parameters.xhtml",
    columns: ["Type", "Meaning", "Example or use"],
    rows: [
      ["A", "IPv4 address", "app.example. A 192.0.2.10"],
      ["AAAA", "IPv6 address", "app.example. AAAA 2001:db8::10"],
      ["CNAME", "Canonical name", "www.example. CNAME app.example."],
      [
        "MX",
        "Mail exchange",
        "example. MX 10 mail.example. Lower preference wins.",
      ],
      ["TXT", "Text data", "Often used for domain ownership and SPF policy."],
      [
        "PTR",
        "Domain name pointer",
        "10.2.0.192.in-addr.arpa. PTR app.example.",
      ],
      ["NS", "Name server", "example. NS ns1.example."],
      [
        "SRV",
        "Named service location",
        "Specifies priority, weight, port, and target.",
      ],
      ["CAA", "CA authorization", 'example. CAA 0 issue "ca.example"'],
      [
        "SOA",
        "Zone authority metadata",
        "Primary server name, contact, serial, and timers.",
      ],
    ],
  },
  cisco: {
    source:
      "https://www.cisco.com/c/en/us/support/ios-nx-os-software/ios-xe/series.html",
    columns: ["Command", "Mode", "What to inspect"],
    rows: [
      [
        "show ip interface brief",
        "Privileged EXEC",
        "IP addresses plus administrative and protocol status.",
      ],
      [
        "show interfaces trunk",
        "Privileged EXEC",
        "Operational trunks, allowed VLANs, active VLANs.",
      ],
      [
        "show vlan brief",
        "Privileged EXEC",
        "VLAN state and access port assignments.",
      ],
      [
        "show ip route",
        "Privileged EXEC",
        "Installed routes, source, prefixes, and next hops.",
      ],
      [
        "show spanning-tree vlan 20",
        "Privileged EXEC",
        "Root, port role, and forwarding or blocking state.",
      ],
      [
        "show etherchannel summary",
        "Privileged EXEC",
        "Bundle health and member ports.",
      ],
      [
        "show ip ospf neighbor",
        "Privileged EXEC",
        "Neighbor IDs and adjacency states. Exact commands vary by device and simulator.",
      ],
      [
        "show cdp neighbors detail",
        "Privileged EXEC",
        "Directly connected Cisco discovery neighbors where CDP is enabled.",
      ],
    ],
  },
  windows: {
    source:
      "https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands",
    columns: ["Command", "Shell", "Use"],
    rows: [
      [
        "ipconfig /all",
        "CMD",
        "Read IP configuration including DHCP state and DNS resolvers.",
      ],
      [
        "ping 192.0.2.1",
        "CMD",
        "Test ICMP reachability to an example IPv4 address. Use an approved lab target.",
      ],
      ["Get-NetAdapter", "PowerShell", "List adapter status and link speed."],
      ["Resolve-DnsName example.com", "PowerShell", "Run a DNS query."],
      ["Get-Service -Name Spooler", "PowerShell", "Read print service status."],
      [
        "Get-WinEvent -LogName System -MaxEvents 10",
        "PowerShell",
        "Read recent system events. Access to some logs requires elevation.",
      ],
      [
        "Restart-Service -Name Spooler",
        "Elevated PowerShell",
        "Changes state and interrupts the service. Use after approval and only when evidence supports it.",
      ],
    ],
  },
  linux: {
    source: "https://www.gnu.org/software/coreutils/manual/coreutils.html",
    columns: ["Command", "Category", "Use"],
    rows: [
      ["pwd", "Files", "Print the working directory."],
      ["ls -l", "Files", "Inspect modes, ownership, and size."],
      ["stat report.txt", "Files", "Inspect metadata and timestamps."],
      ["df -h", "Storage", "Report available space per mounted filesystem."],
      ["du -sh .", "Storage", "Estimate total usage of the current directory."],
      ["ps -ef", "Processes", "List processes with user and parent details."],
      [
        "ip route",
        "Networking",
        "Inspect kernel routes on systems with iproute2.",
      ],
      [
        "journalctl -u example.service --since today",
        "Services",
        "Read a systemd unit’s recent logs when authorized.",
      ],
    ],
  },
  http: {
    source: "https://www.rfc-editor.org/rfc/rfc9110",
    columns: ["Code, method, or header", "Meaning", "Use"],
    rows: [
      [
        "200",
        "OK",
        "The response contains the requested result as defined by the method.",
      ],
      ["201", "Created", "A resource was created. Location can identify it."],
      [
        "204",
        "No Content",
        "The operation succeeded and supplies no response body.",
      ],
      [
        "304",
        "Not Modified",
        "A conditional GET or HEAD can reuse the matching cached representation.",
      ],
      [
        "400",
        "Bad Request",
        "The server rejected malformed input or invalid request semantics.",
      ],
      [
        "401",
        "Unauthorized",
        "The request lacks valid authentication credentials.",
      ],
      [
        "403",
        "Forbidden",
        "The server understood the request and refuses to fulfill it.",
      ],
      [
        "404",
        "Not Found",
        "The origin has no current representation or is unwilling to disclose one.",
      ],
      [
        "409",
        "Conflict",
        "The request conflicts with the resource’s current state.",
      ],
      [
        "429",
        "Too Many Requests",
        "Rate limiting. Retry-After may describe when to try again.",
      ],
      [
        "500, 502, 503",
        "Server errors",
        "Internal failure, bad upstream response, and temporary unavailability respectively.",
      ],
      [
        "GET",
        "Retrieval",
        "Safe and idempotent when implemented according to HTTP semantics.",
      ],
      [
        "POST",
        "Resource-specific processing",
        "Often used to create a subordinate resource or submit a form.",
      ],
      [
        "PUT",
        "Replacement",
        "Supply the desired representation of the target. Intended to be idempotent.",
      ],
      [
        "PATCH",
        "Partial modification",
        "Request a partial change. Idempotency depends on operations.",
      ],
      [
        "DELETE",
        "Remove association",
        "Request deletion of the target resource’s URI association. Intended to be idempotent.",
      ],
      [
        "Content-Type",
        "Media type",
        "Describes the representation being sent.",
      ],
      [
        "Accept",
        "Client preferences",
        "Requests acceptable response media types.",
      ],
      [
        "ETag",
        "Representation validator",
        "Supports conditional requests using If-Match or If-None-Match.",
      ],
    ],
  },
};
