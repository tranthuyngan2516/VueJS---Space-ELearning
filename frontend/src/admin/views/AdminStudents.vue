<template>
  <div class="page">
    <div class="shell">
      <header class="hero">
        <div class="hero-row">
          <h1 class="title">
            <i class="bi bi-people me-2"></i>Quản lý học viên
          </h1>
          <div class="actions">
            <button
              class="btn btn-solid"
              @click="loadUsers"
              :disabled="s.usersLoading"
            >
              <span
                v-if="s.usersLoading"
                class="spinner-border spinner-border-sm me-1"
              ></span>
              <i v-else class="bi bi-arrow-repeat me-1"></i>Reload
            </button>
          </div>
        </div>
      </header>

      <main class="body">
        <section class="card">
          <div class="card-head">
            <div class="card-title">
              Học viên
              <small v-if="s.usersLoaded" class="text-muted ms-1">
                ({{ filteredUsers.length }} / {{ s.users.length }})
              </small>
            </div>
            <div class="tools">
              <div class="search">
                <i class="bi bi-search"></i>
                <input
                  v-model.trim="s.keyword"
                  type="search"
                  placeholder="Tìm theo tên hoặc email…"
                />
              </div>
            </div>
          </div>

          <div class="card-body p-0">
            <div v-if="s.usersError" class="alert alert-warning m-3">
              {{ s.usersError }}
            </div>

            <div v-else-if="s.usersLoading" class="text-center text-muted py-5">
              <div class="spinner-border spinner-border-sm me-2"></div>
              Đang tải học viên…
            </div>

            <div
              v-else-if="filteredUsers.length === 0"
              class="text-center text-muted py-5"
            >
              Không có học viên phù hợp.
            </div>

            <div v-else class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th style="width: 56px">#</th>
                    <th>Tên</th>
                    <th>Email</th>
                    <th class="text-center">Khoá đã mua</th>
                    <th class="text-end" style="width: 120px">Hồ sơ</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(u, i) in filteredUsers"
                    :key="u.id"
                    :class="{ 'row-active': s.selectedId === u.id }"
                    @click="selectUser(u)"
                    style="cursor: pointer"
                  >
                    <td class="text-muted">{{ i + 1 }}</td>
                    <td class="fw-semibold">{{ displayName(u) }}</td>
                    <td class="text-muted">{{ u.email || "—" }}</td>
                    <td class="text-center">
                      <span class="badge text-bg-success">{{
                        u.enrollCount
                      }}</span>
                    </td>
                    <td class="text-end">
                      <button
                        class="btn btn-outline-primary btn-sm"
                        @click.stop="selectUser(u)"
                      >
                        <i class="bi bi-person-badge me-1"></i>Xem hồ sơ
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div
            class="card-foot small text-muted d-flex justify-content-between"
          >
            <span>Tổng: {{ s.users.length }}</span>
            <span>Hiển thị: {{ filteredUsers.length }}</span>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <div class="card-title">
              Hồ sơ học viên
              <small v-if="s.selectedId" class="text-muted ms-1"
                >#{{ s.selectedId }}</small
              >
            </div>
            <div class="tools">
              <button
                class="btn btn-outline"
                :disabled="!s.selectedId || s.panelLoading"
                @click="loadPanel"
                title="Làm mới hồ sơ"
              >
                <span
                  v-if="s.panelLoading"
                  class="spinner-border spinner-border-sm"
                ></span>
                <i v-else class="bi bi-arrow-repeat"></i>
              </button>
            </div>
          </div>

          <div class="card-body">
            <div v-if="!s.selectedId" class="placeholder">
              <i
                class="bi bi-person-lines-fill display-6 text-muted d-block mb-2"
              ></i>
              Chọn một học viên ở danh sách phía trên để xem hồ sơ chi tiết.
            </div>

            <div v-else>
              <div v-if="s.panelError" class="alert alert-warning mb-3">
                {{ s.panelError }}
              </div>

              <div class="summary">
                <div class="item">
                  <div class="label">Tên</div>
                  <div class="value">
                    {{ displayName(selectedUser) || "—" }}
                  </div>
                </div>
                <div class="item">
                  <div class="label">Email</div>
                  <div class="value">{{ selectedUser.email || "—" }}</div>
                </div>
                <div class="item">
                  <div class="label">Ngày tham gia</div>
                  <div class="value">{{ joinedAt }}</div>
                </div>
                <div class="item">
                  <div class="label">Khoá đã mua</div>
                  <div class="value">{{ s.enrollments.length }}</div>
                </div>
              </div>

              <div class="block">
                <div class="block-title">
                  <i class="bi bi-bag-check me-1"></i>Khoá đã mua
                </div>
                <div v-if="s.enrollsLoading" class="sk-list">
                  <div class="sk-line" v-for="i in 3" :key="'skc' + i" />
                </div>
                <div v-else-if="s.enrollsError" class="alert alert-warning">
                  {{ s.enrollsError }}
                </div>
                <div v-else-if="s.enrollments.length === 0" class="empty">
                  Chưa mua khoá nào.
                </div>

                <ul v-else class="list list-courses">
                  <li v-for="c in s.enrollments" :key="c.id" class="list-item">
                    <div class="w-100">
                      <div class="fw-semibold text-truncate" :title="c.title">
                        {{ c.title }}
                      </div>
                      <div class="text-muted small">
                        {{ c.language?.toUpperCase() || "—" }} ·
                        <span
                          :class="
                            c.type === 'PAID' ? 'text-success' : 'text-info'
                          "
                          >{{ c.type }}</span
                        >
                      </div>
                    </div>
                    <router-link
                      class="btn btn-sm btn-outline-secondary"
                      :to="{
                        name: 'AdminCourseDetail',
                        params: { id: String(c.id) },
                      }"
                      >Xem khoá</router-link
                    >
                  </li>
                </ul>
              </div>

              <div class="block">
                <div
                  class="block-title d-flex align-items-center justify-content-between"
                >
                  <div>
                    <i class="bi bi-chat-dots me-1"></i>Bình luận
                    <small class="text-muted"
                      >({{ filteredComments.length }})</small
                    >
                  </div>
                  <div class="search sm">
                    <i class="bi bi-search"></i>
                    <input
                      v-model.trim="s.cmtQuery"
                      type="search"
                      placeholder="Tìm nội dung…"
                    />
                  </div>
                </div>

                <div v-if="s.commentsLoading" class="sk-list">
                  <div class="sk-line" v-for="i in 5" :key="'skm' + i" />
                </div>
                <div v-else-if="s.commentsError" class="alert alert-warning">
                  {{ s.commentsError }}
                </div>
                <div v-else-if="filteredComments.length === 0" class="empty">
                  Chưa có bình luận.
                </div>

                <ul v-else class="list list-comments">
                  <li
                    v-for="c in filteredComments"
                    :key="c.id"
                    class="list-item"
                  >
                    <div class="cmt-left">
                      <router-link
                        class="link"
                        :to="{
                          name: 'AdminCourseDetail',
                          params: { id: String(c.courseId) },
                        }"
                      >
                        {{ c.courseTitle || "Khoá #" + c.courseId }}
                      </router-link>
                      <small class="text-muted">
                        • {{ timeFrom(c.createdAt) }}</small
                      >
                      <div class="mt-1">{{ c.text }}</div>
                    </div>
                    <div class="cmt-actions">
                      <button
                        class="btn btn-sm btn-outline-danger"
                        @click="deleteComment(c)"
                        :disabled="s.deletingId === c.id"
                      >
                        <span
                          v-if="s.deletingId === c.id"
                          class="spinner-border spinner-border-sm me-1"
                        ></span>
                        <i class="bi bi-trash me-1"></i>Xoá
                      </button>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed, onMounted } from "vue";
