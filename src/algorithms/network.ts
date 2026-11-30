export function ipv4ToNumber(input: string) {
  const parts = input.trim().split(".");
  if (
    parts.length !== 4 ||
    parts.some((part) => !/^(0|[1-9]\d{0,2})$/.test(part) || Number(part) > 255)
  ) {
    throw new Error(
      "Enter four IPv4 octets between 0 and 255, without leading zeros.",
    );
  }
  return parts.reduce((address, part) => address * 256 + Number(part), 0);
}

export function numberToIpv4(address: number) {
  return [24, 16, 8, 0].map((offset) => (address >>> offset) & 255).join(".");
}

function splitPrefix(input: string, width: number): [string, number] {
  const match = /^([^/]+)\/(0|[1-9]\d{0,2})$/.exec(input.trim());
  if (!match || Number(match[2]) > width)
    throw new Error("Enter an address and a prefix from /0 to /" + width + ".");
  return [match[1], Number(match[2])];
}

export function subnet(input: string) {
  const [address, prefix] = splitPrefix(input, 32);
  const value = ipv4ToNumber(address);
  const total = 2 ** (32 - prefix);
  const start = Math.floor(value / total) * total;
  const end = start + total - 1;
  const reserved = prefix < 31 ? 1 : 0;
  return {
    prefix,
    start,
    end,
    total,
    usable: total - reserved * 2,
    network: numberToIpv4(start),
    broadcast: prefix < 31 ? numberToIpv4(end) : "None",
    mask: numberToIpv4(2 ** 32 - total),
    wildcard: numberToIpv4(total - 1),
    first: numberToIpv4(start + reserved),
    last: numberToIpv4(end - reserved),
    range: numberToIpv4(start) + " – " + numberToIpv4(end),
    binary: address
      .split(".")
      .map((part) => Number(part).toString(2).padStart(8, "0"))
      .join("."),
    note:
      prefix === 31
        ? "Both addresses may be used on an RFC 3021 point-to-point link."
        : prefix === 32
          ? "A /32 identifies one host address or host route."
          : prefix === 0
            ? "A /0 spans IPv4. This arithmetic range includes special-purpose addresses."
            : "The first and last addresses of the block are reserved for the network and directed broadcast.",
  };
}

export function vlsm(
  pool: string,
  requests: { name: string; hosts: number }[],
) {
  const block = subnet(pool);
  if (
    !requests.length ||
    requests.some(
      ({ name, hosts }) =>
        !name.trim() ||
        !Number.isSafeInteger(hosts) ||
        hosts < 1 ||
        hosts > 2 ** 32 - 2,
    )
  ) {
    throw new Error(
      "Provide a name and a positive integer host count for every department.",
    );
  }
  let cursor = block.start;
  const allocations = [...requests]
    .sort((a, b) => b.hosts - a.hosts)
    .map(({ name, hosts }) => {
      const hostBits = Math.ceil(Math.log2(hosts + 2));
      const size = 2 ** hostBits;
      cursor = Math.ceil(cursor / size) * size;
      if (cursor + size - 1 > block.end)
        throw new Error("The base network cannot fit " + name + ".");
      const allocation = subnet(numberToIpv4(cursor) + "/" + (32 - hostBits));
      cursor += size;
      return { name, hosts, ...allocation };
    });
  return { allocations, unused: block.end - cursor + 1 };
}

function compress(parts: string[]) {
  let bestStart = -1;
  let bestLength = 1;
  for (let start = 0; start < parts.length; ) {
    if (parts[start] !== "0") {
      start++;
      continue;
    }
    let end = start;
    while (parts[end] === "0") end++;
    if (end - start > bestLength) {
      bestStart = start;
      bestLength = end - start;
    }
    start = end;
  }
  if (bestStart < 0) return parts.join(":");
  return (
    parts.slice(0, bestStart).join(":") +
    "::" +
    parts.slice(bestStart + bestLength).join(":")
  );
}

