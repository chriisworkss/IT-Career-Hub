import { coreCourses, type Course, type Lesson } from "./catalog";
import { additionalCourses } from "./modules";
import { networkExtensions } from "./extended-network";
import { systemsExtensions } from "./extended-systems";
import { developmentExtensions } from "./extended-development";
import { practiceExtensions } from "./extended-practice";
import { exercises, recallPrompts } from "./recall";
import type { Question } from "../algorithms/exams";

export { blueprint } from "./catalog";
export const courses: Course[] = [...coreCourses, ...additionalCourses].map(
  (course) => ({
    ...course,
    lessons: [
      ...course.lessons,
      ...(networkExtensions[course.id] ?? []),
      ...(systemsExtensions[course.id] ?? []),
      ...(developmentExtensions[course.id] ?? []),
      ...(practiceExtensions[course.id] ?? []),
    ],
  }),
);
export const lessonIndex = courses.flatMap((course) =>
  course.lessons.map((lesson) => ({ course, lesson })),
);
export const lessonLink = (course: Course, lesson: Lesson) =>
  "/courses/" + course.id + "/" + lesson.id;
export const questions: Question[] = lessonIndex.map(({ course, lesson }) => ({
  id: "q-" + lesson.id,
  lesson: lesson.id,
  subject: course.id,
  topic: lesson.topic,
  difficulty: course.difficulty,
  kind: "single",
  prompt: lesson.prompt,
  choices: lesson.choices,
  answer: lesson.choices[0],
  explanation: lesson.why,
  source: lesson.source ?? course.source,
}));
questions.push(
  {
    id: "q-ipv4-size",
    lesson: "ipv4-subnetting",
    subject: "networking",
    topic: "Addressing",
    difficulty: "Foundation",
    kind: "numeric",
    prompt: "How many total addresses are in an IPv4 /27 block?",
    answer: "32",
    explanation:
      "32 − 27 leaves 5 host bits, so the block contains 2⁵ = 32 addresses.",
    source: "https://www.rfc-editor.org/rfc/rfc4632",
  },
  {
    id: "q-resolver-fill",
    lesson: "network-services",
    subject: "networking",
    topic: "IP services",
    difficulty: "Foundation",
    kind: "fill",
    prompt: "Name the protocol that returns A and AAAA records.",
    answer: "DNS",
    explanation:
      "The Domain Name System serves typed records. A is IPv4 and AAAA is IPv6.",
    source: "https://www.rfc-editor.org/rfc/rfc1035",
  },
  {
    id: "q-arp-true",
    lesson: "ethernet-arp",
    subject: "networking",
    topic: "Network access",
    difficulty: "Foundation",
    kind: "boolean",
    prompt:
      "An Ethernet switch learns the source MAC address of an incoming frame.",
    choices: ["True", "False"],
    answer: "True",
    explanation:
      "Learning the source MAC and its ingress port allows future frames to reach that source port.",
    source: "https://www.rfc-editor.org/rfc/rfc1122",
  },
  {
    id: "q-net-model-match",
    lesson: "network-models",
    subject: "networking",
    topic: "Network models",
    difficulty: "Foundation",
    kind: "matching",
    prompt: "Match each network component or identifier to its role.",
    pairs: ["Ethernet MAC address", "IP address", "TCP port"],
    choices: [
      "Link-layer endpoint",
      "Network-layer endpoint",
      "Transport-layer endpoint",
    ],
    answer: {
      "Ethernet MAC address": "Link-layer endpoint",
      "IP address": "Network-layer endpoint",
      "TCP port": "Transport-layer endpoint",
    },
    explanation: "MAC, IP, and TCP port identify endpoints at distinct layers.",
    source: "https://www.rfc-editor.org/rfc/rfc1122",
  },
  {
    id: "q-ios-observe",
    lesson: "ccna-vlans",
    subject: "ccna",
    topic: "Network access",
    difficulty: "Intermediate",
    kind: "configuration",
    prompt:
      "A trunk permits VLANs 10 and 30. Where does an ordinary host frame in VLAN 20 go across this trunk?",
    choices: [
      "It is not forwarded on this trunk",
      "It is rewritten as VLAN 30",
      "It is carried untagged regardless of native VLAN",
    ],
    answer: "It is not forwarded on this trunk",
    explanation:
      "VLAN 20 is missing from the permitted set. An allowed list does not remap VLAN IDs.",
    source: "https://learningnetwork.cisco.com/s/ccna-exam-topics",
  },
  {
    id: "q-triage-multiple",
    lesson: "support-tickets",
    subject: "it-support",
    topic: "Service desk",
    difficulty: "Foundation",
    kind: "multiple",
    prompt: "Which two criteria jointly drive incident priority?",
    choices: ["Impact", "Urgency", "Ticket author name", "Browser theme"],
    answer: ["Impact", "Urgency"],
    explanation:
      "Impact captures breadth and severity. Urgency captures time sensitivity.",
    source: "https://learn.microsoft.com/en-us/troubleshoot/windows-client/",
  },
  {
    id: "q-isolate-dns",
    lesson: "support-network",
    subject: "it-support",
    topic: "Troubleshooting",
    difficulty: "Foundation",
    kind: "troubleshooting",
    prompt:
      "Three users on one subnet can reach the same service by IP. All three fail to resolve names. What should you inspect?",
    choices: [
      "The shared resolver path or configuration",
      "The three monitor cables",
      "Each user’s desktop theme",
    ],
    answer: "The shared resolver path or configuration",
    explanation:
      "Shared symptoms isolate common dependencies. Successful IP reachability makes a shared name-resolution problem more likely.",
    source: "https://learn.microsoft.com/en-us/troubleshoot/windows-client/",
  },
);

