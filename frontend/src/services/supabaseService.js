import { supabase } from "../supabaseClient";

export const fetchProfile = async (userId) => {
  // Try to load the specific user profile by id first.
  let { data, error } = await supabase
    .from("profiles")
    .select("id, organization_id, full_name, email, phone, avatar_url, role, is_active")
    .eq("id", userId)
    .single();

  if (error && error.code !== "PGRST116" /* no rows */) {
    console.error("fetchProfile error:", error.message);
    throw new Error(error.message);
  }

  if (!data) {
    // Fallback: if ID wasn't matched, pick a student profile.
    const { data: studentData, error: studentError } = await supabase
      .from("profiles")
      .select("id, organization_id, full_name, email, phone, avatar_url, role, is_active")
      .eq("role", "student")
      .limit(1)
      .single();

    if (studentError && studentError.code !== "PGRST116") {
      console.error("fetchProfile student fallback error:", studentError.message);
      throw new Error(studentError.message);
    }

    data = studentData || null;
  }

  return data || null;
};

export const fetchEnrollmentsWithCourses = async (userId) => {
  const { data: enrollments, error } = await supabase
    .from("enrollments")
    .select(`id, user_id, course_id, status, progress_percentage, enrolled_at`)
    .eq("user_id", userId)
    .order("enrolled_at", { ascending: false });

  if (error) {
    console.error("fetchEnrollments error:", error);
    return [];
  }

  const cleanEnrollments = enrollments || [];
  const courseIds = [...new Set(cleanEnrollments.map((e) => e.course_id).filter(Boolean))];

  let courseMap = {};
  if (courseIds.length > 0) {
    const { data: courses, error: courseErr } = await supabase
      .from("courses")
      .select(`id, organization_id, title, is_active, category, rating, thumbnail, total_lessons, created_at, updated_at`)
      .in("id", courseIds);

    if (courseErr) {
      console.error("fetchEnrollments fetch courses error:", courseErr);
    } else {
      courseMap = (courses || []).reduce((acc, c) => {
        acc[c.id] = c;
        return acc;
      }, {});
    }
  }

  return cleanEnrollments.map((enrollment) => ({
    ...enrollment,
    courses: courseMap[enrollment.course_id] || null,
  }));
};

export const fetchAllEnrollments = async () => {
  const { data, error } = await supabase
    .from("enrollments")
    .select(`
      id,
      user_id,
      course_id,
      status,
      progress_percentage,
      enrolled_at,
      courses (id, organization_id, title, is_active, category, rating, thumbnail, total_lessons, created_at, updated_at)
    `)
    .order("enrolled_at", { ascending: false });

  if (error) {
    console.error("fetchAllEnrollments error:", error);
    return [];
  }
  return data || [];
};

export const fetchAllLessonProgress = async () => {
  const { data, error } = await supabase
    .from("lesson_progress")
    .select(`id, user_id, lesson_id, is_completed, completed_at, progress_pct, last_accessed_at, lessons(id, course_id, title)`)
    .order("last_accessed_at", { ascending: false });

  if (error) {
    console.error("fetchAllLessonProgress error:", error);
    return [];
  }
  return data || [];
};

export const fetchAllCertificates = async () => {
  const { data, error } = await supabase
    .from("certificates")
    .select(`
      id,
      user_id,
      course_id,
      certificate_url,
      url,
      certificate_number,
      certificate_code,
      issued_at,
      created_at,
      courses (id, organization_id, title, is_active, category, rating, thumbnail, total_lessons, created_at, updated_at)
    `)
    .order("issued_at", { ascending: false });

  if (error) {
    console.error("fetchAllCertificates error:", error);
    return [];
  }
  return data || [];
};

export const fetchLessonProgress = async (userId) => {
  const { data, error } = await supabase
    .from("lesson_progress")
    .select(`id, user_id, lesson_id, is_completed, completed_at, progress_pct, last_accessed_at, lessons(id, course_id, title)`)
    .eq("user_id", userId)
    .order("last_accessed_at", { ascending: false });
  if (error) console.error("fetchLessonProgress:", error.message);
  return data || [];
};

export const fetchCertificates = async (userId) => {
  const { data: certificates, error } = await supabase
    .from("certificates")
    .select(`id, user_id, course_id, certificate_url, url, certificate_number, certificate_code, issued_at, created_at`)
    .eq("user_id", userId)
    .order("issued_at", { ascending: false });

  if (error) {
    console.error("fetchCertificates error:", error);
    return [];
  }

  const certsClean = certificates || [];
  const courseIds = [...new Set(certsClean.map((c) => c.course_id).filter(Boolean))];

  let courseMap = {};
  if (courseIds.length > 0) {
    const { data: courses, error: courseErr } = await supabase
      .from("courses")
      .select(`id, organization_id, title, is_active, category, rating, thumbnail, total_lessons, created_at, updated_at`)
      .in("id", courseIds);

    if (courseErr) {
      console.error("fetchCertificates fetch courses error:", courseErr);
    } else {
      courseMap = (courses || []).reduce((acc, c) => {
        acc[c.id] = c;
        return acc;
      }, {});
    }
  }

  return certsClean.map((cert) => ({
    ...cert,
    courses: courseMap[cert.course_id] || null,
  }));
};

export const computeStats = (enrollments, lessonProgress, certificates) => {
  const completedCourses = enrollments.filter(
    (e) => e.status === "completed" || (e.progress_percentage ?? 0) >= 100
  ).length;
  const activeCourses = enrollments.filter(
    (e) => e.status === "active" || (e.progress_percentage ?? 0) < 100
  ).length;
  const completedLessons = lessonProgress.filter((l) => l.is_completed).length;
  const totalLessonProgress = lessonProgress.reduce(
    (sum, l) => sum + (Number(l.progress_pct ?? l.progress_percentage ?? 0) || 0),
    0
  );
  const uniqueCerts = certificates.filter(
    (v, i, a) => a.findIndex((t) => t.course_id === v.course_id) === i
  );
  return {
    totalEnrolled: enrollments.length,
    completedCourses,
    activeCourses,
    completedLessons,
    totalLessonProgress,
    totalLessons: lessonProgress.length,
    certificatesCount: uniqueCerts.length,
  };
};