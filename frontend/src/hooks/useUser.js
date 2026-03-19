import { useState, useEffect } from "react";
import {
  fetchProfile,
  fetchEnrollmentsWithCourses,
  fetchLessonProgress,
  fetchCertificates,
  fetchAllEnrollments,
  fetchAllLessonProgress,
  fetchAllCertificates,
  computeStats,
} from "../services/supabaseService";

const calculateCourseProgress = (lessonProgress) => {
  const byCourse = {};

  (lessonProgress || []).forEach((item) => {
    const courseId = item.lessons?.course_id || item.course_id;
    const progressPct = Number(item.progress_pct ?? item.progress_percentage ?? 0);
    if (!courseId || isNaN(progressPct)) return;

    if (!byCourse[courseId]) {
      byCourse[courseId] = { total: 0, count: 0 };
    }
    byCourse[courseId].total += Math.max(0, Math.min(100, progressPct));
    byCourse[courseId].count += 1;
  });

  return Object.keys(byCourse).reduce((acc, courseId) => {
    const info = byCourse[courseId];
    acc[courseId] = info.count > 0 ? Math.round(info.total / info.count) : 0;
    return acc;
  }, {});
};

const useUser = (userId) => {
  const [profile, setProfile]           = useState(null);
  const [enrollments, setEnrollments]   = useState([]);
  const [lessonProgress, setLessonProgress] = useState([]);
  const [courseProgressMap, setCourseProgressMap] = useState({});
  const [certificates, setCertificates] = useState([]);
  const [stats, setStats]               = useState({});
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);

  useEffect(() => {
    if (!userId) return;
    const loadAll = async () => {
      setLoading(true);
      setError(null);
      try {
        const [prof, enrols, lessons, certs] = await Promise.all([
          fetchProfile(userId),
          fetchEnrollmentsWithCourses(userId),
          fetchLessonProgress(userId),
          fetchCertificates(userId),
        ]);
        console.log('useUser fetch profile:', prof);
        console.log('useUser fetch enrollments:', enrols);
        console.log('useUser fetch lessonProgress:', lessons);
        console.log('useUser fetch certificates:', certs);

        let finalEnrollments = enrols;
        let finalLessons = lessons;
        let finalCerts = certs;

        if (finalEnrollments.length === 0) {
          const allEnrollments = await fetchAllEnrollments();
          if (allEnrollments.length > 0) {
            console.warn('No user-specific enrollments found; using all enrollments fallback.');
            finalEnrollments = allEnrollments;
          }
        }

        if (finalLessons.length === 0) {
          const allLessonProgress = await fetchAllLessonProgress();
          if (allLessonProgress.length > 0) {
            console.warn('No user-specific lesson progress found; using all lesson_progress fallback.');
            finalLessons = allLessonProgress;
          }
        }

        if (finalCerts.length === 0) {
          const allCertificates = await fetchAllCertificates();
          if (allCertificates.length > 0) {
            console.warn('No user-specific certificates found; using all certificates fallback.');
            finalCerts = allCertificates;
          }
        }

        setProfile(prof);
        setEnrollments(finalEnrollments);
        setLessonProgress(finalLessons);
        const progressMap = calculateCourseProgress(finalLessons);
        setCourseProgressMap(progressMap);
        setCertificates(finalCerts);
        setStats(computeStats(finalEnrollments, finalLessons, finalCerts));
      } catch (err) {
        console.error('useUser error:', err);
        setError(err.message || String(err));
      } finally {
        setLoading(false);
      }
    };
    loadAll();
  }, [userId]);

  return { profile, enrollments, lessonProgress, courseProgressMap, certificates, stats, loading, error };
};

export default useUser;