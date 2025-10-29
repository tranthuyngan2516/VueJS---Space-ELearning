import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import http from "@/services/http";

export function useCourses(options = {}) {
  const {
    autoRefreshMs = 5000,
    refetchOnFocus = true,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = options;

  const filters = ref({ type: "", mode: "", language: "", search: "" });
  const courses = ref([]);
  const loading = ref(true);
  const error = ref(null);
  const lastUpdated = ref(null);

  const norm = (s) => (s || "").toLowerCase().trim();

  async function loadCourses() {
    loading.value = true;
    error.value = null;
    try {
      const t = Date.now();
      const { data } = await http.get("/courses", {
        params: {
          _sort: sortBy,
          _order: sortOrder,
          _: t,
        },
        headers: {
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
      });
      courses.value = Array.isArray(data) ? data : [];
      lastUpdated.value = new Date();
    } catch (e) {
      error.value = e?.message || "Không tải được danh sách khoá học";
    } finally {
      loading.value = false;
    }
  }

  const filteredCourses = computed(() =>
    courses.value.filter(
      (c) =>
        (!filters.value.type || c.type === filters.value.type) &&
        (!filters.value.mode || c.mode === filters.value.mode) &&
        (!filters.value.language || c.language === filters.value.language) &&
        (!filters.value.search ||
          norm(c.title).includes(norm(filters.value.search)) ||
          norm(c.description).includes(norm(filters.value.search)))
    )
  );

  function resetFilters() {
    filters.value = { type: "", mode: "", language: "", search: "" };
  }

  let timer = null;
  function startAutoRefresh() {
    if (autoRefreshMs > 0) {
      timer = setInterval(loadCourses, autoRefreshMs);
    }
  }
  function stopAutoRefresh() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }
  function onFocus() {
    if (refetchOnFocus) loadCourses();
  }

  onMounted(() => {
    loadCourses();
    startAutoRefresh();
    window.addEventListener("focus", onFocus);
  });
  onBeforeUnmount(() => {
    stopAutoRefresh();
    window.removeEventListener("focus", onFocus);
  });

  return {
    filters,
    courses,
    loading,
    error,
    lastUpdated,
    filteredCourses,
    loadCourses,
    resetFilters,
  };
}