import axios from "axios";

const API = "http://localhost:3000";

const uniq = (arr) => [...new Set(arr)];
const mapById = (rows, key = "id") =>
  Object.fromEntries((rows || []).map((x) => [String(x?.[key]), x]));

const fmtVN = (v) => {
  if (!v) return "—";
  const n = Number(v);
  if (!Number.isNaN(n)) return new Date(n).toLocaleString("vi-VN");
  const d = Date.parse(v);
  return Number.isNaN(d) ? "—" : new Date(d).toLocaleString("vi-VN");
};

function timeFrom(ts) {
  const diff = Math.max(1, Math.floor((Date.now() - Number(ts || 0)) / 1000));
  if (diff < 60) return `${diff}s trước`;
  const m = Math.floor(diff / 60);
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  return `${d} ngày trước`;
}

const displayName = (u) =>
  u?.username ||
  [u?.firstName, u?.lastName].filter(Boolean).join(" ") ||
  `#${u?.id}`;

const s = reactive({
  users: [],
  keyword: "",
  usersLoading: false,
  usersLoaded: false,
  usersError: "",

  selectedId: "",
  panelLoading: false,
  panelError: "",

  enrollments: [],
  enrollsLoading: false,
  enrollsError: "",

  comments: [],
  cmtQuery: "",
  commentsLoading: false,
  commentsError: "",
  deletingId: null,
});

