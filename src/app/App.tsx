import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  Bell,
  BookOpen,
  BriefcaseBusiness,
  ChevronLeft,
  ClipboardCheck,
  Compass,
  FlaskConical,
  Layers,
  LayoutDashboard,
  Menu,
  Mic,
  Moon,
  NotebookPen,
  Search,
  Settings,
  Timer,
  ChartNoAxesCombined,
  Wrench,
} from "lucide-react";
import { Modal, message } from "../components/ui";
import { courses, lessonIndex } from "../content";
import { useRows } from "../database/hooks";
import { usePrefs } from "./prefs";
import { useOffline } from "./offline";
import { useDeadlines } from "./useDeadlines";
import Dashboard from "../pages/Dashboard";

const SearchDialog = lazy(() => import("../components/SearchDialog"));
const Learning = lazy(() => import("../pages/Learning"));
const Practice = lazy(() => import("../pages/Practice"));
const Flashcards = lazy(() => import("../pages/Flashcards"));
const Toolkit = lazy(() => import("../pages/Toolkit"));
const Study = lazy(() => import("../pages/Study"));
const Career = lazy(() => import("../pages/Career"));
const Workshops = lazy(() => import("../pages/Workshops"));
const SettingsPage = lazy(() => import("../pages/Settings"));
const Statistics = lazy(() => import("../pages/Statistics"));

