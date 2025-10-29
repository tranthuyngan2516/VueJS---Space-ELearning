<script setup>
import { useRouter, useRoute } from "vue-router";
import { ref, computed, onActivated, watch, nextTick } from "vue";
import { useCourses } from "@/composables/useCourses";

const {
  loading,
  error,
  courses: baseCourses,
  loadCourses,
} = useCourses({
  autoRefreshMs: 0,
  refetchOnFocus: false,
  sortBy: "createdAt",
  sortOrder: "desc",
});
onActivated(() => loadCourses());

const router = useRouter();
const route = useRoute();
const inAdmin = computed(() =>
  route.matched.some((r) => r.meta?.layout === "admin")
);

const filters = ref({ type: "", mode: "", language: "", search: "" });
const sortBy = ref("newest");
const norm = (s) => (s || "").toLowerCase().trim();

const filteredCourses = computed(() => {
  const list = Array.isArray(baseCourses.value) ? baseCourses.value : [];
  return list.filter(
    (c) =>
      (!filters.value.type || c.type === filters.value.type) &&
      (!filters.value.mode || c.mode === filters.value.mode) &&
      (!filters.value.language || c.language === filters.value.language) &&
      (!filters.value.search ||
        norm(c.title).includes(norm(filters.value.search)) ||
        norm(c.description).includes(norm(filters.value.search)))
  );
});

const sortedCourses = computed(() => {
  const arr = [...filteredCourses.value];
  switch (sortBy.value) {
    case "price_asc":
      return arr.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    case "price_desc":
      return arr.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    case "title_asc":
      return arr.sort((a, b) => norm(a.title).localeCompare(norm(b.title)));
    case "newest":
    default:
      return arr.sort(
        (a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0)
      );
  }
});

const isDiscontinued = (c) =>
  String(c.status || "AVAILABLE").toUpperCase() === "DISCONTINUED";
const isFree = (c) => c.type === "FREE" || !Number(c.price || 0);

const availableCourses = computed(() =>
  sortedCourses.value.filter((c) => !isDiscontinued(c))
);
const freeCourses = computed(() => availableCourses.value.filter(isFree));
const paidCourses = computed(() =>
  availableCourses.value.filter((c) => !isFree(c))
);
const discontinuedCourses = computed(() =>
  sortedCourses.value.filter(isDiscontinued)
);

function resetFilters() {
  Object.assign(filters.value, {
    type: "",
    mode: "",
    language: "",
    search: "",
  });
  sortBy.value = "newest";
}

function openDetail(course) {
  const id = String(course.id);
  if (inAdmin.value) {
    router.push({ name: "AdminCourseDetail", params: { id } });
  } else {
    router.push(
      course.to?.startsWith("/courses/") ? course.to : `/courses/${id}`
    );
  }
}

const successMessage = ref("");
let dismissTimer = null;

watch(
  () => route.query.success,
  async (msg) => {
    if (!msg) return;
    successMessage.value = String(msg);

    const waitUntil = async (cond) => {
      const max = 50;
      let i = 0;
      while (!cond() && i++ < max) await new Promise((r) => setTimeout(r, 50));
    };
    await waitUntil(() => !loading.value);
    await nextTick();

    router.replace({ query: { ...route.query, success: undefined } });
    clearTimeout(dismissTimer);
    dismissTimer = setTimeout(() => (successMessage.value = ""), 3500);
  },
  { immediate: true }
);

// utils
function formatVND(n) {
  const num = Number(n || 0);
  if (!num) return "Miễn phí";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(num);
}
function langLabel(l) {
  if (l === "vi") return "🇻🇳 VI";
  if (l === "en") return "🇬🇧 EN";
  return l || "-";
}
function isNew(createdAt) {
  return createdAt && Date.now() - Number(createdAt) < 1000 * 60 * 60 * 24 * 14;
}
</script>

