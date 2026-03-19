import React, { useState, useEffect, useRef } from "react";
import { supabase } from "../supabaseClient";
import ProgressCard from "../components/ProgressCard";
import CertificatesSection from "../components/CertificatesSection";
import BadgeCard from "../components/BadgeCard";
import StarPopup from "../components/StarPopup";
import SkeletonCard from "../components/SkeletonCard";
import useUser from "../hooks/useUser";
import {
  BADGE_DEFINITIONS,
  getLevelConfig,
  formatDate,
  deduplicateCertificates,
} from "../utils/helpers";
import "../styles/dashboard.css";

// ── Change this to any valid id from your profiles table ──
const USER_ID = "14f0edf9-7c68-48d6-b7f5-7a82f85e38d7";

const NAV_ITEMS = [
  { id: "dashboard", label: "Courses" },
  { id: "progress", label: "Enrolled Courses" },
  { id: "achievements", label: "Achievements" },
  { id: "certificates", label: "Certificates" },
];

// ─── STAT CARD ────────────────────────────────────────────
const StatCard = ({ icon, value, label, color, delay }) => (
  <div className="stat-card" style={{ "--sc": color, animationDelay: delay }}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-body">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  </div>
);

// ─── SECTION WRAPPER ──────────────────────────────────────
const Section = ({ icon, title, subtitle, iconBg, children }) => (
  <section className="page-section">
    <div className="section-head">
      <div className="section-head-left">
        <div className="section-icon" style={{ background: iconBg || "#ede8f5" }}>
          {icon}
        </div>
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-sub">{subtitle}</p>}
        </div>
      </div>
    </div>
    {children}
  </section>
);