const filteredUsers = computed(() => {
  const q = (s.keyword || "").toLowerCase();
  if (!q) return s.users;
  return s.users.filter(
    (u) =>
      (u.username || "").toLowerCase().includes(q) ||
      ((u.firstName || "") + " " + (u.lastName || ""))
        .toLowerCase()
        .includes(q) ||
      (u.email || "").toLowerCase().includes(q)
  );
});

const selectedUser = computed(
  () => s.users.find((u) => u.id === s.selectedId) || {}
);
const joinedAt = computed(() => fmtVN(selectedUser.value?.createdAt));

const filteredComments = computed(() => {
  const q = (s.cmtQuery || "").toLowerCase().trim();
  if (!q) return s.comments;
  return s.comments.filter((c) => (c.text || "").toLowerCase().includes(q));
});

async function loadUsers() {
  s.usersLoading = true;
  s.usersError = "";
  try {
    const res = await axios.get(`${API}/users`, {
      params: { role: "student", _embed: "enrollments" },
    });
    const list = Array.isArray(res.data) ? res.data : [];
    s.users = list.map((u) => ({
      id: String(u.id),
      username: u.username,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      createdAt: u.createdAt,
      enrollCount: Array.isArray(u.enrollments) ? u.enrollments.length : 0,
    }));
  } catch (e) {
    s.usersError =
      e?.response?.data?.message ||
      e?.message ||
      "Không tải được danh sách học viên.";
    s.users = [];
  } finally {
    s.usersLoading = false;
    s.usersLoaded = true;
  }
}