for (const exercise of exercises) {
  const match = lessonIndex.find(({ lesson }) => lesson.id === exercise.lesson);
  if (!match)
    throw new Error(
      "Question " + exercise.id + " references an unknown lesson.",
    );
  const { course, lesson } = match;
  questions.push({
    ...exercise,
    id: "q-" + exercise.id,
    subject: course.id,
    topic: lesson.topic,
    difficulty: course.difficulty,
    source: lesson.source ?? course.source,
  });
}

export interface Card {
  id: string;
  deck: string;
  front: string;
  back: string;
}
export const cards: Card[] = [
  ...lessonIndex.map(({ course, lesson }) => ({
    id: "card-" + lesson.id,
    deck: course.id,
    front: lesson.prompt,
    back: lesson.choices[0].replace(/[.!?]$/, "") + ". " + lesson.why,
  })),
  ...recallPrompts.map(([id, deck, front, back]) => ({
    id: "card-" + id,
    deck,
    front,
    back,
  })),
];

export const paths = [
  {
    id: "support",
    title: "IT Support Specialist",
    summary:
      "Build a repeatable troubleshooting process and explain fixes clearly.",
    courses: [
      "computer",
      "networking",
      "it-support",
      "windows",
      "security",
      "career",
    ],
  },
  {
    id: "ccna",
    title: "CCNA Preparation",
    summary:
      "Study all six Cisco blueprint domains, then test recall with independent practice.",
    courses: ["networking", "ccna"],
  },
  {
    id: "network",
    title: "Network Engineer",
    summary:
      "Plan addresses, understand forwarding, and verify campus-network changes.",
    courses: ["networking", "ccna", "security", "cloud"],
  },
  {
    id: "sysadmin",
    title: "Systems Administrator",
    summary:
      "Support users, permissions, processes, and services across operating systems.",
    courses: ["computer", "windows", "linux", "networking", "cloud"],
  },
  {
    id: "web",
    title: "Web Developer",
    summary:
      "Build accessible interfaces and work with programming, data, and deployment.",
    courses: ["programming", "web", "databases", "cloud", "security"],
  },
  {
    id: "security",
    title: "Cybersecurity Fundamentals",
    summary:
      "Build defensive skills across identity, segmentation, and incident response.",
    courses: ["networking", "security", "linux", "windows"],
  },
  {
    id: "cloud",
    title: "Cloud Computing",
    summary:
      "Connect core infrastructure skills to hosted applications and operations.",
    courses: ["networking", "linux", "cloud", "security"],
  },
  {
    id: "graduate",
    title: "Fresh Graduate Career Preparation",
    summary:
      "Present coursework, labs, and projects with evidence you can discuss in an interview.",
    courses: ["career", "it-support", "computer"],
  },
];

export const examPresets = [
  { title: "Quick Practice" },
  { title: "Topic Practice" },
  { title: "Mixed IT Review" },
  { title: "CCNA Mock Exam", subject: "ccna", mock: true },
  { title: "IT Support Mock Exam", subject: "it-support", mock: true },
  { title: "Networking Mock Exam", subject: "networking", mock: true },
  { title: "Windows Administration Exam", subject: "windows" },
  { title: "Linux Fundamentals Exam", subject: "linux" },
  { title: "Cybersecurity Fundamentals Exam", subject: "security" },
  { title: "Programming Exam", subject: "programming" },
  { title: "Database Exam", subject: "databases" },
  { title: "Web Development Exam", subject: "web" },
  { title: "Custom Examination" },
  { title: "IPv4 and IPv6", subject: "networking", topic: "Addressing" },
  { title: "IP Services", subject: "ccna", topic: "IP services" },
  { title: "CCNA Switching Review", subject: "ccna", topic: "Network access" },
  { title: "CCNA Routing Review", subject: "ccna", topic: "IP connectivity" },
  {
    title: "CCNA Automation Review",
    subject: "ccna",
    topic: "Automation and programmability",
  },
  { title: "Help Desk Triage", subject: "it-support", topic: "Service desk" },
  { title: "Cloud Fundamentals Exam", subject: "cloud" },
];
