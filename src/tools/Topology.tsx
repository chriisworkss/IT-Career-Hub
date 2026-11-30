import { useState } from "react";
import {
  addEdge,
  Background,
  Controls,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { dataSchemas, repo, type Data } from "../database/db";
import { useRows } from "../database/hooks";
import { download, message } from "../components/ui";
const devices = [
  "Router",
  "Switch",
  "Firewall",
  "Access point",
  "Server",
  "Desktop",
  "Laptop",
  "Printer",
  "Internet cloud",
];
type DeviceNode = Node<Data<"topologies">["nodes"][number]["data"]>;
function labelNode(node: DeviceNode) {
  const { label, device, ip, vlan } = node.data;
  return {
    ...node,
    data: {
      ...node.data,
      label:
        label.split("\n")[0] +
        ("\n" +
          [device, ip, vlan ? "VLAN " + vlan : ""].filter(Boolean).join(" · ")),
    },
  };
}
export default function Topology() {
  const [nodes, setNodes, onNodesChange] = useNodesState<DeviceNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [name, setName] = useState("My topology"),
    [device, setDevice] = useState("Router"),
    [selected, setSelected] = useState(""),
    [status, setStatus] = useState(""),
    [savedId, setSavedId] = useState("");
  const [source, setSource] = useState(""),
    [target, setTarget] = useState("");
  const saved = useRows("topologies");
  const current = nodes.find((node) => node.id === selected);
  const snapshot = () =>
    dataSchemas.topologies.parse({ name: name.trim(), nodes, edges });
  const connect = (connection: Connection) =>
    setEdges((prior) => addEdge(connection, prior));
  const exportImage = () => {
    if (!nodes.length) return;
    const escape = (value: string) =>
      value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;");
    const xmin = Math.min(...nodes.map((node) => node.position.x)) - 28;
    const ymin = Math.min(...nodes.map((node) => node.position.y)) - 28;
    const width =
      Math.max(...nodes.map((node) => node.position.x)) + 195 - xmin;
    const height =
      Math.max(...nodes.map((node) => node.position.y)) + 105 - ymin;
    const lines = edges.flatMap((edge) => {
      const a = nodes.find((node) => node.id === edge.source),
        b = nodes.find((node) => node.id === edge.target);
      return a && b
        ? [
            '<line x1="' +
              (a.position.x + 81) +
              '" y1="' +
              (a.position.y + 36) +
              '" x2="' +
              (b.position.x + 81) +
              '" y2="' +
              (b.position.y + 36) +
              '" stroke="#5e769a" stroke-width="2"/>',
          ]
        : [];
    });
    const boxes = nodes.map(({ position: { x, y }, data }) => {
      const detail = [
        data.device,
        data.ip,
        data.vlan ? "VLAN " + data.vlan : "",
      ]
        .filter(Boolean)
        .join(" · ");
      return (
        '<g transform="translate(' +
        x +
        " " +
        y +
        ')"><rect width="162" height="72" rx="9" fill="#fff" stroke="#3b82f6"/><text x="12" y="23" font-weight="bold">' +
        escape(data.label.slice(0, 19)) +
        '</text><text x="12" y="43" font-size="11">' +
        escape(detail.slice(0, 25)) +
        '</text><text x="12" y="59" font-size="11">' +
        escape(detail.slice(25, 50)) +
        "</text></g>"
      );
    });
    download(
      "network-topology.svg",
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
        [xmin, ymin, width, height].join(" ") +
        '"><title>' +
        escape(name) +
        '</title><rect x="' +
        xmin +
        '" y="' +
        ymin +
        '" width="' +
        width +
        '" height="' +
        height +
        '" fill="#f2f7ff"/><g font-family="sans-serif" font-size="14" fill="#14213a">' +
        lines.join("") +
        boxes.join("") +
        "</g></svg>",
      "image/svg+xml",
    );
  };
  const load = (value: unknown, id = "") => {
    try {
      const parsed = dataSchemas.topologies.parse(value);
      setName(parsed.name);
      setNodes(parsed.nodes);
      setEdges(parsed.edges);
      setSelected("");
      setSavedId(id);
      setStatus("Topology loaded.");
    } catch (error) {
      setStatus(message(error));
    }
  };
  const save = () => {
    try {
      const data = snapshot();
      if (!data.name) throw new Error("Give the topology a name.");
      const id = savedId || crypto.randomUUID();
      void repo("topologies")
        .put(id, data)
        .then(
          () => {
            setSavedId(id);
            setStatus("Topology saved.");
          },
          (error) => setStatus(message(error)),
        );
    } catch (error) {
      setStatus(message(error));
    }
  };
  const field = (key: "label" | "ip" | "vlan", value: string) =>
    setNodes((prior) =>
      prior.map((node) =>
        node.id === selected
          ? { ...node, data: { ...node.data, [key]: value } }
          : node,
      ),
    );
  const addDevice = () => {
    const id = crypto.randomUUID();
    setNodes((prior) => [
      ...prior,
      {
        id,
        position: {
          x: 35 + (prior.length % 4) * 175,
          y: 35 + Math.floor(prior.length / 4) * 95,
        },
        data: { label: device, device, ip: "", vlan: "" },
      },
    ]);
    setSelected(id);
  };
  return (
    <section className="panel">
      <p>
        Drag devices to arrange the drawing. Drag between handles to connect.
        The diagram records labels and connections for study.
      </p>
      <div className="form-grid">
        <label>
          Topology name
          <input
            value={name}
            maxLength={120}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <label>
          Device type
          <select
            value={device}
            onChange={(event) => setDevice(event.target.value)}
          >
            {devices.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="actions">
        <button onClick={addDevice} disabled={nodes.length >= 200}>
          Add device
        </button>
        <button className="secondary" onClick={save}>
          Save topology
        </button>
        <button
          className="secondary"
          onClick={() => {
            try {
              download("topology.json", JSON.stringify(snapshot(), null, 2));
            } catch (error) {
              setStatus(message(error));
            }
          }}
        >
          Export JSON
        </button>
        <button
          className="secondary"
          disabled={!nodes.length}
          onClick={exportImage}
        >
          Export SVG image
        </button>
        <button
          className="secondary"
          onClick={() => {
            setNodes([]);
            setEdges([]);
            setName("My topology");
            setSavedId("");
            setSelected("");
            setSource("");
            setTarget("");
            setStatus("New unsaved topology.");
          }}
        >
          New topology
        </button>
      </div>
      <div className="topology-canvas">
        <ReactFlow
          nodes={nodes.map(labelNode)}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={connect}
          onNodeClick={(_, node) => setSelected(node.id)}
          onPaneClick={() => setSelected("")}
          deleteKeyCode={null}
          colorMode={
            document.documentElement.dataset.theme === "dark" ? "dark" : "light"
          }
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>
      {nodes.length >= 2 && (
        <fieldset>
          <legend>Connect devices by name</legend>
          <div className="form-grid">
            <label>
              From
              <select
                value={nodes.some((node) => node.id === source) ? source : ""}
                onChange={(event) => setSource(event.target.value)}
              >
                <option value="">Choose device</option>
                {nodes.map((node) => (
                  <option value={node.id} key={node.id}>
                    {node.data.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              To
              <select
                value={nodes.some((node) => node.id === target) ? target : ""}
                onChange={(event) => setTarget(event.target.value)}
              >
                <option value="">Choose device</option>
                {nodes.map((node) => (
                  <option value={node.id} key={node.id}>
                    {node.data.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            className="secondary"
            disabled={
              source === target ||
              !nodes.some((node) => node.id === source) ||
              !nodes.some((node) => node.id === target) ||
              edges.some(
                (edge) => edge.source === source && edge.target === target,
              )
            }
            onClick={() =>
              connect({
                source,
                target,
                sourceHandle: null,
                targetHandle: null,
              })
            }
          >
            Connect devices
          </button>
        </fieldset>
      )}
      <label>
        Device to edit
        <select
          value={current?.id ?? ""}
          onChange={(event) => setSelected(event.target.value)}
        >
          <option value="">Select a device</option>
          {nodes.map((node) => (
            <option value={node.id} key={node.id}>
              {node.data.label}
            </option>
          ))}
        </select>
      </label>
      {current && (
        <div className="form-grid">
          <label>
            Label
            <input
              value={current.data.label}
              maxLength={100}
              onChange={(event) => field("label", event.target.value)}
            />
          </label>
          <label>
            IP annotation
            <input
              value={current.data.ip}
              maxLength={100}
              onChange={(event) => field("ip", event.target.value)}
            />
          </label>
          <label>
            VLAN annotation
            <input
              value={current.data.vlan}
              maxLength={80}
              onChange={(event) => field("vlan", event.target.value)}
            />
          </label>
          <button
            className="secondary"
            onClick={() => {
              setNodes((prior) => prior.filter((node) => node.id !== selected));
              setEdges((prior) =>
                prior.filter(
                  (edge) =>
                    edge.source !== selected && edge.target !== selected,
                ),
              );
              setSelected("");
            }}
          >
            Remove device
          </button>
        </div>
      )}
      {!!edges.length && (
        <ul>
          {edges.map((edge) => (
            <li key={edge.id}>
              {nodes.find((node) => node.id === edge.source)?.data.label} ↔{" "}
              {nodes.find((node) => node.id === edge.target)?.data.label}{" "}
              <button
                className="secondary"
                onClick={() =>
                  setEdges((prior) =>
                    prior.filter((item) => item.id !== edge.id),
                  )
                }
              >
                Remove connection
              </button>
            </li>
          ))}
        </ul>
      )}
      <label>
        Import topology JSON
        <input
          type="file"
          accept=".json,application/json"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            if (file.size > 1_000_000) {
              setStatus("Choose a JSON file smaller than 1 MB.");
              return;
            }
            void file.text().then(
              (text) => {
                try {
                  load(JSON.parse(text));
                } catch (error) {
                  setStatus(message(error));
                }
              },
              (error) => setStatus(message(error)),
            );
          }}
        />
      </label>
      {!!saved.length && (
        <div>
          <h2>Saved topologies</h2>
          <div className="actions">
            {saved.map(({ id, data }) => (
              <button
                className="secondary"
                key={id}
                onClick={() => load(data, id)}
              >
                {data.name}
              </button>
            ))}
          </div>
        </div>
      )}
      {status && <p role="status">{status}</p>}
    </section>
  );
}