export const groups = [
  {
    label: "Learn",
    items: [
      { path: "/", label: "Dashboard", Icon: LayoutDashboard },
      { path: "/paths", label: "Learning Paths", Icon: Compass },
      { path: "/courses", label: "Courses", Icon: BookOpen },
    ],
  },
  {
    label: "Practice",
    items: [
      { path: "/exams", label: "Practice Exams", Icon: ClipboardCheck },
      { path: "/flashcards", label: "Flashcards", Icon: Layers },
      { path: "/interviews", label: "Interview Preparation", Icon: Mic },
      { path: "/labs", label: "Practical Labs", Icon: FlaskConical },
      { path: "/tools", label: "IT Toolkit", Icon: Wrench },
    ],
  },
  {
    label: "Workspace",
    items: [
      { path: "/notes", label: "Study Notebook", Icon: NotebookPen },
      { path: "/planner", label: "Study Planner", Icon: Timer },
      { path: "/career", label: "Career Center", Icon: BriefcaseBusiness },
      { path: "/jobs", label: "Job Applications", Icon: BriefcaseBusiness },
      { path: "/statistics", label: "Statistics", Icon: ChartNoAxesCombined },
      { path: "/settings", label: "Settings", Icon: Settings },
    ],
  },
];
export const navigation = groups.flatMap((group) => group.items);
class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error)
      return (
        <div className="panel" role="alert">
          <h1>This page could not load</h1>
          <p>{message(this.state.error)}</p>
          <button onClick={() => location.reload()}>Reload application</button>
        </div>
      );
    return this.props.children;
  }
}
function Navigation({
  compact,
  close,
}: {
  compact: boolean;
  close?: () => void;
}) {
  return (
    <nav aria-label="Main navigation" className="navigation">
      {groups.map((group) => (
        <div className="nav-group" key={group.label}>
          {!compact && <p>{group.label}</p>}
          {group.items.map(({ path, label, Icon }) => (
            <NavLink
              key={path}
              end={path === "/"}
              aria-label={label}
              title={compact ? label : undefined}
              to={path}
              onClick={close}
            >
              <Icon size={18} />
              {!compact && label}
            </NavLink>
          ))}
          {group.label === "Learn" && !compact && (
            <details>
              <summary>Subjects</summary>
              {courses.map((course) => (
                <NavLink
                  key={course.id}
                  to={"/courses/" + course.id}
                  onClick={close}
                >
                  {course.short}
                </NavLink>
              ))}
            </details>
          )}
        </div>
      ))}
    </nav>
  );
}
export default function App() {
  const prefs = usePrefs();
  const marks = useRows("lessons");
  const goals = useRows("goals");
  const [search, setSearch] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [notification, setNotification] = useState(false);
  const [offline, setOffline] = useState(!navigator.onLine);
  const { ready, update, applyUpdate } = useOffline();
  const { pathname } = useLocation();
  const { notice, dismiss } = useDeadlines(pathname);
  const completed = marks.filter(({ data }) => data.completed).length;
  const section =
    navigation.find(({ path }) => path === "/" + pathname.split("/")[1])
      ?.label ?? "Dashboard";
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        prefs.theme === "system"
          ? media.matches
            ? "dark"
            : "light"
          : prefs.theme;
      document.documentElement.dataset.reduceMotion = String(
        prefs.reducedMotion,
      );
      document.documentElement.style.fontSize = prefs.fontSize + "px";
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [prefs.theme, prefs.reducedMotion, prefs.fontSize]);
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearch((value) => !value);
      }
    };
    const network = () => setOffline(!navigator.onLine);
    window.addEventListener("keydown", keys);
    window.addEventListener("online", network);
    window.addEventListener("offline", network);
    return () => {
      window.removeEventListener("keydown", keys);
      window.removeEventListener("online", network);
      window.removeEventListener("offline", network);
    };
  }, []);
  useEffect(() => {
    document.title = section + " | IT Career Hub";
    window.scrollTo(0, 0);
  }, [pathname, section]);
  return (
    <div className={"shell" + (prefs.compact ? " compact" : "")}>
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <aside className="sidebar">
        <Link className="brand" to="/" aria-label="IT Career Hub dashboard">
          <img alt="" src="/icons/logo.svg" />
          {!prefs.compact && (
            <span>
              IT Career Hub<small>Study workspace</small>
            </span>
          )}
        </Link>
        <Navigation compact={prefs.compact} />
        <div className="sidebar-footer">
          <button
            className="plain"
            onClick={() => prefs.set({ compact: !prefs.compact })}
            aria-label={prefs.compact ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft size={18} />
            {!prefs.compact && "Collapse sidebar"}
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            className="icon-button mobile-trigger"
            aria-label="Open navigation"
            onClick={() => setMobile(true)}
          >
            <Menu size={21} />
          </button>
          <div className="breadcrumbs">
            <Link to="/">Workspace</Link>
            <span> / </span>
            <strong>{section}</strong>
          </div>
          <div className="top-actions">
            <div className="top-progress">
              <span>
                {completed}/{lessonIndex.length} lessons
              </span>
              <progress
                aria-label="Overall learning progress"
                max={lessonIndex.length}
                value={completed}
              />
            </div>
            <button
              className="search-trigger"
              aria-label="Search"
              onClick={() => setSearch(true)}
            >
              <Search size={17} />
              <span>Search workspace</span>
              <kbd>Ctrl K</kbd>
            </button>
            <button
              className="icon-button"
              aria-label="Toggle light or dark theme"
              onClick={() =>
                prefs.set({
                  theme:
                    document.documentElement.dataset.theme === "dark"
                      ? "light"
                      : "dark",
                })
              }
            >
              <Moon size={18} />
            </button>
            <button
              className="icon-button"
              aria-label="Study notifications"
              onClick={() => setNotification(true)}
            >
              <Bell size={18} />
            </button>
          </div>
        </header>
        {offline && (
          <div className="notice" role="status">
            Offline · Personal data stays on this device
          </div>
        )}
        {update && (
          <div className="notice" role="status">
            An update is available.{" "}
            <button className="secondary" onClick={() => void applyUpdate()}>
              Reload to update
            </button>
          </div>
        )}
        {ready && (
          <p className="sr-only" role="status">
            Application assets are ready for offline use.
          </p>
        )}
        <main className="main" id="main-content">
          <Boundary key={pathname}>
            <Suspense fallback={<p role="status">Loading workspace…</p>}>
              <Routes>
                <Route index element={<Dashboard />} />
                <Route path="/paths/:path?" element={<Learning />} />
                <Route
                  path="/courses/:course?/:lesson?"
                  element={<Learning />}
                />
                <Route path="/exams/:view?" element={<Practice />} />
                <Route path="/flashcards" element={<Flashcards />} />
                <Route path="/tools/:tool?" element={<Toolkit />} />
                <Route path="/notes" element={<Study />} />
                <Route path="/planner" element={<Study />} />
                <Route path="/career" element={<Career />} />
                <Route path="/jobs" element={<Career />} />
                <Route path="/interviews" element={<Workshops />} />
                <Route path="/labs/:lab?" element={<Workshops />} />
                <Route path="/statistics" element={<Statistics />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route
                  path="*"
                  element={
                    <section className="panel">
                      <h1>Page not found</h1>
                      <Link to="/">Back to dashboard</Link>
                    </section>
                  }
                />
              </Routes>
            </Suspense>
          </Boundary>
        </main>
        <footer className="footer">
          <span>IT Career Hub</span>
          <Link to="/settings#privacy">Privacy &amp; storage</Link>
          <span>
            {completed}/{lessonIndex.length} lessons complete
          </span>
        </footer>
      </div>
      <Modal
        open={mobile}
        onOpenChange={setMobile}
        title="IT Career Hub"
        description="Workspace navigation"
      >
        <Navigation compact={false} close={() => setMobile(false)} />
      </Modal>
      <Modal
        open={notification}
        onOpenChange={setNotification}
        title="Study notifications"
        description="Upcoming study goals on this device."
      >
        {!prefs.reminders ? (
          <p>Study reminders are off.</p>
        ) : goals.some(({ data }) => !data.done && data.date) ? (
          <ul>
            {goals
              .filter(({ data }) => !data.done && data.date)
              .sort((a, b) => a.data.date.localeCompare(b.data.date))
              .map(({ id, data }) => (
                <li key={id}>
                  {data.date} · {data.label}
                </li>
              ))}
          </ul>
        ) : (
          <p>No scheduled study goals.</p>
        )}
        <Link to="/planner" onClick={() => setNotification(false)}>
          Open study planner
        </Link>
      </Modal>
      {search && (
        <Suspense fallback={null}>
          <SearchDialog close={() => setSearch(false)} />
        </Suspense>
      )}
      {notice && (
        <div className="toast">
          <p role="status">{notice}</p>
          <button className="secondary" onClick={dismiss}>
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