const ProgressPage = ({ enrollments, lessonProgress, courseProgressMap }) => {
  const [filter, setFilter] = useState("all");
  const filtered = enrollments.filter((e) => {
    const enrollmentProgress = Number(e.progress_percentage ?? courseProgressMap?.[e.course_id] ?? 0);
    if (filter === "completed") return e.status === "completed" || enrollmentProgress >= 100;
    if (filter === "active") return e.status === "active" && enrollmentProgress < 100;
    return true;
  });

  return (
    <Section
      icon="📘"
      iconBg="#e8f5ff"
      title="Enrolled Courses"
      subtitle="Track your enrolled courses and progress"
    >
      <div className="filter-row">
        {["all", "active", "completed"].map((f) => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? "active" : ""}`}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            <span className="filter-n">{f === "all" ? enrollments.length : filtered.length}</span>
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state">
          <span>📭</span>
          <p>No courses in this category.</p>
        </div>
      ) : (
        <div className="cards-grid">
          {filtered.map((enr) => (
            <ProgressCard
              key={enr.id}
              enrollment={enr}
              fallbackPercent={courseProgressMap?.[enr.course_id] ?? 0}
            />
          ))}
        </div>
      )}
    </Section>
  );
};

const AchievementsPanel = ({ stats }) => {
  const earned = BADGE_DEFINITIONS.filter((b) => (stats[b.type] || 0) >= b.need);
  return (
    <div className="achievements-panel">
      {earned.length === 0 ? (
        <div className="empty-state">
          <span>🏅</span>
          <p>No achievements unlocked yet. Keep learning!</p>
        </div>
      ) : (
        <div className="badges-grid">
          {earned.map((badge) => (
            <BadgeCard key={badge.id} badge={badge} stats={stats} />
          ))}
        </div>
      )}
    </div>
  );
};

// ─── DASHBOARD HOME ───────────────────────────────────────
const DashboardHome = ({ profile, enrollments, lessonProgress, certificates, stats, setStarPopup, userId }) => {
  const prevRef = useRef(stats.completedCourses);

  useEffect(() => {
    if (
      stats.completedCourses > 0 &&
      stats.completedCourses !== prevRef.current
    ) {
      setStarPopup({
        show: true,
        message: "Course Completed!",
        subtext: `You've finished ${stats.completedCourses} course${
          stats.completedCourses > 1 ? "s" : ""
        }! 🚀`,
      });
    }
    prevRef.current = stats.completedCourses;
  }, [stats.completedCourses, setStarPopup]);

  const uniqueCerts = deduplicateCertificates(certificates);

  const learnerNameRaw =
    (profile?.role === "student" ? profile?.full_name : null) ||
    profile?.full_name ||
    profile?.username ||
    profile?.name ||
    (profile?.email ? profile.email.split("@")[0] : "") ||
    "";

  const learnerName = learnerNameRaw || "KronoLearner";

  const enrolledCourses = enrollments?.length || 0;

  console.log("Profile data:", profile);
  console.log("Learner name:", learnerName);
  console.log("Enrollments population:", enrollments);
  console.log("Certificates population:", certificates);

  const fallbackInfo = (
    <div style={{ padding: "8px 12px", margin: "8px 0", background: "#fff3cc", color: "#7a5d00", borderRadius: "8px" }}>
      <strong>Profile fallback active:</strong> set `full_name` or `username` in your DB row.
    </div>
  );

  return (
    <>
      {/* Welcome */}
      <div className="welcome-banner">
        <div className="welcome-left">
          <p className="welcome-greeting">Good to see you 👋</p>
          <h1 className="welcome-name">{learnerName}</h1>
          <p className="welcome-role">
            {profile?.role || "student"}
          </p>
          {!learnerNameRaw && fallbackInfo}
        </div>
        <div className="welcome-orb" />
      </div>

      <div className="enrolled-summary" style={{ marginBottom: "14px", fontSize: "14px", color: "#4e5b84" }}>
        Total courses registered: <strong>{stats.totalEnrolled || enrolledCourses}</strong>
        <br />
        Logged-in user: <strong>{profile?.id || userId || "unknown"}</strong>
      </div>

      {/* Stats */}
      <div className="stats-row">
        <StatCard
          icon="📚"
          value={stats.totalEnrolled || enrolledCourses}
          label="Enrolled"
          color="#ede8f5"
          delay="0s"
        />
        <StatCard
          icon="🔥"
          value={stats.activeCourses || 0}
          label="Active"
          color="#fce4e4"
          delay="0.04s"
        />
        <StatCard
          icon="✅"
          value={stats.completedCourses || 0}
          label="Completed"
          color="#d4f5e9"
          delay="0.08s"
        />
        <StatCard
          icon="📖"
          value={stats.completedLessons || 0}
          label="Lessons Done"
          color="#daeeff"
          delay="0.12s"
        />
        <StatCard
          icon="🎓"
          value={stats.certificatesCount || uniqueCerts.length}
          label="Certificates"
          color="#fff3cc"
          delay="0.16s"
        />
      </div>

      {/* Recent certificates preview */}
      {uniqueCerts.length > 0 && (
        <div className="home-certs-preview">
          <div className="home-certs-head">
            <h3>🎓 Recent Certificates</h3>
            <span>{uniqueCerts.length} earned</span>
          </div>
          <div className="home-certs-list">
            {uniqueCerts.slice(0, 3).map((cert) => {
              const course = cert.courses || {};
              const lvl = getLevelConfig(course.level);
              return (
                <div key={cert.id} className="home-cert-row">
                  <div className="hcr-dot" style={{ background: lvl.dot }} />
                  <div className="hcr-info">
                    <span className="hcr-title">{course.title || "Course"}</span>
                    <span className="hcr-num">{cert.certificate_number}</span>
                  </div>
                  <span className="hcr-date">{formatDate(cert.issued_at)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </>  
  );
};

// ─── MAIN DASHBOARD ───────────────────────────────────────
const Dashboard = () => {
  const [activePage, setActivePage] = useState("dashboard");
  const [starPopup, setStarPopup] = useState({
    show: false,
    message: "",
    subtext: "",
  });
  const [userId, setUserId] = useState(USER_ID);

  useEffect(() => {
    const initUser = async () => {
      const { data } = await supabase.auth.getSession();
      const currentId = data?.session?.user?.id;
      if (currentId) setUserId(currentId);
    };
    initUser();

    const { data: authListener } = supabase.auth.onAuthStateChange((_, session) => {
      const currentId = session?.user?.id;
      setUserId(currentId || USER_ID);
    });

    return () => authListener?.subscription?.unsubscribe?.();
  }, []);

  const {
    profile,
    enrollments,
    lessonProgress,
    courseProgressMap,
    certificates,
    stats,
    loading,
    error,
  } = useUser(userId);

  const handleClose = () =>
    setStarPopup({ show: false, message: "", subtext: "" });

  const renderPage = () => {
    if (loading) {
      return (
        <div className="cards-grid" style={{ marginTop: 24 }}>
          {[1, 2, 3].map((i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <div className="error-banner">
          ⚠️ Could not connect to Supabase or fetch profile.
          <br />
          <small>{error}</small>
        </div>
      );
    }

    if (!profile) {
      return (
        <div className="error-banner">
          ⚠️ Profile data is not available for userId <strong>{USER_ID}</strong>.
          <br />
          Check that this ID exists in the `profiles` table and RLS allows read.
        </div>
      );
    }

    switch (activePage) {
      case "dashboard":
        return (
          <DashboardHome
            profile={profile}
            enrollments={enrollments}
            lessonProgress={lessonProgress}
            stats={stats}
            certificates={certificates}
            setStarPopup={setStarPopup}
            userId={userId}
          />
        );
      case "progress":
        return (
          <ProgressPage
            enrollments={enrollments}
            lessonProgress={lessonProgress}
            courseProgressMap={courseProgressMap}
          />
        );
      case "achievements":
        return (
          <Section
            icon="🏆"
            iconBg="#fff3cc"
            title="Achievements & Badges"
            subtitle="Milestones unlocked on your learning journey"
          >
            <AchievementsPanel stats={stats} />
          </Section>
        );
      case "certificates":
        return (
          <Section
            icon="🎓"
            iconBg="#d4f5e9"
            title="My Certificates"
            subtitle="Verified credentials earned by completing courses"
          >
            <CertificatesSection certificates={certificates} />
          </Section>
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand-row">
            <img src="/kronoverse.png" alt="KronoVerse" className="brand-logo" />
            <div className="brand-text">
              <h1>KronoVerse</h1>
              <span>Learning Platform</span>
            </div>
          </div>

          <nav className="main-nav">
            {NAV_ITEMS.map((item) => {
              const label =
                item.id === "dashboard"
                  ? `Courses (${enrollments.length || 0})`
                  : item.id === "progress"
                  ? `Enrolled Courses (${enrollments.length || 0})`
                  : item.label;
              return (
                <button
                  key={item.id}
                  className={`nav-link ${activePage === item.id ? "active" : ""}`}
                  onClick={() => setActivePage(item.id)}
                >
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="topbar-right">
          {!loading && profile && (
            <div className="topbar-profile">
              <div className="tp-avatar">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" />
                ) : (
                  <span>{(profile.full_name || "U")[0].toUpperCase()}</span>
                )}
              </div>
              <span className="tp-name">{profile.full_name || "Learner"}</span>
            </div>
          )}
        </div>
      </header>

      <main className="main-content">
        <div className="page-content">{renderPage()}</div>
      </main>

      <StarPopup
        show={starPopup.show}
        message={starPopup.message}
        subtext={starPopup.subtext}
        onClose={handleClose}
      />
    </div>
  );
};

export default Dashboard;