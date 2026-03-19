export const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const getLevelConfig = (level) => {
  const map = {
    beginner:     { label: "Beginner",     bg: "#d4f5e9", color: "#1a7f5a", dot: "#5ecba1" },
    intermediate: { label: "Intermediate", bg: "#daeeff", color: "#1a5fa0", dot: "#5aabff" },
    advanced:     { label: "Advanced",     bg: "#ffe8d6", color: "#b84a00", dot: "#ff9b60" },
  };
  return map[level] || map["beginner"];
};

export const deduplicateCertificates = (certs) => {
  const seen = new Map();
  certs.forEach((c) => {
    if (
      !seen.has(c.course_id) ||
      new Date(c.issued_at) > new Date(seen.get(c.course_id).issued_at)
    ) {
      seen.set(c.course_id, c);
    }
  });
  return Array.from(seen.values());
};

export const BADGE_DEFINITIONS = [
  { id: "first_lesson",  icon: "🌱", name: "First Step",      desc: "Complete 1 lesson",   type: "completedLessons",  need: 1,  accent: "#1a7f5a", bg: "#d4f5e9" },
  { id: "five_lessons",  icon: "🔥", name: "On A Roll",        desc: "Complete 5 lessons",  type: "completedLessons",  need: 5,  accent: "#e8722a", bg: "#ffe8d6" },
  { id: "ten_lessons",   icon: "📚", name: "Bookworm",         desc: "Complete 10 lessons", type: "completedLessons",  need: 10, accent: "#1a5fa0", bg: "#daeeff" },
  { id: "twentyfive",    icon: "💎", name: "Scholar",          desc: "Complete 25 lessons", type: "completedLessons",  need: 25, accent: "#6a3fd6", bg: "#ede8ff" },
  { id: "first_course",  icon: "🎓", name: "Course Graduate",  desc: "Finish 1 course",     type: "completedCourses",  need: 1,  accent: "#6a3fd6", bg: "#ede8ff" },
  { id: "three_courses", icon: "⚡", name: "Triple Threat",    desc: "Finish 3 courses",    type: "completedCourses",  need: 3,  accent: "#e8456a", bg: "#ffe0e8" },
  { id: "five_courses",  icon: "👑", name: "Learning Legend",  desc: "Finish 5 courses",    type: "completedCourses",  need: 5,  accent: "#c0890a", bg: "#fff3cc" },
  { id: "first_cert",    icon: "📜", name: "Certified",        desc: "Earn 1 certificate",  type: "certificatesCount", need: 1,  accent: "#c0890a", bg: "#fff3cc" },
];

export const MILESTONE_STEPS = [25, 50, 75, 100];