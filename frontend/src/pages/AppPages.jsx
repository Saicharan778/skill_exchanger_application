import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useNotifications } from "../context/NotificationContext";
import {
  Search,
  Plus,
  Trash2,
  MapPin,
  CalendarDays,
  Clock3,
  MessageCircle,
  ArrowRight,
  Star,
  BookOpen,
  GraduationCap,
  Users,
  Send,
  Check,
  X,
  RefreshCw,
  Camera,
  Save,
  ExternalLink,
  Filter,
  Sparkles,
  UserRound,
  Video,
  ChevronRight,
  Bell,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { connectSocket, getSocket } from "../services/socket";
import {
  userApi,
  skillApi,
  discoveryApi,
  exchangeApi,
  sessionApi,
  messageApi,
  reviewApi,
  notificationApi,
} from "../services/features";
import { reportApi } from "../services/api";
import ReportModal from "./ReportModal";

const categories = [
  "Programming",
  "Designing",
  "Marketing",
  "Communication",
  "Languages",
  "Other",
];
const errText = (e) => e?.message || "Something went wrong. Please try again.";
function useNotice() {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  return {
    notice,
    error,
    success: (s) => {
      setError("");
      setNotice(s);
    },
    fail: (e) => {
      setNotice("");
      setError(errText(e));
    },
    clear: () => {
      setNotice("");
      setError("");
    },
  };
}
function Feedback({ notice, error }) {
  return (
    <>
      {notice && <div className="alert success">{notice}</div>}
      {error && <div className="alert error">{error}</div>}
    </>
  );
}
function PageTitle({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel-heading">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
function Avatar({ user, size = "normal" }) {
  const name = user?.fullName || user?.username || "U";
  return user?.profileImage ? (
    <img className={`avatar ${size}`} src={user.profileImage} alt={name} />
  ) : (
    <span className={`avatar avatar-fallback ${size}`}>
      {name[0]?.toUpperCase()}
    </span>
  );
}
function Empty({
  title = "Nothing here yet",
  detail = "Your activity will appear here when available.",
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Sparkles size={22} />
      </div>
      <b>{title}</b>
      <p>{detail}</p>
    </div>
  );
}
function Chip({ children }) {
  return <span className="chip">{children}</span>;
}
function dateLabel(d) {
  if (!d) return "Date not set";
  return new Date(d).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
function getId(x) {
  return x?._id || x?.id || "";
}
function Stat({ icon: Icon, label, value, sub }) {
  return (
    <div className="stat-card">
      <span className="stat-icon">
        <Icon size={19} />
      </span>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{sub}</small>
      </div>
    </div>
  );
}

export function HomePage({ user }) {
  const [skills, setSkills] = useState({
    skillsToTeach: [],
    skillsToLearn: [],
  });
  const [matches, setMatches] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [busy, setBusy] = useState(true);
  useEffect(() => {
    Promise.allSettled([
      skillApi.mine(),
      discoveryApi.matches(),
      exchangeApi.received(),
      sessionApi.mine(),
    ])
      .then(([a, b, c, d]) => {
        if (a.status === "fulfilled") setSkills(a.value);
        if (b.status === "fulfilled") setMatches(b.value.matches || []);
        if (c.status === "fulfilled") setRequests(c.value.requests || []);
        if (d.status === "fulfilled") setSessions(d.value.sessions || []);
      })
      .finally(() => setBusy(false));
  }, []);
  const upcoming = sessions.filter((s) => s.status === "SCHEDULED").slice(0, 3);
  const pending = requests.filter((r) => r.status === "PENDING").length;
  return (
    <>
      <PageTitle
        eyebrow="OVERVIEW"
        title={`Good to see you, ${(user?.fullName || "there").split(" ")[0]}!`}
        subtitle="Here’s what’s happening in your learning community."
        action={
          <Link className="button primary" to="/discover">
            <Search size={16} /> Explore skills
          </Link>
        }
      />
      <div className="stats-grid">
        <Stat
          icon={BookOpen}
          label="Skills you teach"
          value={skills.skillsToTeach?.length || 0}
          sub="Ready to share"
        />
        <Stat
          icon={GraduationCap}
          label="Learning goals"
          value={skills.skillsToLearn?.length || 0}
          sub="Skills to explore"
        />
        <Stat
          icon={Users}
          label="Mutual matches"
          value={matches.length}
          sub="Potential partners"
        />
        <Stat
          icon={Send}
          label="Pending requests"
          value={pending}
          sub="Awaiting response"
        />
      </div>
      <div className="dashboard-grid">
        <Panel
          title="Recommended partners"
          action={
            <Link to="/matching" className="text-link">
              See all <ArrowRight size={14} />
            </Link>
          }
        >
          {busy ? (
            <div className="loading">Loading matches…</div>
          ) : matches.length ? (
            <div className="people-list">
              {matches.slice(0, 4).map((p) => (
                <PersonRow key={getId(p)} person={p} />
              ))}
            </div>
          ) : (
            <Empty
              title="Your matches start here"
              detail="Add at least one skill to teach and one to learn to find mutual partners."
            />
          )}
        </Panel>
        <Panel
          title="Upcoming sessions"
          action={
            <Link to="/meetings" className="text-link">
              View meetings <ArrowRight size={14} />
            </Link>
          }
        >
          {upcoming.length ? (
            <div className="simple-list">
              {upcoming.map((s) => (
                <div className="list-row" key={getId(s)}>
                  <span className="list-icon">
                    <CalendarDays size={18} />
                  </span>
                  <div className="grow">
                    <b>{s.skill?.name || "Learning session"}</b>
                    <small>{dateLabel(s.scheduledAt)}</small>
                  </div>
                  <Chip>Scheduled</Chip>
                </div>
              ))}
            </div>
          ) : (
            <Empty
              title="No sessions scheduled"
              detail="Accepted exchange requests can become learning sessions."
            />
          )}
        </Panel>
        <Panel title="Your skill snapshot">
          <div className="snapshot">
            <div>
              <b>Can teach</b>
              <div className="chip-wrap">
                {skills.skillsToTeach?.length ? (
                  skills.skillsToTeach
                    .slice(0, 6)
                    .map((s) => <Chip key={getId(s)}>{s.name}</Chip>)
                ) : (
                  <small>No teaching skills added</small>
                )}
              </div>
            </div>
            <div>
              <b>Want to learn</b>
              <div className="chip-wrap">
                {skills.skillsToLearn?.length ? (
                  skills.skillsToLearn
                    .slice(0, 6)
                    .map((s) => <Chip key={getId(s)}>{s.name}</Chip>)
                ) : (
                  <small>No learning goals added</small>
                )}
              </div>
            </div>
            <Link to="/my-skills" className="button secondary compact">
              Manage skills
            </Link>
          </div>
        </Panel>
        <Panel title="Quick actions">
          <div className="quick-actions">
            <Link to="/my-skills">
              <Plus /> Add a skill
            </Link>
            <Link to="/matching">
              <Sparkles /> Find a partner
            </Link>
            <Link to="/requests">
              <Send /> Manage requests
            </Link>
            <Link to="/profile">
              <UserRound /> Complete profile
            </Link>
          </div>
        </Panel>
      </div>
    </>
  );
}
function PersonRow({ person, children }) {
  return (
    <div className="person-row">
      <Avatar user={person} />
      <div className="grow">
        <b>{person.fullName || person.username}</b>
        <small>
          <MapPin size={12} /> {person.location || "Location not added"}
        </small>
        <div className="chip-wrap">
          {(person.skillsToTeach || []).slice(0, 2).map((s) => (
            <Chip key={getId(s)}>{s.name}</Chip>
          ))}
        </div>
      </div>
      {children || (
        <Link
          className="button secondary compact"
          to={`/profile/${person.username}`}
        >
          View profile
        </Link>
      )}
    </div>
  );
}

export function SkillsPage({ type = "teach" }) {
  const [data, setData] = useState({ skillsToTeach: [], skillsToLearn: [] });
  const [form, setForm] = useState({
    name: "",
    category: "Programming",
    description: "",
  });
  const [saving, setSaving] = useState(false);
  const n = useNotice();
  const isTeach = type === "teach";
  const field = isTeach ? "skillsToTeach" : "skillsToLearn";
  const load = useCallback(
    () => skillApi.mine().then(setData).catch(n.fail),
    [],
  );
  useEffect(() => {
    load();
  }, [load]);
  const add = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await skillApi.add({ ...form, type });
      setForm({ name: "", category: "Programming", description: "" });
      n.success("Skill added successfully.");
      await load();
    } catch (e) {
      n.fail(e);
    } finally {
      setSaving(false);
    }
  };
  const remove = async (id) => {
    try {
      await skillApi.remove(type, id);
      n.success("Skill removed.");
      await load();
    } catch (e) {
      n.fail(e);
    }
  };
  return (
    <>
      <PageTitle
        eyebrow="YOUR SKILLS"
        title={isTeach ? "Skills I can teach" : "Learning goals"}
        subtitle={
          isTeach
            ? "Share your knowledge and help someone grow."
            : "Tell the community what you would love to learn."
        }
        action={
          <Link
            to={isTeach ? "/learning-goals" : "/my-skills"}
            className="button secondary"
          >
            {isTeach ? "View learning goals" : "View teaching skills"}
          </Link>
        }
      />
      <Feedback {...n} />
      <div className="content-two">
        <Panel title={isTeach ? "Add a teaching skill" : "Add a learning goal"}>
          <form className="stack-form" onSubmit={add}>
            <label>
              Skill name
              <input
                required
                minLength="2"
                maxLength="50"
                placeholder="e.g. React JS"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Description
              <textarea
                maxLength="300"
                placeholder="Add a short description (optional)"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </label>
            <button className="button primary" disabled={saving}>
              <Plus size={16} />
              {saving ? "Adding…" : "Add skill"}
            </button>
          </form>
        </Panel>
        <Panel
          title={isTeach ? "Skills I can teach" : "Skills I want to learn"}
        >
          <div className="skill-list">
            {(data[field] || []).length ? (
              (data[field] || []).map((s) => (
                <div className="skill-item" key={getId(s)}>
                  <div className="skill-symbol">
                    {isTeach ? (
                      <BookOpen size={18} />
                    ) : (
                      <GraduationCap size={18} />
                    )}
                  </div>
                  <div className="grow">
                    <b>{s.name}</b>
                    <small>
                      {s.category || "Other"}
                      {s.description ? ` · ${s.description}` : ""}
                    </small>
                  </div>
                  <button
                    className="icon-button danger"
                    title="Remove skill"
                    onClick={() => remove(getId(s))}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            ) : (
              <Empty
                title="No skills added"
                detail="Use the form to add your first skill."
              />
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}

export function DiscoverPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [skills, setSkills] = useState([]);
  const [people, setPeople] = useState([]);
  const [chosen, setChosen] = useState("");
  const [mySkills, setMySkills] = useState({
    skillsToTeach: [],
    skillsToLearn: [],
  });

  const [requestTarget, setRequestTarget] = useState(null);
  const [requestForm, setRequestForm] = useState({
    skillToTeach: "",
    skillToLearn: "",
    message: "Hi! I would love to exchange skills with you.",
  });

  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const n = useNotice();

  useEffect(() => {
    skillApi.mine().then(setMySkills).catch(n.fail);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await skillApi.browse({ search, category });
      setSkills(r.skills || []);
    } catch (e) {
      n.fail(e);
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const findPeople = async (skill) => {
    setChosen(skill);
    setPeople([]);

    try {
      const r = await discoveryApi.teachers(skill, location);
      setPeople(r.users || []);
    } catch (e) {
      n.fail(e);
    }
  };

  const openRequest = (person) => {
    const teachOptions = mySkills.skillsToTeach.filter((mine) =>
      (person.skillsToLearn || []).some(
        (theirSkill) => getId(theirSkill) === getId(mine),
      ),
    );

    const learnOptions = mySkills.skillsToLearn.filter((mine) =>
      (person.skillsToTeach || []).some(
        (theirSkill) => getId(theirSkill) === getId(mine),
      ),
    );

    if (!teachOptions.length || !learnOptions.length) {
      n.fail({
        message:
          "This user does not have a mutual skill exchange with you. Try Smart Matching to find compatible partners.",
      });
      return;
    }

    setRequestTarget(person);
    setRequestForm({
      skillToTeach: getId(teachOptions[0]),
      skillToLearn: getId(learnOptions[0]),
      message: "Hi! I would love to exchange skills with you.",
    });
  };

  const sendRequest = async (e) => {
    e.preventDefault();
    if (!requestTarget) return;

    setSending(true);
    try {
      await exchangeApi.send({
        receiverId: getId(requestTarget),
        ...requestForm,
      });

      n.success("Exchange request sent successfully!");
      setRequestTarget(null);
    } catch (e) {
      n.fail(e);
    } finally {
      setSending(false);
    }
  };

  const teachOptions = requestTarget
    ? mySkills.skillsToTeach.filter((mine) =>
        (requestTarget.skillsToLearn || []).some(
          (theirSkill) => getId(theirSkill) === getId(mine),
        ),
      )
    : [];

  const learnOptions = requestTarget
    ? mySkills.skillsToLearn.filter((mine) =>
        (requestTarget.skillsToTeach || []).some(
          (theirSkill) => getId(theirSkill) === getId(mine),
        ),
      )
    : [];

  return (
    <>
      <PageTitle
        eyebrow="EXPLORE"
        title="Discover skills"
        subtitle="Find skills to learn and people who can teach you."
      />

      <Feedback {...n} />

      <div className="search-toolbar">
        <div className="search-field">
          <Search size={17} />
          <input
            placeholder="Search skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <input
          className="location-filter"
          placeholder="Teacher location (optional)"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>

      <div className="section-caption">
        {loading ? "Searching..." : `${skills.length} skills found`}
      </div>

      <div className="skill-cards">
        {skills.map((s) => (
          <article className="skill-card" key={getId(s)}>
            <div className="card-icon">
              <BookOpen size={20} />
            </div>
            <Chip>{s.category || "Other"}</Chip>
            <h3>{s.name}</h3>
            <p>
              {s.description ||
                "Explore this skill with a member of the community."}
            </p>
            <button
              className="button secondary compact"
              onClick={() => findPeople(s.name)}
            >
              Find teachers <ArrowRight size={14} />
            </button>
          </article>
        ))}
      </div>

      {chosen && (
        <Panel
          title={`Members who teach ${chosen}`}
          action={
            <button
              className="icon-button"
              onClick={() => {
                setChosen("");
                setPeople([]);
              }}
            >
              <X size={17} />
            </button>
          }
        >
          {people.length ? (
            <div className="people-list">
              {people.map((person) => (
                <PersonRow key={getId(person)} person={person}>
                  <div className="button-row">
                    <Link
                      className="button secondary compact"
                      to={`/profile/${person.username}`}
                    >
                      View Profile
                    </Link>
                    <button
                      className="button primary compact"
                      onClick={() => openRequest(person)}
                    >
                      Send Request
                    </button>
                  </div>
                </PersonRow>
              ))}
            </div>
          ) : (
            <Empty
              title="No teachers found"
              detail="Try another skill or check back later."
            />
          )}
        </Panel>
      )}

      {requestTarget && (
        <div className="modal-backdrop">
          <form className="modal-card stack-form" onSubmit={sendRequest}>
            <div className="panel-heading">
              <h2>Send Exchange Request</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setRequestTarget(null)}
              >
                <X size={17} />
              </button>
            </div>

            <p>
              Send a request to{" "}
              <b>{requestTarget.fullName || requestTarget.username}</b>.
            </p>

            <label>
              Skill you will teach
              <select
                required
                value={requestForm.skillToTeach}
                onChange={(e) =>
                  setRequestForm({
                    ...requestForm,
                    skillToTeach: e.target.value,
                  })
                }
              >
                {teachOptions.map((s) => (
                  <option key={getId(s)} value={getId(s)}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Skill you want to learn
              <select
                required
                value={requestForm.skillToLearn}
                onChange={(e) =>
                  setRequestForm({
                    ...requestForm,
                    skillToLearn: e.target.value,
                  })
                }
              >
                {learnOptions.map((s) => (
                  <option key={getId(s)} value={getId(s)}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Message
              <textarea
                maxLength={500}
                value={requestForm.message}
                onChange={(e) =>
                  setRequestForm({
                    ...requestForm,
                    message: e.target.value,
                  })
                }
              />
            </label>

            <div className="button-row">
              <button
                type="button"
                className="button ghost"
                onClick={() => setRequestTarget(null)}
              >
                Cancel
              </button>
              <button className="button primary" disabled={sending}>
                {sending ? "Sending..." : "Send Request"}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export function MatchingPage() {
  const [matches, setMatches] = useState([]),
    [mySkills, setMySkills] = useState({
      skillsToTeach: [],
      skillsToLearn: [],
    }),
    [requestTarget, setRequestTarget] = useState(null),
    [requestForm, setRequestForm] = useState({
      skillToTeach: "",
      skillToLearn: "",
      message: "",
    }),
    [loading, setLoading] = useState(true);
  const n = useNotice();
  const load = () =>
    discoveryApi
      .matches()
      .then((r) => setMatches(r.matches || []))
      .catch(n.fail)
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
    skillApi.mine().then(setMySkills).catch(n.fail);
  }, []);
  const send = async (e) => {
    e.preventDefault();
    try {
      await exchangeApi.send({
        receiverId: getId(requestTarget),
        ...requestForm,
      });
      n.success("Exchange request sent.");
      setRequestTarget(null);
    } catch (e) {
      n.fail(e);
    }
  };
  return (
    <>
      <PageTitle
        eyebrow="DISCOVERY"
        title="Smart matching"
        subtitle="People whose teaching skills and learning goals complement yours."
        action={
          <button
            className="button secondary"
            onClick={() => {
              setLoading(true);
              load();
            }}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        }
      />
      <Feedback {...n} />
      {loading ? (
        <div className="loading">Finding mutual matches…</div>
      ) : matches.length ? (
        <div className="people-grid">
          {matches.map((p) => (
            <article className="match-card" key={getId(p)}>
              <div className="match-top">
                <Avatar user={p} />
                <div className="grow">
                  <b>{p.fullName || p.username}</b>
                  <small>
                    <MapPin size={12} /> {p.location || "Location not added"}
                  </small>
                </div>
                <span className="match-badge">
                  <Sparkles size={13} /> Mutual
                </span>
              </div>
              <div className="match-columns">
                <div>
                  <b>Can teach you</b>
                  <div className="chip-wrap">
                    {(p.skillsToTeach || []).map((s) => (
                      <Chip key={getId(s)}>{s.name}</Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <b>Wants to learn</b>
                  <div className="chip-wrap">
                    {(p.skillsToLearn || []).map((s) => (
                      <Chip key={getId(s)}>{s.name}</Chip>
                    ))}
                  </div>
                </div>
              </div>
              <div className="button-row">
                <Link
                  className="button secondary compact"
                  to={`/profile/${p.username}`}
                >
                  View profile
                </Link>
                <button
                  className="button primary compact"
                  disabled={
                    !mySkills.skillsToTeach?.length ||
                    !mySkills.skillsToLearn?.length
                  }
                  onClick={() => {
                    setRequestTarget(p);
                    setRequestForm({
                      skillToTeach: getId(
                        mySkills.skillsToTeach?.find((x) =>
                          (p.skillsToLearn || []).some(
                            (y) => getId(y) === getId(x),
                          ),
                        ),
                      ),
                      skillToLearn: getId(
                        mySkills.skillsToLearn?.find((x) =>
                          (p.skillsToTeach || []).some(
                            (y) => getId(y) === getId(x),
                          ),
                        ),
                      ),
                      message: "Hi! I would love to exchange skills with you.",
                    });
                  }}
                >
                  Send request
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty
          title="No mutual matches yet"
          detail="Add skills to teach and skills to learn. We’ll find members whose skills match both sides of an exchange."
        />
      )}
      {requestTarget && (
        <div className="modal-backdrop">
          <form className="modal-card stack-form" onSubmit={send}>
            <div className="panel-heading">
              <h2>Request an exchange</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setRequestTarget(null)}
              >
                <X size={17} />
              </button>
            </div>
            <p>
              Send a skill exchange request to{" "}
              {requestTarget.fullName || requestTarget.username}.
            </p>
            <label>
              Skill you will teach
              <select
                required
                value={requestForm.skillToTeach}
                onChange={(e) =>
                  setRequestForm({
                    ...requestForm,
                    skillToTeach: e.target.value,
                  })
                }
              >
                <option value="">Select skill</option>
                {mySkills.skillsToTeach
                  ?.filter((x) =>
                    (requestTarget.skillsToLearn || []).some(
                      (y) => getId(y) === getId(x),
                    ),
                  )
                  .map((x) => (
                    <option key={getId(x)} value={getId(x)}>
                      {x.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Skill you want to learn
              <select
                required
                value={requestForm.skillToLearn}
                onChange={(e) =>
                  setRequestForm({
                    ...requestForm,
                    skillToLearn: e.target.value,
                  })
                }
              >
                <option value="">Select skill</option>
                {mySkills.skillsToLearn
                  ?.filter((x) =>
                    (requestTarget.skillsToTeach || []).some(
                      (y) => getId(y) === getId(x),
                    ),
                  )
                  .map((x) => (
                    <option key={getId(x)} value={getId(x)}>
                      {x.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Message
              <textarea
                maxLength="500"
                value={requestForm.message}
                onChange={(e) =>
                  setRequestForm({ ...requestForm, message: e.target.value })
                }
              />
            </label>
            <div className="button-row">
              <button
                type="button"
                className="button ghost"
                onClick={() => setRequestTarget(null)}
              >
                Cancel
              </button>
              <button className="button primary">Send request</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export function RequestsPage() {
  const [tab, setTab] = useState("received");
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [busy, setBusy] = useState(true);
  const n = useNotice();
  const load = () =>
    Promise.all([exchangeApi.received(), exchangeApi.sent()])
      .then(([a, b]) => {
        setReceived(a.requests || []);
        setSent(b.requests || []);
      })
      .catch(n.fail)
      .finally(() => setBusy(false));
  useEffect(() => {
    load();
  }, []);
  const act = async (id, kind) => {
    try {
      if (kind === "accept") await exchangeApi.accept(id);
      if (kind === "reject") await exchangeApi.reject(id);
      if (kind === "cancel") await exchangeApi.cancel(id);
      n.success(`Request ${kind}ed.`);
      await load();
    } catch (e) {
      n.fail(e);
    }
  };
  const list = tab === "received" ? received : sent;
  return (
    <>
      <PageTitle
        eyebrow="CONNECTIONS"
        title="Exchange requests"
        subtitle="Manage invitations to share skills with other members."
      />
      <Feedback {...n} />
      <div className="tabs">
        <button
          className={tab === "received" ? "selected" : ""}
          onClick={() => setTab("received")}
        >
          Received{" "}
          <span>{received.filter((x) => x.status === "PENDING").length}</span>
        </button>
        <button
          className={tab === "sent" ? "selected" : ""}
          onClick={() => setTab("sent")}
        >
          Sent <span>{sent.length}</span>
        </button>
      </div>
      {busy ? (
        <div className="loading">Loading requests…</div>
      ) : list.length ? (
        <div className="request-list">
          {list.map((r) => {
            const person = tab === "received" ? r.sender : r.receiver;
            return (
              <article className="request-card" key={getId(r)}>
                <Avatar user={person} />
                <div className="grow">
                  <div className="request-title">
                    <b>{person?.fullName || person?.username || "Member"}</b>
                    <Chip>{r.status}</Chip>
                  </div>
                  <p>
                    Exchange <b>{r.skillToTeach?.name}</b> for{" "}
                    <b>{r.skillToLearn?.name}</b>
                  </p>
                  {r.message && <small>“{r.message}”</small>}
                  <small>{dateLabel(r.createdAt)}</small>
                </div>
                {r.status === "PENDING" && (
                  <div className="button-row">
                    {tab === "received" ? (
                      <>
                        <button
                          className="button primary compact"
                          onClick={() => act(getId(r), "accept")}
                        >
                          <Check size={14} /> Accept
                        </button>
                        <button
                          className="button ghost compact"
                          onClick={() => act(getId(r), "reject")}
                        >
                          <X size={14} /> Decline
                        </button>
                      </>
                    ) : (
                      <button
                        className="button ghost compact"
                        onClick={() => act(getId(r), "cancel")}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                )}
                {r.status === "ACCEPTED" && (
                  <Link
                    className="button secondary compact"
                    to="/chat"
                    state={{ partnerId: getId(person) }}
                  >
                    <MessageCircle size={14} /> Chat
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <Empty
          title={`No ${tab} requests`}
          detail="When someone wants to exchange skills, their request will appear here."
        />
      )}
    </>
  );
}

export function MeetingsPage() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]),
    [sent, setSent] = useState([]),
    [received, setReceived] = useState([]),
    [showSchedule, setShowSchedule] = useState(false),
    [schedule, setSchedule] = useState({
      exchangeRequestId: "",
      scheduledAt: "",
      duration: 60,
      meetingLink: "",
      notes: "",
    }),
    [tab, setTab] = useState("SCHEDULED"),
    [loading, setLoading] = useState(true),
    [reportTarget, setReportTarget] = useState(null);
  const n = useNotice();
  const load = () =>
    Promise.all([sessionApi.mine(), exchangeApi.sent(), exchangeApi.received()])
      .then(([r, a, b]) => {
        setSessions(r.sessions || []);
        setSent(a.requests || []);
        setReceived(b.requests || []);
      })
      .catch(n.fail)
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);
  const action = async (s, kind) => {
    try {
      if (kind === "cancel")
        await sessionApi.cancel(getId(s), "Cancelled from the application");
      if (kind === "complete") await sessionApi.complete(getId(s));
      if (kind === "reschedule") {
        const suggested = new Date(new Date(s.scheduledAt).getTime() + 86400000)
          .toISOString()
          .slice(0, 16);
        const value = window.prompt(
          "Enter a new date and time (YYYY-MM-DDTHH:mm)",
          suggested,
        );
        if (!value) return;
        await sessionApi.reschedule(getId(s), {
          scheduledAt: new Date(value).toISOString(),
          duration: s.duration,
        });
      }
      n.success(
        `Session ${kind === "cancel" ? "cancelled" : kind === "complete" ? "completed" : "rescheduled"}.`,
      );
      await load();
    } catch (e) {
      n.fail(e);
    }
  };
  const accepted = [
    ...sent.map((r) => ({ ...r, side: "sent" })),
    ...received.map((r) => ({ ...r, side: "received" })),
  ].filter((r) => r.status === "ACCEPTED");
  const scheduleSession = async (e) => {
    e.preventDefault();
    const r = accepted.find((x) => getId(x) === schedule.exchangeRequestId);
    if (!r) return;
    const senderSide = r.side === "sent";
    const skill = senderSide ? r.skillToTeach : r.skillToLearn;
    try {
      await sessionApi.create({
        ...schedule,
        skillId: getId(skill),
        scheduledAt: new Date(schedule.scheduledAt).toISOString(),
        duration: Number(schedule.duration),
      });
      n.success("Session scheduled.");
      setShowSchedule(false);
      setSchedule({
        exchangeRequestId: "",
        scheduledAt: "",
        duration: 60,
        meetingLink: "",
        notes: "",
      });
      await load();
    } catch (e) {
      n.fail(e);
    }
  };
  const filtered = sessions.filter((s) => s.status === tab);
  return (
    <>
      <PageTitle
        eyebrow="LEARNING SESSIONS"
        title="Meetings"
        subtitle="Keep track of your upcoming and completed learning sessions."
        action={
          <button
            className="button primary"
            onClick={() => setShowSchedule(true)}
            disabled={!accepted.length}
          >
            <Plus size={16} /> Schedule session
          </button>
        }
      />
      <Feedback {...n} />
      {showSchedule && (
        <div className="modal-backdrop">
          <form className="modal-card stack-form" onSubmit={scheduleSession}>
            <div className="panel-heading">
              <h2>Schedule a learning session</h2>
              <button
                type="button"
                className="icon-button"
                onClick={() => setShowSchedule(false)}
              >
                <X size={17} />
              </button>
            </div>
            <label>
              Accepted exchange
              <select
                required
                value={schedule.exchangeRequestId}
                onChange={(e) =>
                  setSchedule({
                    ...schedule,
                    exchangeRequestId: e.target.value,
                  })
                }
              >
                <option value="">Choose partner and skill</option>
                {accepted.map((r) => (
                  <option key={getId(r)} value={getId(r)}>
                    {r.side === "sent"
                      ? r.receiver?.fullName || r.receiver?.username
                      : r.sender?.fullName || r.sender?.username}{" "}
                    ·{" "}
                    {r.side === "sent"
                      ? r.skillToTeach?.name
                      : r.skillToLearn?.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Date and time
              <input
                required
                type="datetime-local"
                min={new Date(Date.now() + 60000).toISOString().slice(0, 16)}
                value={schedule.scheduledAt}
                onChange={(e) =>
                  setSchedule({ ...schedule, scheduledAt: e.target.value })
                }
              />
            </label>
            <label>
              Duration
              <select
                value={schedule.duration}
                onChange={(e) =>
                  setSchedule({ ...schedule, duration: Number(e.target.value) })
                }
              >
                {[15, 30, 45, 60, 90, 120, 180, 240].map((x) => (
                  <option key={x} value={x}>
                    {x} minutes
                  </option>
                ))}
              </select>
            </label>
            <label>
              Meeting link (optional)
              <input
                type="url"
                placeholder="https://…"
                value={schedule.meetingLink}
                onChange={(e) =>
                  setSchedule({ ...schedule, meetingLink: e.target.value })
                }
              />
            </label>
            <label>
              Notes
              <textarea
                maxLength="500"
                value={schedule.notes}
                onChange={(e) =>
                  setSchedule({ ...schedule, notes: e.target.value })
                }
              />
            </label>
            <div className="button-row">
              <button
                type="button"
                className="button ghost"
                onClick={() => setShowSchedule(false)}
              >
                Cancel
              </button>
              <button className="button primary">Schedule</button>
            </div>
          </form>
        </div>
      )}
      <div className="tabs">
        {["SCHEDULED", "COMPLETED", "CANCELLED"].map((t) => (
          <button
            key={t}
            className={tab === t ? "selected" : ""}
            onClick={() => setTab(t)}
          >
            {t[0] + t.slice(1).toLowerCase()}{" "}
            <span>{sessions.filter((s) => s.status === t).length}</span>
          </button>
        ))}
      </div>
      {loading ? (
        <div className="loading">Loading sessions…</div>
      ) : filtered.length ? (
        <div className="session-list">
          {filtered.map((s) => {
            const other =
              getId(s.teacher) === getId(user) ? s.learner : s.teacher;
            return (
              <article className="session-card" key={getId(s)}>
                <div className="session-date">
                  <b>
                    {new Date(s.scheduledAt).toLocaleDateString(undefined, {
                      day: "2-digit",
                    })}
                  </b>
                  <span>
                    {new Date(s.scheduledAt).toLocaleDateString(undefined, {
                      month: "short",
                    })}
                  </span>
                </div>
                <div className="grow">
                  <div className="request-title">
                    <h3>{s.skill?.name || "Learning session"}</h3>
                    <Chip>{s.status}</Chip>
                  </div>
                  <p>
                    With {other?.fullName || other?.username || "your partner"}
                  </p>
                  <small>
                    <Clock3 size={13} /> {dateLabel(s.scheduledAt)} ·{" "}
                    {s.duration} minutes
                  </small>
                  {s.notes && <small>{s.notes}</small>}
                </div>
                <div className="button-row">
                  {s.meetingLink && (
                    <a
                      className="button primary compact"
                      href={s.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Video size={14} /> Join
                    </a>
                  )}
                  {s.status === "SCHEDULED" && (
                    <button
                      className="button ghost compact"
                      onClick={() => action(s, "reschedule")}
                    >
                      Reschedule
                    </button>
                  )}
                  {s.status === "SCHEDULED" && (
                    <button
                      className="button ghost compact"
                      onClick={() => action(s, "cancel")}
                    >
                      Cancel
                    </button>
                  )}
                  {s.status === "SCHEDULED" &&
                    getId(s.teacher) === getId(user) &&
                    new Date(s.scheduledAt) <= new Date() && (
                      <button
                        className="button secondary compact"
                        onClick={() => action(s, "complete")}
                      >
                        Complete
                      </button>
                    )}
                  <button
                    type="button"
                    className="button ghost compact"
                    onClick={() =>
                      setReportTarget({
                        targetType: "SESSION",
                        targetId: getId(s),
                      })
                    }
                    disabled={!getId(s)}
                  >
                    Report Session
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <Empty
          title={`No ${tab.toLowerCase()} sessions`}
          detail="Your scheduled learning sessions will be listed here."
        />
      )}
      {reportTarget && (
        <ReportModal
          targetType={reportTarget.targetType}
          targetId={reportTarget.targetId}
          onClose={() => setReportTarget(null)}
          onSuccess={n.success}
          onSuccess={n.success}
        />
      )}
    </>
  );
}

export function ChatPage() {
  const { user } = useAuth();
  const location = useLocation();
  const requestedPartnerId = location.state?.partnerId || "";
  const [conversations, setConversations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [socketReady, setSocketReady] = useState(false);
  const n = useNotice();

  const loadConvos = useCallback(
    async (showLoader = false) => {
      if (showLoader) setLoading(true);
      try {
        const [chatResult, sentResult, receivedResult] = await Promise.all([
          messageApi.conversations(),
          exchangeApi.sent(),
          exchangeApi.received(),
        ]);

        const existing = Array.isArray(chatResult?.conversations)
          ? chatResult.conversations
          : [];
        const accepted = [
          ...(sentResult?.requests || [])
            .filter((r) => r?.status === "ACCEPTED" && r?.receiver)
            .map((r) => ({ request: r, partner: r.receiver })),
          ...(receivedResult?.requests || [])
            .filter((r) => r?.status === "ACCEPTED" && r?.sender)
            .map((r) => ({ request: r, partner: r.sender })),
        ];

        // One conversation per partner, retaining every accepted request ID.
        const grouped = new Map();
        accepted.forEach(({ request, partner }) => {
          const partnerId = getId(partner);
          const requestId = getId(request);
          if (!partnerId || !requestId) return;
          if (!grouped.has(partnerId)) {
            grouped.set(partnerId, {
              user: partner,
              requestIds: [],
              latestRequestAt: 0,
            });
          }
          const group = grouped.get(partnerId);
          if (!group.requestIds.includes(requestId))
            group.requestIds.push(requestId);
          const createdAt = new Date(
            request.updatedAt || request.createdAt || 0,
          ).getTime();
          group.latestRequestAt = Math.max(
            group.latestRequestAt,
            createdAt || 0,
          );
        });

        const next = Array.from(grouped.entries()).map(([partnerId, group]) => {
          const existingConversation = existing.find(
            (conversation) => getId(conversation?.user) === partnerId,
          );
          const latestMessageRequestId = getId(
            existingConversation?.lastMessage?.exchangeRequest,
          );
          // Use the request associated with the latest message for sending when possible.
          const requestId = group.requestIds.includes(latestMessageRequestId)
            ? latestMessageRequestId
            : group.requestIds[group.requestIds.length - 1];
          return {
            ...existingConversation,
            user: existingConversation?.user || group.user,
            requestIds: group.requestIds,
            exchangeRequestId: requestId,
            lastMessage: existingConversation?.lastMessage || null,
            unreadCount: existingConversation?.unreadCount || 0,
          };
        });

        // Preserve older message threads if their request is no longer in the accepted list.
        existing.forEach((conversation) => {
          const partnerId = getId(conversation?.user);
          const requestId = getId(conversation?.lastMessage?.exchangeRequest);
          if (partnerId && requestId && !grouped.has(partnerId)) {
            next.push({
              ...conversation,
              requestIds: [requestId],
              exchangeRequestId: requestId,
            });
          }
        });

        setConversations(next);
        setSelected((current) => {
          const targetId = requestedPartnerId || getId(current?.user);
          if (targetId)
            return (
              next.find((item) => getId(item.user) === targetId) || current
            );
          return current || null;
        });
      } catch (error) {
        n.fail(error);
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [requestedPartnerId],
  );

  useEffect(() => {
    loadConvos(true);
    const refreshOnFocus = () => loadConvos(false);
    window.addEventListener("focus", refreshOnFocus);
    return () => window.removeEventListener("focus", refreshOnFocus);
  }, [loadConvos]);

  const partner = selected?.user;
  const partnerId = getId(partner);
  const requestIds = selected?.requestIds?.length
    ? selected.requestIds
    : selected?.exchangeRequestId
      ? [selected.exchangeRequestId]
      : [];
  const requestId =
    selected?.exchangeRequestId || requestIds[requestIds.length - 1] || "";
  const requestIdsKey = requestIds.join(",");

  const loadMessages = useCallback(async () => {
    if (!partnerId || !requestIds.length) {
      setMessages([]);
      return;
    }
    try {
      const results = await Promise.all(
        requestIds.map((id) => messageApi.messages(partnerId, id)),
      );
      const byMessageId = new Map();
      results.forEach((result) => {
        (Array.isArray(result?.messages) ? result.messages : []).forEach(
          (message) => {
            const id = getId(message);
            const key =
              id ||
              `${getId(message.sender)}-${message.createdAt}-${message.content}`;
            byMessageId.set(key, message);
          },
        );
      });
      const combined = Array.from(byMessageId.values()).sort(
        (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
      );
      setMessages(combined);

      await Promise.all(requestIds.map((id) => messageApi.read(partnerId, id)));
      setConversations((current) =>
        current.map((conversation) =>
          getId(conversation.user) === partnerId
            ? { ...conversation, unreadCount: 0 }
            : conversation,
        ),
      );
    } catch (error) {
      n.fail(error);
    }
  }, [partnerId, requestIdsKey]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return undefined;

    const onConnect = () => setSocketReady(false);
    const onDisconnect = () => setSocketReady(false);
    const onNewMessage = (message) => {
      const incomingRequestId = getId(message?.exchangeRequest);
      if (!requestIds.includes(incomingRequestId)) return;
      const senderId = getId(message?.sender);
      const receiverId = getId(message?.receiver);
      if (senderId !== partnerId && receiverId !== partnerId) return;

      setMessages((current) => {
        const messageId = getId(message);
        if (messageId && current.some((item) => getId(item) === messageId))
          return current;
        return [...current, message].sort(
          (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
        );
      });
      if (partnerId) {
        messageApi
          .read(partnerId, incomingRequestId)
          .catch((error) => n.fail(error));
      }
      setConversations((current) =>
        current.map((conversation) =>
          getId(conversation.user) === partnerId
            ? { ...conversation, lastMessage: message, unreadCount: 0 }
            : conversation,
        ),
      );
    };

    if (socket.connected) setSocketReady(true);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("new_message", onNewMessage);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("new_message", onNewMessage);
    };
  }, [partnerId, requestIdsKey]);

  // Join every accepted exchange room belonging to the selected partner.
  useEffect(() => {
    if (!partnerId || !requestIds.length) {
      setSocketReady(false);
      return undefined;
    }
    const socket = getSocket() || connectSocket();
    if (!socket) {
      setSocketReady(false);
      return undefined;
    }

    let cancelled = false;
    const joinRooms = () => {
      let completed = 0;
      let allJoined = true;
      requestIds.forEach((id) => {
        socket.emit(
          "join_conversation",
          { exchangeRequestId: id },
          (response) => {
            if (cancelled) return;
            if (!response?.success) {
              allJoined = false;
              n.fail({
                message:
                  response?.message || "Unable to join this conversation.",
              });
            }
            completed += 1;
            if (completed === requestIds.length) setSocketReady(allJoined);
          },
        );
      });
    };

    if (socket.connected) joinRooms();
    else socket.once("connect", joinRooms);
    return () => {
      cancelled = true;
      socket.off("connect", joinRooms);
    };
  }, [partnerId, requestIdsKey]);

  const send = async (event) => {
    event.preventDefault();
    const content = draft.trim();
    if (!content || !partnerId || !requestId || sending) return;

    const socket = getSocket() || connectSocket();
    if (!socket?.connected) {
      n.fail({
        message: "Chat is reconnecting. Please try again in a moment.",
      });
      return;
    }

    setSending(true);
    socket.emit(
      "send_message",
      { receiverId: partnerId, exchangeRequestId: requestId, content },
      async (response) => {
        if (!response?.success) {
          n.fail({
            message: response?.message || "Message could not be sent.",
          });
          setSending(false);
          return;
        }
        const sentMessage = response.data || response.message;
        if (sentMessage) {
          setMessages((current) => {
            const sentId = getId(sentMessage);
            if (sentId && current.some((item) => getId(item) === sentId))
              return current;
            return [...current, sentMessage].sort(
              (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
            );
          });
          setConversations((current) =>
            current.map((conversation) =>
              getId(conversation.user) === partnerId
                ? { ...conversation, lastMessage: sentMessage }
                : conversation,
            ),
          );
        }
        setDraft("");
        setSending(false);
        await loadConvos(false);
      },
    );
  };

  return (
    <>
      <PageTitle
        eyebrow="MESSAGES"
        title="Chat"
        subtitle="Continue the conversation with your accepted exchange partners."
        action={
          <button
            type="button"
            className="button secondary"
            onClick={() => loadConvos(true)}
            disabled={loading}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        }
      />
      <Feedback {...n} />
      <div className="chat-layout">
        <aside className="chat-contacts">
          <div className="chat-search">
            <Search size={15} />
            <span>Conversations</span>
          </div>
          {loading ? (
            <div className="loading">Loading conversations…</div>
          ) : conversations.length ? (
            conversations.map((conversation) => {
              const contactKey = getId(conversation.user);
              const isActive = selected && getId(selected.user) === contactKey;
              return (
                <button
                  type="button"
                  className={`contact ${isActive ? "contact-active" : ""}`}
                  key={contactKey}
                  onClick={() => setSelected(conversation)}
                >
                  <Avatar user={conversation.user} />
                  <span className="grow">
                    <b>
                      {conversation.user?.fullName ||
                        conversation.user?.username ||
                        "Skill exchange partner"}
                    </b>
                    <small>
                      {conversation.lastMessage?.content ||
                        "Start a conversation"}
                    </small>
                  </span>
                  {conversation.unreadCount > 0 && (
                    <i className="unread">{conversation.unreadCount}</i>
                  )}
                </button>
              );
            })
          ) : (
            <Empty
              title="No conversations"
              detail="Accepted exchange partners will appear here. If you just accepted a request, press Refresh."
            />
          )}
        </aside>

        <section className="chat-thread">
          {selected ? (
            <>
              <div className="thread-head">
                <Avatar user={partner} />
                <div className="grow">
                  <b>{partner?.fullName || partner?.username}</b>
                  <small>
                    {socketReady
                      ? "Connected · Accepted skill exchange partner"
                      : "Connecting…"}
                  </small>
                </div>
                <Link
                  to={`/profile/${partner?.username}`}
                  className="icon-button"
                  title="View profile"
                >
                  <UserRound size={18} />
                </Link>
              </div>
              <div className="message-list">
                {messages.length ? (
                  messages.map((message) => (
                    <div
                      key={getId(message)}
                      className={`message-bubble ${getId(message.sender) === getId(user) ? "mine" : ""}`}
                    >
                      <p>{message.content}</p>
                      <small>
                        {message.createdAt
                          ? new Date(message.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Sending…"}
                      </small>
                    </div>
                  ))
                ) : (
                  <Empty
                    title="Start the conversation"
                    detail={`Say hello to ${partner?.fullName || partner?.username || "your partner"}.`}
                  />
                )}
              </div>
              <form className="message-compose" onSubmit={send}>
                <input
                  placeholder="Write a message…"
                  value={draft}
                  maxLength={2000}
                  onChange={(event) => setDraft(event.target.value)}
                />
                <button
                  type="submit"
                  className="button primary"
                  disabled={!draft.trim() || sending || !socketReady}
                >
                  <Send size={16} /> {sending ? "Sending…" : "Send"}
                </button>
              </form>
            </>
          ) : (
            <Empty
              title="Select a conversation"
              detail="Choose an accepted exchange partner to view messages."
            />
          )}
        </section>
      </div>
    </>
  );
}

export function ProfilePage({ username }) {
  const { user, refreshSession } = useAuth();
  const own = !username || username === user?.username;
  const [profile, setProfile] = useState(user || {});
  const [busy, setBusy] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const n = useNotice();
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      try {
        if (own) {
          const [skills] = await Promise.all([skillApi.mine()]);

          if (active) {
            setProfile({
              ...user,
              skillsToTeach: skills.skillsToTeach || [],
              skillsToLearn: skills.skillsToLearn || [],
            });
          }
        } else if (username) {
          const response = await userApi.publicProfile(username);

          if (active) {
            setProfile(response.user || {});
          }
        }
      } catch (error) {
        if (active) n.fail(error);
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [username, user, own]);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await userApi.update({
        fullName: profile.fullName,
        username: profile.username,
        bio: profile.bio || "",
        location: profile.location || "",
      });
      await refreshSession();
      n.success("Profile updated successfully.");
    } catch (e) {
      n.fail(e);
    } finally {
      setBusy(false);
    }
  };
  const upload = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const r = await userApi.uploadImage(f);
      setProfile({ ...profile, ...r.user });
      await refreshSession();
      n.success("Profile photo updated.");
    } catch (e) {
      n.fail(e);
    }
  };
  const change = async (e) => {
    e.preventDefault();
    try {
      await userApi.changePassword(password);
      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      n.success("Password changed. Please sign in again if prompted.");
    } catch (e) {
      n.fail(e);
    }
  };
  return (
    <>
      <PageTitle
        eyebrow="ACCOUNT"
        title={own ? "My profile" : profile.fullName || "Member profile"}
        subtitle={
          own
            ? "Manage your public profile and account information."
            : "Get to know this skill exchange member."
        }
      />
      <Feedback {...n} />
      {!own ? (
        <div className="public-profile">
          <section className="public-profile-hero">
            <div className="public-profile-cover" />
            <div className="public-profile-identity">
              <Avatar user={profile} size="large" />
              <div className="public-profile-intro">
                <span className="public-profile-kicker">SKILL EXCHANGER MEMBER</span>
                <h2>{profile.fullName || profile.username || "Community member"}</h2>
                <p className="public-profile-username">@{profile.username || "member"}</p>
                <p className="public-profile-location">
                  <MapPin size={15} /> {profile.location || "Location not specified"}
                </p>
              </div>
              <div className="public-profile-actions">
                <Link
                  className="button primary"
                  to="/chat"
                  state={{ partnerId: getId(profile) }}
                >
                  <MessageCircle size={16} /> Message
                </Link>
                <button
                  type="button"
                  className="button ghost"
                  onClick={() => setShowReport(true)}
                  disabled={!getId(profile)}
                >
                  Report user
                </button>
              </div>
            </div>
            <div className="public-profile-bio">
              <h3>About</h3>
              <p>{profile.bio || "This member hasn't added a bio yet. Check out their skills and see what you could learn together."}</p>
            </div>
          </section>

          <div className="public-profile-content">
            <section className="panel public-skills-panel">
              <div className="public-section-heading">
                <div>
                  <span className="public-section-icon teach"><BookOpen size={18} /></span>
                  <h2>Skills they can teach</h2>
                  <p>Knowledge this member is happy to share</p>
                </div>
                <span className="public-skill-count">{(profile.skillsToTeach || []).length}</span>
              </div>
              {(profile.skillsToTeach || []).length ? (
                <div className="public-skill-grid">
                  {profile.skillsToTeach.map((s) => (
                    <div className="public-skill-card" key={getId(s) || s.name}>
                      <span className="public-skill-dot" />
                      <div><b>{s.name}</b><small>{s.category || "Skill"}</small></div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty title="No teaching skills yet" detail="This member hasn't listed any skills they can teach." />
              )}
            </section>

            <section className="panel public-skills-panel">
              <div className="public-section-heading">
                <div>
                  <span className="public-section-icon learn"><GraduationCap size={18} /></span>
                  <h2>Skills they want to learn</h2>
                  <p>Topics this member is interested in</p>
                </div>
                <span className="public-skill-count">{(profile.skillsToLearn || []).length}</span>
              </div>
              {(profile.skillsToLearn || []).length ? (
                <div className="public-skill-grid">
                  {profile.skillsToLearn.map((s) => (
                    <div className="public-skill-card" key={getId(s) || s.name}>
                      <span className="public-skill-dot learn-dot" />
                      <div><b>{s.name}</b><small>{s.category || "Learning goal"}</small></div>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty title="No learning goals yet" detail="This member hasn't added any learning goals." />
              )}
            </section>
          </div>
        </div>
      ) : (
      <div className="profile-layout">
        <Panel title="Profile information">
          <form className="stack-form" onSubmit={save}>
            {own ? (
              <>
                <label>
                  Full name
                  <input
                    required
                    value={profile.fullName || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, fullName: e.target.value })
                    }
                  />
                </label>
                <label>
                  Username
                  <input
                    required
                    minLength="3"
                    value={profile.username || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, username: e.target.value })
                    }
                  />
                </label>
                <label>
                  Email
                  <input disabled value={profile.email || ""} />
                </label>
                <label>
                  Location
                  <input
                    value={profile.location || ""}
                    placeholder="City, country"
                    onChange={(e) =>
                      setProfile({ ...profile, location: e.target.value })
                    }
                  />
                </label>
                <label>
                  Bio
                  <textarea
                    maxLength="500"
                    value={profile.bio || ""}
                    placeholder="Tell the community about yourself…"
                    onChange={(e) =>
                      setProfile({ ...profile, bio: e.target.value })
                    }
                  />
                </label>
                <button className="button primary" disabled={busy}>
                  <Save size={16} /> Save changes
                </button>
              </>
            ) : (
              <>
                <p>{profile.bio || "This member hasn't added a bio yet."}</p>
                <p>
                  <MapPin size={15} />{" "}
                  {profile.location || "Location not specified"}
                </p>
                <button
                  type="button"
                  className="button ghost compact"
                  onClick={() => setShowReport(true)}
                  disabled={!getId(profile)}
                >
                  Report User
                </button>
              </>
            )}
          </form>
        </Panel>
        <div className="profile-side">
          <Panel title="Profile photo">
            <div className="photo-box">
              <Avatar user={profile} size="large" />
              {own && (
                <>
                  <label className="button secondary compact upload-button">
                    <Camera size={15} /> Upload photo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={upload}
                      hidden
                    />
                  </label>
                  {profile.profileImage && (
                    <button
                      className="button ghost compact"
                      onClick={async () => {
                        try {
                          await userApi.deleteImage();
                          setProfile({ ...profile, profileImage: "" });
                          await refreshSession();
                        } catch (e) {
                          n.fail(e);
                        }
                      }}
                    >
                      Remove photo
                    </button>
                  )}
                </>
              )}
            </div>
          </Panel>
          <Panel title="Skills">
            <b>Can teach</b>
            <div className="chip-wrap">
              {(profile.skillsToTeach || []).map((s) => (
                <Chip key={getId(s)}>{s.name}</Chip>
              ))}
            </div>
            <b className="block-gap">Wants to learn</b>
            <div className="chip-wrap">
              {(profile.skillsToLearn || []).map((s) => (
                <Chip key={getId(s)}>{s.name}</Chip>
              ))}
            </div>
          </Panel>
          {own && (
            <Panel title="Change password">
              <form className="stack-form" onSubmit={change}>
                {["currentPassword", "newPassword", "confirmPassword"].map(
                  (k, i) => (
                    <label key={k}>
                      {
                        [
                          "Current password",
                          "New password",
                          "Confirm new password",
                        ][i]
                      }
                      <input
                        type="password"
                        required
                        minLength={i ? 8 : 1}
                        value={password[k]}
                        onChange={(e) =>
                          setPassword({ ...password, [k]: e.target.value })
                        }
                      />
                    </label>
                  ),
                )}
                <button className="button secondary">Update password</button>
              </form>
            </Panel>
          )}
        </div>
      </div>
      )}
      {showReport && (
        <ReportModal
          targetType="USER"
          targetId={getId(profile)}
          onClose={() => setShowReport(false)}
          onSuccess={n.success}
        />
      )}
    </>
  );
}

export function ReviewsPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [reportTarget, setReportTarget] = useState(null);
  const [form, setForm] = useState({ sessionId: "", rating: 5, comment: "" });
  const n = useNotice();
  const load = () =>
    Promise.all([reviewApi.list(user?.username), sessionApi.mine()])
      .then(([a, b]) => {
        setData(a);
        setSessions((b.sessions || []).filter((s) => s.status === "COMPLETED"));
      })
      .catch(n.fail);
  useEffect(() => {
    if (user?.username) load();
  }, [user]);
  const submit = async (e) => {
    e.preventDefault();
    try {
      await reviewApi.create(form);
      setForm({ sessionId: "", rating: 5, comment: "" });
      n.success("Review submitted.");
      await load();
    } catch (e) {
      n.fail(e);
    }
  };
  return (
    <>
      <PageTitle
        eyebrow="COMMUNITY FEEDBACK"
        title="Ratings & reviews"
        subtitle="See feedback from your learning partners and review completed sessions."
      />
      <Feedback {...n} />
      <div className="stats-grid">
        <Stat
          icon={Star}
          label="Average rating"
          value={data?.averageRating ?? "—"}
          sub="Out of 5"
        />
        <Stat
          icon={MessageCircle}
          label="Reviews received"
          value={data?.totalReviews ?? 0}
          sub="Community feedback"
        />
      </div>
      <div className="content-two">
        <Panel title="Received reviews">
          {data?.reviews?.length ? (
            data.reviews.map((r) => (
              <div className="review-row" key={getId(r)}>
                <Avatar user={r.reviewer} />
                <div className="grow">
                  <b>{r.reviewer?.fullName || r.reviewer?.username}</b>
                  <div className="stars">
                    {"★".repeat(r.rating)}
                    {"☆".repeat(5 - r.rating)}
                  </div>
                  <p>{r.comment}</p>
                  <button
                    type="button"
                    className="button ghost compact"
                    onClick={() =>
                      setReportTarget({
                        targetType: "REVIEW",
                        targetId: getId(r),
                      })
                    }
                    disabled={!getId(r)}
                  >
                    Report Review
                  </button>
                </div>
              </div>
            ))
          ) : (
            <Empty title="No reviews yet" />
          )}
        </Panel>
        <Panel title="Review a completed session">
          <form className="stack-form" onSubmit={submit}>
            <label>
              Completed session
              <select
                required
                value={form.sessionId}
                onChange={(e) =>
                  setForm({ ...form, sessionId: e.target.value })
                }
              >
                <option value="">Select session</option>
                {sessions.map((s) => (
                  <option key={getId(s)} value={getId(s)}>
                    {s.skill?.name || "Session"} · {dateLabel(s.scheduledAt)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Rating
              <select
                value={form.rating}
                onChange={(e) =>
                  setForm({ ...form, rating: Number(e.target.value) })
                }
              >
                {[5, 4, 3, 2, 1].map((v) => (
                  <option key={v} value={v}>
                    {v} stars
                  </option>
                ))}
              </select>
            </label>
            <label>
              Your review
              <textarea
                required
                minLength="5"
                maxLength="1000"
                value={form.comment}
                onChange={(e) => setForm({ ...form, comment: e.target.value })}
              />
            </label>
            <button className="button primary">Submit review</button>
          </form>
        </Panel>
      </div>
      {reportTarget && (
        <ReportModal
          targetType={reportTarget.targetType}
          targetId={reportTarget.targetId}
          onClose={() => setReportTarget(null)}
        />
      )}
    </>
  );
}
export function PortfolioPage() {
  const { user } = useAuth();
  const [skills, setSkills] = useState({
    skillsToTeach: [],
    skillsToLearn: [],
  });
  const [sessions, setSessions] = useState([]);
  const [reviews, setReviews] = useState(null);
  useEffect(() => {
    Promise.allSettled([
      skillApi.mine(),
      sessionApi.mine(),
      reviewApi.list(user?.username),
    ]).then(([a, b, c]) => {
      if (a.status === "fulfilled") setSkills(a.value);
      if (b.status === "fulfilled") setSessions(b.value.sessions || []);
      if (c.status === "fulfilled") setReviews(c.value);
    });
  }, [user]);
  return (
    <>
      <PageTitle
        eyebrow="YOUR JOURNEY"
        title="Skill portfolio"
        subtitle="A snapshot of the knowledge you share and the skills you are building."
      />
      <div className="stats-grid">
        <Stat
          icon={BookOpen}
          label="Skills taught"
          value={skills.skillsToTeach?.length || 0}
          sub="Knowledge shared"
        />
        <Stat
          icon={GraduationCap}
          label="Skills learning"
          value={skills.skillsToLearn?.length || 0}
          sub="Goals in progress"
        />
        <Stat
          icon={Check}
          label="Sessions completed"
          value={sessions.filter((s) => s.status === "COMPLETED").length}
          sub="Learning milestones"
        />
        <Stat
          icon={Star}
          label="Average rating"
          value={reviews?.averageRating ?? "—"}
          sub={`${reviews?.totalReviews || 0} reviews`}
        />
      </div>
      <div className="content-two">
        <Panel title="Skills I share">
          <div className="chip-wrap">
            {skills.skillsToTeach?.length
              ? skills.skillsToTeach.map((s) => (
                  <Chip key={getId(s)}>{s.name}</Chip>
                ))
              : "Add skills you can teach."}
          </div>
        </Panel>
        <Panel title="Skills I am learning">
          <div className="chip-wrap">
            {skills.skillsToLearn?.length
              ? skills.skillsToLearn.map((s) => (
                  <Chip key={getId(s)}>{s.name}</Chip>
                ))
              : "Add your learning goals."}
          </div>
        </Panel>
      </div>
      <Panel title="Session history">
        {sessions.length ? (
          sessions.map((s) => (
            <div className="list-row" key={getId(s)}>
              <span className="list-icon">
                <CalendarDays size={18} />
              </span>
              <div className="grow">
                <b>{s.skill?.name || "Learning session"}</b>
                <small>{dateLabel(s.scheduledAt)}</small>
              </div>
              <Chip>{s.status}</Chip>
            </div>
          ))
        ) : (
          <Empty title="No session history yet" />
        )}
      </Panel>
    </>
  );
}
export function SettingsPage() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  return (
    <>
      <PageTitle
        eyebrow="PREFERENCES"
        title="Settings"
        subtitle="Manage your account and sign-in preferences."
      />
      <Panel title="Account">
        <div className="settings-row">
          <div>
            <b>Password and security</b>
            <p>Update your password from your profile page.</p>
          </div>
          <Link className="button secondary compact" to="/profile">
            Open profile
          </Link>
        </div>
        <div className="settings-row">
          <div>
            <b>Sign out</b>
            <p>End your current Skill Exchanger session.</p>
          </div>
          <button
            className="button ghost compact"
            onClick={async () => {
              await signOut();
              navigate("/signin");
            }}
          >
            Log out
          </button>
        </div>
      </Panel>
      <Panel title="Platform capabilities">
        <p className="muted">
          Notification preferences and other account capabilities can be managed
          as the platform grows.
        </p>
      </Panel>
    </>
  );
}

export function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");

  const n = useNotice();
  const { latestNotification } = useNotifications();

  // Load existing notification history.
  const load = useCallback(async () => {
    try {
      const response = await notificationApi.list();
      const fetchedNotifications = response.notifications || [];

      setNotifications((current) => {
        // Merge API results with notifications received in real time.
        const merged = new Map();

        fetchedNotifications.forEach((item) => {
          merged.set(getId(item), item);
        });

        current.forEach((item) => {
          const id = getId(item);

          // Preserve notifications received while the API request was running.
          if (!merged.has(id)) {
            merged.set(id, item);
          }
        });

        return Array.from(merged.values()).sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
        );
      });
    } catch (error) {
      n.fail(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Add incoming Socket.IO notifications immediately.
  useEffect(() => {
    if (!latestNotification?._id) return;

    setNotifications((current) => {
      const id = getId(latestNotification);

      const exists = current.some((item) => getId(item) === id);

      if (exists) return current;

      return [latestNotification, ...current];
    });
  }, [latestNotification]);

  // Mark one notification as read.
  const markRead = async (notification) => {
    if (notification.isRead) return;

    const id = getId(notification);
    setWorkingId(id);

    try {
      await notificationApi.markRead(id);

      setNotifications((items) =>
        items.map((item) =>
          getId(item) === id ? { ...item, isRead: true } : item,
        ),
      );
    } catch (error) {
      n.fail(error);
    } finally {
      setWorkingId("");
    }
  };

  // Mark all notifications as read.
  const markAllRead = async () => {
    setWorkingId("all");

    try {
      await notificationApi.markAllRead();

      setNotifications((items) =>
        items.map((item) => ({
          ...item,
          isRead: true,
        })),
      );

      n.success("All notifications marked as read.");
    } catch (error) {
      n.fail(error);
    } finally {
      setWorkingId("");
    }
  };

  // Delete a notification.
  const remove = async (notification) => {
    const id = getId(notification);
    setWorkingId(id);

    try {
      await notificationApi.delete(id);

      setNotifications((items) => items.filter((item) => getId(item) !== id));
    } catch (error) {
      n.fail(error);
    } finally {
      setWorkingId("");
    }
  };

  const unreadCount = notifications.filter((item) => !item.isRead).length;

  return (
    <>
      <PageTitle
        eyebrow="ACTIVITY"
        title="Notifications"
        subtitle="Updates about exchange requests, messages, sessions and reviews."
        action={
          <button
            className="button secondary"
            onClick={markAllRead}
            disabled={!unreadCount || workingId === "all"}
          >
            <Check size={15} />
            {workingId === "all" ? "Updating…" : "Mark all as read"}
          </button>
        }
      />

      <Feedback {...n} />

      {loading ? (
        <div className="loading">Loading notifications…</div>
      ) : notifications.length ? (
        <Panel title={`All notifications (${notifications.length})`}>
          <div className="simple-list">
            {notifications.map((item) => (
              <article
                className="list-row"
                key={getId(item)}
                style={{
                  opacity: item.isRead ? 0.72 : 1,
                }}
              >
                <span className="list-icon">
                  <Bell size={18} />
                </span>

                <div className="grow">
                  <div className="request-title">
                    <b>{item.title || "New Notification"}</b>

                    {!item.isRead && <Chip>New</Chip>}
                  </div>

                  <p>{item.message}</p>

                  <small>{dateLabel(item.createdAt)}</small>
                </div>

                <div className="button-row">
                  {!item.isRead && (
                    <button
                      className="button secondary compact"
                      onClick={() => markRead(item)}
                      disabled={workingId === getId(item)}
                    >
                      Mark read
                    </button>
                  )}

                  <button
                    className="button ghost compact"
                    onClick={() => remove(item)}
                    disabled={workingId === getId(item)}
                    aria-label="Delete notification"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </Panel>
      ) : (
        <Empty
          title="No notifications yet"
          detail="Your updates will appear here."
        />
      )}
    </>
  );
}
