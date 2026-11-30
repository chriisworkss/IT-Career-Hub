import { lesson, type Lesson } from "./catalog";

export const systemsExtensions: Record<string, Lesson[]> = {
  computer: [
    lesson(
      [
        "hardware-power",
        "Identify faults in the power and startup path",
        "Hardware",
        "The power supply converts input power into the required output voltages. The motherboard distributes power and connects the CPU, memory, and peripheral buses. A system with no signs of power calls for different checks from a system that reaches firmware initialization and then stops.",
        "When a training desktop has no fans or indicators, check the outlet, power cable, and external adapter or switch first. If the system powers on but signals a memory error, use the model’s documentation and authorized repair procedure.",
        "Power supply · motherboard · POST · diagnostics",
        [
          "Confirm external power and compare expected power indicators",
          "Begin by reinstalling the operating system",
          "Open the power supply to test internal components",
        ],
        "The failure precedes operating-system startup. External power checks are the appropriate initial diagnostic.",
      ],
      {
        prompt:
          "Where should troubleshooting start when a desktop has no signs of power?",
      },
    ),
    lesson(
      [
        "storage-filesystems",
        "Distinguish partitions, volumes, and file systems",
        "Storage",
        "A partition divides a disk address space. A volume is a logical storage unit presented to an operating system, and a file system organizes names, data, metadata, and permissions on storage. Formatting changes file system structures, while assigning a drive letter changes how Windows exposes an existing volume.",
        "A disk appears in Disk Management but has no drive letter. Verify the volume type and current mount settings. If it already contains a supported file system, assigning an appropriate mount point may expose it without reformatting.",
        "Partition · volume · file system · mount point",
        [
          "Inspect the existing volume and mount assignment",
          "Format immediately to make it visible",
          "Delete the partition to fix a missing letter",
        ],
        "A compatible existing file system can be mounted without recreating its structures.",
      ],
      {
        prompt:
          "What is a safer first step when an expected Windows data volume has no drive letter?",
      },
    ),
    lesson(
      [
        "virtual-machine",
        "Practice safely with virtual machines and recovery copies",
        "Virtualization",
        "A hypervisor presents virtual CPU, memory, disks, and network adapters to a guest. The host and guests still compete for underlying resources. A snapshot preserves a point-in-time dependency within a virtual machine system. An independent backup protects against failure or loss of the backing storage when it can be restored elsewhere.",
        "Take a training VM snapshot before changing its lab settings. To recover from a lost host disk, restore an exported copy or a genuine backup from separate storage. A snapshot on the lost disk cannot supply that copy.",
        "Hypervisor · guest · snapshot · independent backup",
        [
          "A verified backup stored separately from the host disk",
          "A snapshot on the same failed disk",
          "A bigger virtual memory setting",
        ],
        "An independent backup can survive the loss of the host’s only storage device.",
      ],
      {
        prompt:
          "Which artifact helps recover a VM after its only physical storage disk fails?",
      },
    ),
  ],
  windows: [
    lesson(
      [
        "windows-network",
        "Read Windows client networking from the command line",
        "Networking",
        "Begin with a read-only inventory of the adapter, addresses, DNS resolvers, and routes. Windows may have overlapping routes from VPN, wireless, and Ethernet. Testing a target port helps distinguish IP routing from a service-specific failure. Follow policy before renewing an address or changing adapter settings.",
        "If a target service opens without a VPN but fails with one connected, compare relevant routes before and after. Record the destination prefix and interface used rather than assuming the resolver or firewall is the cause.",
        "Route table · VPN adapter · TCP test · interface metric",
        [
          "Compare effective routes and the selected interface for the destination",
          "Delete every route and start over",
          "Change every adapter to the same static address",
        ],
        "Comparing effective paths can identify a VPN routing change without disturbing other connections.",
      ],
      {
        prompt:
          "What read-only test is useful when service access changes after connecting a VPN?",
        code: {
          language: "text",
          value:
            "Get-NetIPConfiguration\nGet-NetRoute -AddressFamily IPv4\nTest-NetConnection example.com -Port 443",
        },
      },
    ),
    lesson(
      [
        "windows-recovery",
        "Plan Windows updates, recovery, and rollback",
        "Maintenance",
        "Update policy balances security fixes, operational impact, pilot groups, and maintenance windows. Recovery planning protects user data before changes. A restore point primarily targets system files and configuration, while a separate backup can cover user files. Capture the build, symptoms, and timing before attributing a problem to an update.",
        "A display adapter error starts after a driver update. Compare Device Manager driver version, related events, and the affected model. When authorized, test a rollback on one affected device and verify the original workflow.",
        "Driver version · pilot group · restore point · change window",
        [
          "Record affected versions and verify a scoped rollback when approved",
          "Disable all updates permanently",
          "Assume every recently installed patch caused the issue",
        ],
        "A precise change timeline and scoped rollback help establish causality and reduce disruption.",
      ],
      {
        prompt:
          "How should support investigate a suspected driver update regression?",
      },
    ),
    lesson(
      [
        "windows-registry",
        "Inspect configuration safely before changing it",
        "Administration",
        "The Windows registry holds configuration organized in hierarchical keys and values. Settings may be scoped to the machine or current user. A managed policy can reapply a value after a manual edit. Prefer supported management tools, capture the original configuration, and document scope before authorized changes.",
        "A managed browser setting reappears after a local edit. Check applicable Group Policy or device management before editing again. Compare the intended policy target with the affected account and device.",
        "Hive · key · value · policy scope · managed configuration",
        [
          "Identify the effective policy and where it is applied",
          "Delete the entire registry hive",
          "Repeat the local edit without investigating inheritance",
        ],
        "Managed configuration can override a local change. Checking effective policy establishes the source of the value.",
      ],
      {
        prompt:
          "What should you inspect when a managed setting returns after a local edit?",
      },
    ),
  ],
  linux: [
    lesson(
      [
        "linux-paths",
        "Navigate the filesystem and read text safely",
        "Files",
        "An absolute path begins at /. A relative path resolves from the current working directory. Common locations include /etc for configuration, /var for mutable service data, and /home for many user directories. Quote a path that contains spaces to keep it together as one shell argument.",
        "From a training directory, run pwd to confirm your position. Use ls -la to inspect hidden entries and grep -n to find a matching line in a sample log. Read those results before editing any production file.",
        "Absolute path · relative path · shell quoting · standard output",
        [
          "Quote the path so it is passed as one argument",
          "Remove the directory separator characters",
          "Run the command as root to eliminate parsing",
        ],
        "Quotes preserve spaces within a single shell argument. Elevated privileges do not change shell parsing.",
      ],
      {
        prompt:
          "How do you pass a filename containing spaces as one shell argument?",
        code: {
          language: "bash",
          value: "pwd\nls -la\ngrep -n 'timeout' 'sample logs/service.log'",
        },
      },
    ),
    lesson(
      [
        "linux-script",
        "Use arguments and exit codes in Bash",
        "Scripting",
        "Shell programs signal success or failure through exit status. Scripts can check a command in an if condition and return their own status to callers. Quote variable expansions to avoid unintended splitting and wildcard expansion. Avoid using environment variables as credentials in shared logs.",
        "A training script accepts a directory and checks whether it exists. Return a failure status for missing input and send the diagnostic to standard error. A caller can then distinguish missing input from normal output.",
        "Exit status · stderr · argument · variable expansion",
        [
          "Check the script exit status to detect failure",
          "Read only the final line of standard output",
          "Assume empty output always indicates success",
        ],
        "The exit status is the conventional machine-readable signal returned to the caller.",
      ],
      {
        prompt:
          "How should another program detect a failure from the directory-check script?",
        code: {
          language: "bash",
          value:
            "#!/usr/bin/env bash\nif [[ $# -ne 1 || ! -d \"$1\" ]]; then\n  printf '%s\\n' 'Supply one existing directory.' >&2\n  exit 1\nfi\nprintf '%s\\n' \"$1\"",
        },
      },
    ),
    lesson(
      [
        "linux-packages",
        "Compare package versions and available storage",
        "Operations",
        "Package managers install software, track files, and resolve distribution-specific dependencies. Package database metadata, download caches, and installed files consume storage differently. Inspect filesystem capacity with df and estimate directory usage with du before deciding whether cleanup or capacity expansion is appropriate.",
        "A training server reports a full /var partition, but the root partition has space. Inspect the /var mount and determine whether logs, cache, or application data account for the growth. Follow retention policy and never remove unknown application state.",
        "Package repository · dependency · mount · disk usage",
        [
          "Check /var as a mounted filesystem and correlate usage with directories",
          "Delete every file in /var",
          "Assume free space on / means /var cannot be full",
        ],
        "Distinct mount points have independent capacity. Directory measurements identify likely consumers on the relevant filesystem.",
      ],
      {
        prompt: "What is an appropriate first check if only /var reports full?",
        code: {
          language: "bash",
          value: "df -h /var\ndu -h -d 1 /var 2>/dev/null",
        },
      },
    ),
  ],
  security: [
    lesson(
      [
        "security-integrity",
        "Distinguish encryption, hashing, and signatures",
        "Cryptography",
        "Encryption protects confidentiality when keys and algorithms are managed appropriately. A hash produces a fixed-length digest and helps detect changes when compared with a trusted reference. A digital signature uses a private key to bind data to the signer, subject to verifying the public key’s identity and trust chain.",
        "A vendor posts a software artifact and a signed digest. Obtain a trusted verification key, verify the digest signature, then compare a freshly computed digest for the downloaded file. A digest received from the same untrusted channel alone offers weak provenance.",
        "Confidentiality · digest · signature · trust chain",
        [
          "Verify the signature using a trusted public key and compare the digest",
          "Encrypt the download and assume it is authentic",
          "Accept any digest shown beside the file",
        ],
        "A verified signature gives the digest provenance, and the file comparison checks integrity.",
      ],
      {
        prompt:
          "How can a recipient validate both the origin of a published digest and the downloaded file’s integrity?",
      },
    ),
    lesson(
      [
        "security-segmentation",
        "Use segmentation and logs to limit incident scope",
        "Defensive controls",
        "Network segmentation limits communication between groups according to the allowed flows. Maintain explicit dependencies and verify both allowed service reachability and expected denials. Security monitoring correlates timestamps and identity across relevant sources. Zero trust places continuous policy decisions around resources and identities.",
        "A lab guest network must access DNS and internet routing while remaining isolated from administration hosts. Document the permitted flows and verify approved DNS succeeds and a connection to a management address is denied.",
        "Segmentation · allowlist · log correlation · zero trust",
        [
          "Test each permitted and denied case from the intended segment",
          "Test only an allowed request",
          "Allow guest access to the management subnet for convenience",
        ],
        "Positive and negative checks verify the policy still supports intended services while restricting unapproved reachability.",
      ],
      {
        prompt:
          "What evidence demonstrates a segmentation rule works as intended?",
      },
    ),
    lesson(
      [
        "security-patching",
        "Prioritize remediation using exposure and impact",
        "Risk management",
        "A vulnerability inventory connects findings to actual assets, installed versions, and owners. Prioritize by exposure, business impact, and credible exploitation evidence as well as a severity base score. A patch or compensating control is effective only when verified against the deployed configuration.",
        "Two systems are affected by the same advisory. One is internet-facing and supports a critical service; the other is an isolated practice VM. Plan the faster mitigation for the exposed service while following the organization’s approved change process.",
        "Asset inventory · exposure · compensating control · verification",
        [
          "Consider real exposure, business consequence, and available mitigation",
          "Sort solely by the name of the product",
          "Apply updates and skip version verification",
        ],
        "The practical risk depends on whether relevant conditions exist and what service or data is affected.",
      ],
      {
        prompt:
          "What should influence the order in which two affected systems are remediated?",
      },
    ),
  ],
};