<template>
  <main class="mt-navbar">
    <div class="container py-3">
      <div
        class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3"
      >
        <div class="d-flex align-items-center gap-2">
          <i class="bi bi-layers-fill text-success fs-4"></i>
          <h2 class="m-0 fw-bold">Khoá học</h2>
          <span class="text-muted ms-2">({{ sortedCourses.length }})</span>
        </div>

        <div class="d-flex gap-2">
          <select v-model="sortBy" class="form-select form-select-sm">
            <option value="newest">Mới nhất</option>
            <option value="price_asc">Giá thấp → cao</option>
            <option value="price_desc">Giá cao → thấp</option>
            <option value="title_asc">A → Z</option>
          </select>
          <button
            class="btn btn-outline-secondary btn-sm"
            @click="resetFilters"
          >
            <i class="bi bi-arrow-clockwise me-1"></i> Reset
          </button>
        </div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-md-3">
          <div class="form-floating">
            <select id="type" class="form-select" v-model="filters.type">
              <option value="">Tất cả</option>
              <option value="FREE">Miễn phí</option>
              <option value="PAID">Trả phí</option>
            </select>
            <label for="type"
              ><i class="bi bi-tag-fill me-1"></i>Thể loại</label
            >
          </div>
        </div>

        <div class="col-md-3">
          <div class="form-floating">
            <select id="mode" class="form-select" v-model="filters.mode">
              <option value="">Tất cả</option>
              <option value="self-paced">Tự học</option>
              <option value="instructor_led">Có giảng viên</option>
            </select>
            <label for="mode"
              ><i class="bi bi-tv-fill me-1"></i>Hình thức</label
            >
          </div>
        </div>

        <div class="col-md-3">
          <div class="form-floating">
            <select
              id="language"
              class="form-select"
              v-model="filters.language"
            >
              <option value="">Tất cả</option>
              <option value="vi">Tiếng Việt</option>
              <option value="en">Tiếng Anh</option>
            </select>
            <label for="language"
              ><i class="bi bi-globe2 me-1"></i>Ngôn ngữ</label
            >
          </div>
        </div>

        <div class="col-md-3">
          <div class="input-group">
            <span class="input-group-text"><i class="bi bi-search"></i></span>
            <input
              id="search"
              type="text"
              class="form-control"
              placeholder="Tìm theo tiêu đề/mô tả…"
              v-model="filters.search"
            />
          </div>
        </div>
      </div>

      <div
        v-if="successMessage"
        class="alert alert-success d-flex align-items-center"
        role="alert"
      >
        <i class="bi bi-check-circle-fill me-2"></i>
        <div>{{ successMessage }}</div>
      </div>
      <div
        v-else-if="error"
        class="alert alert-danger d-flex align-items-center"
        role="alert"
      >
        <i class="bi bi-exclamation-triangle-fill me-2"></i>
        <div>{{ error }}</div>
      </div>
      <div
        v-else-if="loading"
        class="alert alert-info d-flex align-items-center"
        role="alert"
      >
        <i class="bi bi-arrow-repeat me-2"></i>
        <div>Đang tải khoá học…</div>
      </div>

      <section
        v-else-if="filters.type === 'FREE' || !filters.type"
        class="mb-4"
      >
        <div class="d-flex align-items-center justify-content-between mb-2">
          <div class="d-flex align-items-center gap-2">
            <span class="badge rounded-pill text-bg-info">Miễn phí</span>
            <small class="text-muted">({{ freeCourses.length }})</small>
          </div>
        </div>

        <div v-if="freeCourses.length" class="row g-2">
          <div
            v-for="course in freeCourses"
            :key="course.id"
            class="col-6 col-md-4 col-lg-3 col-xl-2"
          >
            <article class="card h-100 border-0 shadow-sm course-card compact">
              <div class="position-relative">
                <img
                  :src="course.image"
                  :alt="course.title"
                  class="card-img-top rounded-top"
                  loading="lazy"
                />
                <span
                  v-if="isNew(course.createdAt)"
                  class="badge text-bg-danger position-absolute top-0 start-0 m-1"
                  >NEW</span
                >
                <span
                  class="badge bg-success-subtle text-success-emphasis position-absolute bottom-0 end-0 m-1"
                  >Miễn phí</span
                >
              </div>
              <div class="card-body p-2 d-flex flex-column">
                <h6 class="card-title mb-1 text-truncate" :title="course.title">
                  <RouterLink
                    :to="
                      inAdmin
                        ? {
                            name: 'AdminCourseDetail',
                            params: { id: String(course.id) },
                          }
                        : course.to || {
                            name: 'CourseDetail',
                            params: { id: String(course.id) },
                          }
                    "
                    class="text-decoration-none text-dark"
                    >{{ course.title }}</RouterLink
                  >
                </h6>
                <p
                  class="card-text text-muted small clamp-2 mb-2"
                  :title="course.description"
                >
                  {{ course.description }}
                </p>
                <div
                  class="d-flex justify-content-between align-items-center mt-auto"
                >
                  <RouterLink
                    :to="{
                      name: 'AdminEditCourses',
                      params: { id: String(course.id) },
                    }"
                    class="btn btn-outline-success btn-xs"
                  >
                    <i class="bi bi-pencil"></i>
                  </RouterLink>
                  <button
                    class="btn btn-outline-secondary btn-xs"
                    @click="openDetail(course)"
                  >
                    <i class="bi bi-eye-fill"></i>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div v-else class="text-center text-muted py-4">
          Không có khoá học miễn phí nào.
        </div>
      </section>

      <section v-if="filters.type === 'PAID' || !filters.type" class="mb-4">
        <div class="d-flex align-items-center justify-content-between mb-2">
          <div class="d-flex align-items-center gap-2">
            <span class="badge rounded-pill text-bg-success">Trả phí</span>
            <small class="text-muted">({{ paidCourses.length }})</small>
          </div>
        </div>

        <div v-if="paidCourses.length" class="row g-2">
          <div
            v-for="course in paidCourses"
            :key="course.id"
            class="col-6 col-md-4 col-lg-3 col-xl-2"
          >
            <article class="card h-100 border-0 shadow-sm course-card compact">
              <div class="position-relative">
                <img
                  :src="course.image"
                  :alt="course.title"
                  class="card-img-top rounded-top"
                  loading="lazy"
                />
                <span
                  v-if="isNew(course.createdAt)"
                  class="badge text-bg-danger position-absolute top-0 start-0 m-1"
                  >NEW</span
                >
                <span
                  class="badge bg bg-danger text-light position-absolute bottom-0 end-0 m-1"
                >
                  {{ formatVND(course.price) }}
                </span>
              </div>
              <div class="card-body p-2 d-flex flex-column">
                <h6 class="card-title mb-1 text-truncate" :title="course.title">
                  <RouterLink
                    :to="
                      inAdmin
                        ? {
                            name: 'AdminCourseDetail',
                            params: { id: String(course.id) },
                          }
                        : course.to || {
                            name: 'CourseDetail',
                            params: { id: String(course.id) },
                          }
                    "
                    class="text-decoration-none text-dark"
                    >{{ course.title }}</RouterLink
                  >
                </h6>
                <div class="small text-muted mb-1">
                  <span class="me-2"
                    ><i class="bi bi-tv"></i>
                    {{
                      course.mode === "instructor_led"
                        ? "Có GV"
                        : course.mode || "-"
                    }}</span
                  >
                  <span
                    ><i class="bi bi-translate"></i>
                    {{ langLabel(course.language) }}</span
                  >
                </div>
                <p
                  class="card-text text-muted small clamp-2 mb-2"
                  :title="course.description"
                >
                  {{ course.description }}
                </p>
                <div
                  class="d-flex justify-content-between align-items-center mt-auto"
                >
                  <RouterLink
                    :to="{
                      name: 'AdminEditCourses',
                      params: { id: String(course.id) },
                    }"
                    class="btn btn-outline-success btn-xs"
                  >
                    <i class="bi bi-pencil"></i>
                  </RouterLink>
                  <button
                    class="btn btn-outline-secondary btn-xs"
                    @click="openDetail(course)"
                  >
                    <i class="bi bi-eye-fill"></i>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div v-else class="text-center text-muted py-4">
          Không có khoá học trả phí phù hợp.
        </div>
      </section>

      <section class="mb-2">
        <div class="d-flex align-items-center justify-content-between mb-2">
          <div class="d-flex align-items-center gap-2">
            <span class="badge rounded-pill text-bg-secondary">Ngừng bán</span>
            <small class="text-muted">({{ discontinuedCourses.length }})</small>
          </div>
        </div>

        <div v-if="discontinuedCourses.length" class="row g-2">
          <div
            v-for="course in discontinuedCourses"
            :key="course.id"
            class="col-6 col-md-4 col-lg-3 col-xl-2"
          >
            <article
              class="card h-100 border-0 shadow-sm course-card compact discontinued"
              title="Khoá học đã ngừng bán"
            >
              <div class="position-relative">
                <img
                  :src="course.image"
                  :alt="course.title"
                  class="card-img-top rounded-top"
                  loading="lazy"
                />
                <span
                  class="badge text-bg-secondary position-absolute top-0 start-0 m-1"
                  >NGỪNG BÁN</span
                >
              </div>
              <div class="card-body p-2 d-flex flex-column">
                <h6 class="card-title mb-1 text-truncate" :title="course.title">
                  <RouterLink
                    :to="
                      inAdmin
                        ? {
                            name: 'AdminCourseDetail',
                            params: { id: String(course.id) },
                          }
                        : course.to || {
                            name: 'CourseDetail',
                            params: { id: String(course.id) },
                          }
                    "
                    class="text-decoration-none text-muted"
                    >{{ course.title }}</RouterLink
                  >
                </h6>
                <p class="card-text text-muted small clamp-2 mb-2">
                  {{ course.description }}
                </p>
                <div
                  class="d-flex justify-content-between align-items-center mt-auto"
                >
                  <RouterLink
                    :to="{
                      name: 'AdminEditCourses',
                      params: { id: String(course.id) },
                    }"
                    class="btn btn-outline-secondary btn-xs"
                  >
                    <i class="bi bi-pencil"></i>
                  </RouterLink>
                  <button
                    class="btn btn-outline-secondary btn-xs"
                    @click="openDetail(course)"
                  >
                    <i class="bi bi-eye-fill"></i>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>

        <div v-else class="text-center text-muted py-4">
          Không có khoá học ngừng bán.
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.course-card img {
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
}
.course-card.compact .card-body {
  padding: 0.5rem !important;
}
.course-card.compact .card-title {
  font-size: 0.95rem;
  line-height: 1.2;
}
.btn-xs {
  --bs-btn-padding-y: 0.15rem;
  --bs-btn-padding-x: 0.35rem;
  --bs-btn-font-size: 0.8rem;
  border-radius: 0.35rem;
}
.course-card:hover {
  transform: translateY(-2px);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
  box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.08) !important;
}
.clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.course-card.discontinued {
  filter: grayscale(0.25);
  opacity: 0.85;
}
.course-card.discontinued .card-title,
.course-card.discontinued .card-text {
  color: #6c757d !important;
}
</style>
