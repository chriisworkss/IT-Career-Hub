import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Network, Terminal, Wrench } from "lucide-react";
import { toolList, references } from "../content/tools";
import {
  convertNumber,
  ipv6,
  storageBytes,
  storageUnits,
  subnet,
  transferTime,
  vlsm,
  type StorageUnit,
} from "../algorithms/network";
import {
  base64Decode,
  base64Encode,
  numericInput,
  passwordAdvice,
} from "../algorithms/utilities";
import { Empty, Heading, download, message } from "../components/ui";
const Sql = lazy(() => import("../tools/Sql"));
const Topology = lazy(() => import("../tools/Topology"));
const sizes = Object.keys(storageUnits) as StorageUnit[];
const defaults: Record<string, string> = {
  ipv4: "192.0.2.77/26",
  ipv6: "2001:db8::42/64",
  vlsm: "192.0.2.0/24",
  number: "110101",
  storage: "1",
  transfer: "500",
  json: '{"course":"Networking","offline":true}',
  base64: "Learn. Practice. Succeed.",
  regex: "\\bVLAN\\s+(\\d+)",
};

function Reference({ id }: { id: string }) {
  const [query] = useSearchParams();
  const [draft, setDraft] = useState<{ query: string; value: string }>();
  const initial = query.get("q") ?? "";
  const filter = draft?.query === initial ? draft.value : initial;
  const item = references[id];
  const rows = item.rows.filter((row) =>
    row.join(" ").toLowerCase().includes(filter.toLowerCase().trim()),
  );
  return (
    <div className="panel">
      <label>
        Filter reference
        <input
          value={filter}
          onChange={(event) =>
            setDraft({ query: initial, value: event.target.value })
          }
        />
      </label>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {item.columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([key, kind, detail]) => (
              <tr key={key}>
                <th scope="row">
                  <code>{key}</code>
                </th>
                <td>{kind}</td>
                <td>{detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && <p role="status">No entries match your filter.</p>}
      <p>
        <a href={item.source} rel="noreferrer">
          Official reference
        </a>
      </p>
    </div>
  );
}
function Exercise() {
  const [difficulty, setDifficulty] = useState("Foundation"),
    [answer, setAnswer] = useState(""),
    [seed, setSeed] = useState(() => Math.floor(Math.random() * 192) + 32),
    [result, setResult] = useState("");
  const promptPrefix = 24 + (seed % 6);
  const address = "192.0.2." + seed + "/" + promptPrefix;
  const hosts = (seed % 57) + 6;
  const expected =
    difficulty === "Foundation"
      ? subnet(address).network
      : String(32 - Math.ceil(Math.log2(hosts + 2)));
  return (
    <form
      className="panel"
      onSubmit={(event) => {
        event.preventDefault();
        const clean = answer.trim().replace(/^\//, "");
        setResult(
          (clean === expected ? "Correct. " : "Expected " + expected + ". ") +
            (difficulty === "Foundation"
              ? "The block has " +
                subnet(address).total +
                " addresses. Round the address down to the beginning of its block."
              : "Add two reserved addresses, round to the next power of two, then subtract the host-bit count from 32."),
        );
      }}
    >
      <label>
        Difficulty
        <select
          value={difficulty}
          onChange={(event) => {
            setDifficulty(event.target.value);
            setAnswer("");
            setResult("");
          }}
        >
          <option>Foundation</option>
          <option>Intermediate</option>
        </select>
      </label>
      <p>
        {difficulty === "Foundation"
          ? "Find the network address for " + address
          : "Find the longest conventional IPv4 prefix with at least " +
            hosts +
            " usable host addresses."}
      </p>
      <label>
        Your answer
        <input
          required
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
        />
      </label>
      <div className="actions">
        <button>Check answer</button>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setSeed(
              (value) =>
                ((value - 32 + Math.floor(Math.random() * 191) + 1) % 192) + 32,
            );
            setAnswer("");
            setResult("");
          }}
        >
          New exercise
        </button>
      </div>
      {result && (
        <p role="status" className="callout">
          {result}
        </p>
      )}
    </form>
  );
}
function Utility({ id }: { id: string }) {
  const [input, setInput] = useState(defaults[id] ?? ""),
    [extra, setExtra] = useState(
      id === "vlsm"
        ? "Support, 60\nEngineering, 27\nOperations, 12"
        : id === "regex"
          ? "VLAN 10 Staff\nVLAN 20 Guest"
          : id === "transfer"
            ? "100"
            : "",
    ),
    [unit, setUnit] = useState(
      id === "storage" ? "MiB" : id === "transfer" ? "MB" : "2",
    ),
    [overhead, setOverhead] = useState("10"),
    [target, setTarget] = useState("MB"),
    [mode, setMode] = useState(id === "json" ? "Format" : "Encode"),
    [flags, setFlags] = useState("i"),
    [result, setResult] = useState<unknown>(),
    [status, setStatus] = useState("");
  const worker = useRef<Worker | null>(null),
    timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    worker.current?.terminate();
    worker.current = null;
    if (timeout.current) clearTimeout(timeout.current);
  };
  useEffect(() => stop, []);
  function calculate(event: FormEvent) {
    event.preventDefault();
    setStatus("");
    setResult(undefined);
    try {
      if (id === "ipv4") {
        const {
          network,
          broadcast,
          mask,
          wildcard,
          prefix,
          first,
          last,
          total,
          usable,
          binary,
          range,
          note,
        } = subnet(input);
        setResult({
          Network: network,
          Broadcast: broadcast,
          Mask: mask,
          Wildcard: wildcard,
          Prefix: "/" + prefix,
          "First usable": first,
          "Last usable": last,
          "Total addresses": total,
          "Usable addresses": usable,
          Binary: binary,
          Range: range,
          Interpretation: note,
        });
      }
      if (id === "vlsm")
        setResult(
          vlsm(
            input,
            extra
              .split(/\r?\n/)
              .filter((line) => line.trim())
              .map((line) => {
                const items = line.split(",");
                if (items.length !== 2)
                  throw new Error(
                    "Enter one department and host count per line, separated by a comma.",
                  );
                return { name: items[0].trim(), hosts: numericInput(items[1]) };
              }),
          ),
        );
      if (id === "ipv6") setResult(ipv6(input));
      if (id === "number")
        setResult(convertNumber(input, Number(unit) as 2 | 8 | 10 | 16));
      if (id === "storage")
        setResult({
          Bytes: storageBytes(numericInput(input), unit as StorageUnit),
          Converted:
            (
              storageBytes(numericInput(input), unit as StorageUnit) /
              storageUnits[target as StorageUnit]
            ).toPrecision(12) +
            " " +
            target,
        });
      if (id === "transfer") {
        const seconds = transferTime(
          storageBytes(numericInput(input), unit as StorageUnit),
          numericInput(extra),
          numericInput(overhead),
        );
        setResult({
          Seconds: seconds.toPrecision(6),
          Minutes: (seconds / 60).toPrecision(6),
          "Effective Mbps": (
            numericInput(extra) *
            (1 - numericInput(overhead) / 100)
          ).toPrecision(6),
        });
      }
      if (id === "json")
        setResult(
          JSON.stringify(JSON.parse(input), null, mode === "Format" ? 2 : 0),
        );
      if (id === "base64")
        setResult(
          mode === "Encode" ? base64Encode(input) : base64Decode(input),
        );
      if (id === "regex") {
        stop();
        worker.current = new Worker(
          new URL("../workers/regex.ts", import.meta.url),
          { type: "module" },
        );
        worker.current.onmessage = ({ data }) => {
          stop();
          if (data.error) setStatus(data.error);
          else
            setResult(
              data.matches.length
                ? JSON.stringify(data.matches, null, 2)
                : "No matches.",
            );
        };
        worker.current.onerror = () => {
          stop();
          setStatus("The regex worker could not start.");
        };
        timeout.current = setTimeout(() => {
          stop();
          setStatus(
            "The expression took too long. Simplify the pattern or shorten the sample text.",
          );
        }, 900);
        worker.current.postMessage({ pattern: input, flags, text: extra });
      }
    } catch (error) {
      setStatus(message(error));
    }
  }
  if (id === "password")
    return (
      <div className="panel">
        <label>
          Example password
          <input
            type="password"
            autoComplete="off"
            maxLength={256}
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
        </label>
        <p role="status">
          {input
            ? passwordAdvice(input)
            : "Try an invented phrase. Input is evaluated only in memory and discarded when you leave."}
        </p>
        <p>
          Use a unique password or passphrase for each account. A password
          manager can generate and store random passwords locally or through a
          trusted service.
        </p>
      </div>
    );
  const options = id === "number" ? ["2", "8", "10", "16"] : sizes;
  const vlsmResult =
    id === "vlsm" && result ? (result as ReturnType<typeof vlsm>) : null;
  return (
    <form className="panel" onSubmit={calculate}>
      {["json", "base64"].includes(id) ? (
        <label>
          {id === "json" ? "JSON input" : "Input text"}
          <textarea
            rows={7}
            value={input}
            maxLength={100000}
            onChange={(event) => setInput(event.target.value)}
          />
        </label>
      ) : (
        <label>
          {
            (
              {
                ipv4: "IPv4 address and prefix",
                ipv6: "IPv6 address and optional prefix",
                vlsm: "Base CIDR block",
                number: "Integer",
                storage: "Size",
                transfer: "File size",
                regex: "Regular expression",
              } as Record<string, string>
            )[id]
          }
          <input
            required={id !== "regex"}
            value={input}
            maxLength={id === "regex" ? 256 : 512}
            onChange={(event) => setInput(event.target.value)}
          />
        </label>
      )}
      {["number", "storage", "transfer"].includes(id) && (
        <label>
          {id === "number" ? "Input base" : "Input unit"}
          <select
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
          >
            {options.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      )}
      {id === "storage" && (
        <label>
          Output unit
          <select
            value={target}
            onChange={(event) => setTarget(event.target.value)}
          >
            {sizes.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      )}
      {id === "transfer" && (
        <div className="form-grid">
          <label>
            Link bandwidth (Mbps)
            <input
              type="number"
              step="any"
              required
              value={extra}
              onChange={(event) => setExtra(event.target.value)}
            />
          </label>
          <label>
            Overhead (%)
            <input
              type="number"
              step="any"
              required
              value={overhead}
              onChange={(event) => setOverhead(event.target.value)}
            />
          </label>
        </div>
      )}
      {id === "vlsm" && (
        <label>
          Departments, one name and host count per line
          <textarea
            value={extra}
            maxLength={7000}
            onChange={(event) => setExtra(event.target.value)}
          />
        </label>
      )}
      {id === "regex" && (
        <>
          <label>
            Flags
            <input
              value={flags}
              maxLength={8}
              onChange={(event) => setFlags(event.target.value)}
            />
          </label>
          <label>
            Sample text
            <textarea
              value={extra}
              maxLength={20000}
              onChange={(event) => setExtra(event.target.value)}
            />
          </label>
        </>
      )}
      {["json", "base64"].includes(id) && (
        <label>
          Operation
          <select
            value={mode}
            onChange={(event) => setMode(event.target.value)}
          >
            {(id === "json" ? ["Format", "Minify"] : ["Encode", "Decode"]).map(
              (value) => (
                <option key={value}>{value}</option>
              ),
            )}
          </select>
        </label>
      )}
      {id === "base64" && (
        <p>Base64 is reversible encoding. It provides no secrecy.</p>
      )}
      <button>
        {["json", "base64", "regex"].includes(id) ? "Run" : "Calculate"}
      </button>
      {status && (
        <p role="status" className="callout">
          {status}
        </p>
      )}
      {vlsmResult ? (
        <div>
          <h2>Allocations</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Department</th>
                  <th>CIDR</th>
                  <th>Hosts</th>
                  <th>Usable range</th>
                </tr>
              </thead>
              <tbody>
                {vlsmResult.allocations.map((row, index) => (
                  <tr key={index}>
                    <td>{row.name}</td>
                    <td>
                      {row.network}/{row.prefix}
                    </td>
                    <td>
                      {row.hosts} requested · {row.usable} available
                    </td>
                    <td>
                      {row.first} – {row.last}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>{vlsmResult.unused} addresses remain unallocated.</p>
        </div>
      ) : (
        result !== undefined &&
        (typeof result === "string" ? (
          <div>
            <h2>Result</h2>
            <pre className="output">{result}</pre>
            <div className="actions">
              <button
                type="button"
                className="secondary"
                onClick={() =>
                  void navigator.clipboard.writeText(result).then(
                    () => setStatus("Result copied."),
                    () => setStatus("Clipboard access unavailable."),
                  )
                }
              >
                Copy result
              </button>
              {id === "json" && (
                <button
                  type="button"
                  className="secondary"
                  onClick={() => download("formatted.json", result)}
                >
                  Download JSON
                </button>
              )}
            </div>
          </div>
        ) : (
          <dl className="results">
            {Object.entries(result as Record<string, string | number>).map(
              ([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{String(value)}</dd>
                </div>
              ),
            )}
          </dl>
        ))
      )}
    </form>
  );
}
export default function Toolkit() {
  const { tool } = useParams();
  const item = toolList.find((item) => item.id === tool);
  if (tool && !item)
    return (
      <Empty
        title="Tool unavailable"
        detail="Choose an item from the toolkit."
        to="/tools"
        action="Open toolkit"
      />
    );
  if (item)
    return (
      <>
        <Heading title={item.title} description={item.description}>
          <Link className="button secondary" to="/tools">
            All tools
          </Link>
        </Heading>
        <Suspense fallback={<p role="status">Loading tool…</p>}>
          {item.id === "sql" ? (
            <Sql />
          ) : item.id === "topology" ? (
            <Topology />
          ) : item.id === "subnet-practice" ? (
            <Exercise />
          ) : references[item.id] ? (
            <Reference id={item.id} />
          ) : (
            <Utility key={item.id} id={item.id} />
          )}
        </Suspense>
      </>
    );
  return (
    <>
      <Heading
        title="IT toolkit"
        description="Local calculators, references, and workspaces for day-to-day IT practice."
      />
      <div className="card-grid">
        {toolList.map((item) => (
          <Link
            className="panel link-panel"
            key={item.id}
            to={"/tools/" + item.id}
          >
            <span
              className={
                "glyph " +
                (item.group === "Networking"
                  ? "blue"
                  : item.group === "Workspaces"
                    ? "teal"
                    : "violet")
              }
            >
              {item.group === "Networking" ? (
                <Network size={21} />
              ) : item.group === "Workspaces" ? (
                <Terminal size={21} />
              ) : (
                <Wrench size={21} />
              )}
            </span>
            <small>{item.group}</small>
            <h2>{item.title}</h2>
            <p>{item.description}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