function selectUser(u) {
  if (!u?.id) return;
  if (s.selectedId !== u.id) {
    s.selectedId = u.id;
    loadPanel();
    requestAnimationFrame(() => {
      document
        .querySelector('[data-panel="profile"]')
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

async function loadPanel() {
  if (!s.selectedId) return;
  s.panelLoading = true;
  s.panelError = "";
  await Promise.all([loadEnrollments(), loadComments()]).catch((e) => {
    s.panelError = e?.message || "Có lỗi khi tải hồ sơ.";
  });
  s.panelLoading = false;
}

async function loadEnrollments() {
  s.enrollments = [];
  s.enrollsLoading = true;
  s.enrollsError = "";
  try {
    const er = await axios.get(`${API}/enrollments`, {
      params: { userId: s.selectedId },
    });
    const ids = uniq(
      (Array.isArray(er.data) ? er.data : [])
        .map((r) => String(r.courseId))
        .filter(Boolean)
    );
    if (!ids.length) return;

    const results = await Promise.all(
      ids.map((id) =>
        axios
          .get(`${API}/courses/${id}`)
          .then((r) => r.data)
          .catch(() => null)
      )
    );
    s.enrollments = results
      .filter(Boolean)
      .sort((a, b) => (b?.createdAt || 0) - (a?.createdAt || 0));
  } catch (e) {
    s.enrollsError = e?.message || "Không tải được khoá đã mua.";
  } finally {
    s.enrollsLoading = false;
  }
}

async function loadComments() {
  s.comments = [];
  s.commentsLoading = true;
  s.commentsError = "";
  try {
    const cr = await axios.get(`${API}/comments`, {
      params: { userId: s.selectedId, _sort: "createdAt", _order: "desc" },
    });
    const list = Array.isArray(cr.data) ? cr.data : [];
    const courseIds = uniq(list.map((x) => String(x.courseId)).filter(Boolean));

    let titleById = {};
    if (courseIds.length) {
      const fetched = await Promise.all(
        courseIds.map((id) =>
          axios
            .get(`${API}/courses/${id}`)
            .then((r) => r.data)
            .catch(() => null)
        )
      );
      titleById = mapById(fetched.filter(Boolean));
    }

    s.comments = list.map((x) => ({
      id: x.id,
      text: x.text,
      createdAt: x.createdAt,
      courseId: x.courseId,
      courseTitle: titleById[String(x.courseId)]?.title || "",
    }));
  } catch (e) {
    s.commentsError = e?.message || "Không tải được bình luận.";
  } finally {
    s.commentsLoading = false;
  }
}

async function deleteComment(c) {
  if (!confirm("Xoá bình luận này?")) return;
  s.deletingId = c.id;
  const backup = [...s.comments];
  s.comments = s.comments.filter((x) => x.id !== c.id);
  try {
    await axios.delete(`${API}/comments/${c.id}`);
  } catch {
    s.comments = backup;
    alert("Xoá thất bại. Vui lòng thử lại.");
  } finally {
    s.deletingId = null;
  }
}

onMounted(loadUsers);
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #eef5f1;
  padding: 20px;
  display: grid;
  place-items: start center;
}
.shell {
  width: min(1100px, 96vw);
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.hero {
  background: #d5eadc;
  padding: 14px;
  border-bottom: 1px solid #e5e7eb;
}
.hero-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.title {
  margin: 0;
  font-weight: 800;
  color: #145a3a;
  font-size: 22px;
  display: flex;
  align-items: center;
}

.body {
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.actions {
  display: flex;
  gap: 8px;
}
.btn {
  border-radius: 10px;
  padding: 8px 12px;
  font-weight: 700;
  cursor: pointer;
}
.btn-solid {
  background: #22c55e;
  color: #fff;
  border: 1px solid transparent;
}
.btn-outline {
  background: #fff;
  border: 1px solid #e5e7eb;
}

/* Card */
.card {
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
  display: flex;
  flex-direction: column;
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-bottom: 1px solid #f1f5f9;
}
.card-title {
  font-weight: 800;
  color: #0f5132;
}
.card-body {
  padding: 12px;
}
.card-foot {
  padding: 10px 12px;
  border-top: 1px solid #f1f5f9;
}

.search {
  position: relative;
  min-width: 220px;
  border: 1px solid #e5e7eb;
  border-radius: 999px;
  padding: 6px 10px 6px 30px;
  background: #fff;
}
.search.sm {
  min-width: 200px;
}
.search i {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}
.search input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
}

.table > :not(caption) > * > * {
  padding: 0.7rem 0.875rem;
}
.row-active {
  background: #f6fef8;
}

.placeholder {
  text-align: center;
  color: #6b7280;
  padding: 28px 0;
}

.summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 8px;
}
.summary .item {
  background: #f8fafc;
  border: 1px solid #eef2f7;
  border-radius: 10px;
  padding: 10px;
}
.summary .label {
  color: #6b7280;
  font-weight: 700;
  font-size: 0.9rem;
}
.summary .value {
  color: #111827;
  font-weight: 800;
}

.block {
  margin-top: 12px;
}
.block-title {
  font-weight: 800;
  color: #0f5132;
  margin-bottom: 8px;
}

.list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.list-item {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  justify-content: space-between;
  border: 1px solid #eef2f7;
  border-radius: 10px;
  padding: 10px;
}
.list-courses .list-item {
  align-items: center;
}
.link {
  color: #2563eb;
  font-weight: 700;
  text-decoration: none;
}
.link:hover {
  text-decoration: underline;
}
.cmt-actions {
  flex-shrink: 0;
}

.sk-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.sk-line {
  height: 16px;
  border-radius: 8px;
  background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 37%, #f3f4f6 63%);
  background-size: 400% 100%;
  animation: shimmer 1.2s infinite linear;
}
@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.empty {
  text-align: center;
  color: #6b7280;
  padding: 10px 0;
}

@media (max-width: 991.98px) {
  .summary {
    grid-template-columns: 1fr;
  }
}
</style>
