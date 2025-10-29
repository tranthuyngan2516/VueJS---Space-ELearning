<template>
  <div class="card shadow-sm my-courses">
    <div class="card-body">
      <div class="d-flex align-items-center mb-3">
        <h5 class="mb-0">Khoá học của tôi</h5>
        <span class="text-muted ms-2">({{ items.length }})</span>
      </div>

      <div v-if="loading" class="text-center text-muted py-5">Đang tải…</div>
      <div v-else-if="error" class="alert alert-danger">{{ error }}</div>
      <div v-else-if="!items.length" class="text-center text-muted py-5">
        Chưa có khoá học nào.
      </div>

      <div v-else class="grid">
        <article
          v-for="c in items"
          :key="c.enrollId"
          class="course-card card border-0 shadow-sm position-relative"
        >
          <!-- Badge trạng thái -->
          <span
            class="status-badge"
            :class="c.status === 'DISCONTINUED' ? 'status-off' : 'status-on'"
            >{{ c.status === "DISCONTINUED" ? "Ngừng bán" : "Còn bán" }}</span
          >

          <img
            :src="c.image"
            :alt="c.title"
            class="thumb"
            loading="lazy"
            @error="(e) => (e.target.src = FALLBACK_IMG)"
          />
          <div class="card-body d-flex flex-column">
            <h6 class="title fw-semibold mb-2" :title="c.title">
              {{ c.title }}
            </h6>
            <small class="text-muted mb-3"
              >Mua ngày: {{ fmtDate(c.purchasedAt) }}</small
            >

            <RouterLink
              :to="
                c.to || {
                  name: 'CourseDetail',
                  params: { id: String(c.courseId) },
                }
              "
              class="btn btn-outline-success btn-sm mt-auto w-100"
            >
              Vào học
            </RouterLink>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import http from "@/services/http";

const router = useRouter();
const items = ref([]);
const loading = ref(true);
const error = ref("");

const FALLBACK_IMG = "/images/Avatar.jpg";
const fmtDate = (ts) => new Date(ts).toLocaleString("vi-VN");

onMounted(async () => {
  try {
    const me = JSON.parse(localStorage.getItem("currentUser") || "null");
    if (!me?.id) {
      router.replace({
        name: "SignInPage",
        query: { redirect: "/user/courses" },
      });
      return;
    }

    const { data } = await http.get("/enrollments", {
      params: { userId: String(me.id), _expand: "course" },
    });
    const rows = Array.isArray(data) ? data : [];

    let courseById = {};
    if (rows.some((r) => !r.course)) {
      const cr = await http.get("/courses");
      const list = Array.isArray(cr.data) ? cr.data : [];
      courseById = Object.fromEntries(list.map((k) => [String(k.id), k]));
    }

    items.value = rows.map((r) => {
      const cid = String(r.courseId);
      const course = r.course || courseById[cid] || null;
      return {
        enrollId: r.id,
        courseId: cid,
        purchasedAt: r.purchasedAt ?? r.createdAt ?? Date.now(),
        title: course?.title || `#${cid}`,
        image: course?.image || FALLBACK_IMG,
        to: course?.to,
        status: String(course?.status || "AVAILABLE").toUpperCase(), // NEW
      };
    });
  } catch (e) {
    error.value =
      e?.response?.data?.message || e?.message || "Không tải được danh sách.";
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.my-courses {
  min-width: 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
}
.course-card {
  overflow: hidden;
  min-width: 0;
}
.thumb {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
.title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
}

.status-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 2;
  padding: 4px 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  color: #0f172a;
  background: #e9fbe7;
  border: 1px solid #c7f0c2;
}
.status-on {
  color: #14532d;
  background: #e9fbe7;
  border-color: #bfeec0;
}
.status-off {
  color: #7f1d1d;
  background: #fee2e2;
  border-color: #fecaca;
}

.card-body {
  min-width: 0;
}
</style>