export function ipv6(input: string) {
  const [rawAddress, prefix] = splitPrefix(
    input.includes("/") ? input : input.trim() + "/128",
    128,
  );
  let address = rawAddress;
  const ipv4Tail = address.split(":").at(-1) ?? "";
  if (ipv4Tail.includes(".")) {
    const tail = ipv4ToNumber(ipv4Tail);
    address =
      address.slice(0, -ipv4Tail.length) +
      (tail >>> 16).toString(16) +
      ":" +
      (tail & 65535).toString(16);
  }
  const segments = address.toLowerCase().split("::");
  const left = segments[0] ? segments[0].split(":") : [];
  const right = segments[1] ? segments[1].split(":") : [];
  const gap = 8 - left.length - right.length;
  if (
    segments.length > 2 ||
    (segments.length === 1 ? gap !== 0 : gap < 1) ||
    [...left, ...right].some((part) => !/^[0-9a-f]{1,4}$/.test(part))
  ) {
    throw new Error("Enter a valid IPv6 address, for example 2001:db8::42/64.");
  }
  const parts = [...left, ...Array<string>(gap).fill("0"), ...right].map(
    (part) => parseInt(part, 16).toString(16),
  );
  const expanded = parts.map((part) => part.padStart(4, "0")).join(":");
  const value = BigInt("0x" + expanded.replaceAll(":", ""));
  const shift = BigInt(128 - prefix);
  const network = ((value >> shift) << shift)
    .toString(16)
    .padStart(32, "0")
    .match(/.{4}/g)!
    .map((part) => parseInt(part, 16).toString(16));
  const first = parseInt(parts[0], 16);
  const type =
    value === 0n
      ? "Unspecified"
      : value === 1n
        ? "Loopback"
        : value >> 32n === 65535n
          ? "IPv4-mapped"
          : (first & 0xff00) === 0xff00
            ? "Multicast"
            : (first & 0xffc0) === 0xfe80
              ? "Link-local"
              : (first & 0xfe00) === 0xfc00
                ? "Unique local"
                : (first & 0xe000) === 0x2000
                  ? "Global unicast space"
                  : "Other";
  return {
    expanded,
    compressed:
      type === "IPv4-mapped"
        ? "::ffff:" + numberToIpv4(Number(value & 0xffffffffn))
        : compress(parts),
    network: compress(network) + "/" + prefix,
    type,
    binary: value.toString(2).padStart(128, "0"),
  };
}

export function convertNumber(input: string, base: 2 | 8 | 10 | 16) {
  const pattern = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^\d+$/,
    16: /^[\da-f]+$/i,
  };
  const value = input.trim();
  const digits = value.replace(/^-/, "");
  if (digits.length > 512 || !pattern[base].test(digits))
    throw new Error("Enter up to 512 digits valid for the selected base.");
  const n =
    BigInt({ 2: "0b", 8: "0o", 10: "", 16: "0x" }[base] + digits) *
    (value.startsWith("-") ? -1n : 1n);
  return {
    Binary: n.toString(2),
    Octal: n.toString(8),
    Decimal: n.toString(10),
    Hexadecimal: n.toString(16).toUpperCase(),
  };
}

export const storageUnits = {
  B: 1,
  KB: 1e3,
  KiB: 1024,
  MB: 1e6,
  MiB: 1024 ** 2,
  GB: 1e9,
  GiB: 1024 ** 3,
  TB: 1e12,
  TiB: 1024 ** 4,
};
export type StorageUnit = keyof typeof storageUnits;

export function storageBytes(value: number, unit: StorageUnit) {
  const bytes = value * storageUnits[unit];
  if (!Number.isFinite(bytes) || value < 0)
    throw new Error("Enter a nonnegative size in a supported unit.");
  return bytes;
}

export function transferTime(bytes: number, mbps: number, overhead: number) {
  if (
    ![bytes, mbps, overhead].every(Number.isFinite) ||
    bytes < 0 ||
    mbps <= 0 ||
    overhead < 0 ||
    overhead >= 100
  ) {
    throw new Error(
      "Use a positive bandwidth and overhead from 0% to less than 100%.",
    );
  }
  const seconds = bytes / (((mbps * 1e6) / 8) * (1 - overhead / 100));
  if (!Number.isFinite(seconds))
    throw new Error("The estimate exceeds the numeric range.");
  return seconds;
}
