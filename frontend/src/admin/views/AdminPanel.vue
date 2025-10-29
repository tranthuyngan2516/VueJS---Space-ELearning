<template>
  <div class="page">
    <div class="shell">
      <header class="hero">
        <div class="hero-row">
          <h1 class="title">
            <i class="bi bi-speedometer2 me-2"></i>Bảng tổng quan
          </h1>
          <div class="actions">
            <button class="btn btn-solid text text-dark" @click="doRefreshAll">
              <i class="bi bi-arrow-clockwise me-1"></i>Làm mới
            </button>
            <button class="btn btn-ghost" @click="openHelp">
              <i class="bi bi-journal-text me-1"></i>Hướng dẫn
            </button>
          </div>
        </div>

        <div class="kpis">
          <div class="kpi">
            <div class="kpi-label">Khoá học</div>
            <div class="kpi-value">{{ courses.length }}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Tài khoản</div>
            <div class="kpi-value">{{ users.length }}</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Tỉ lệ trả phí</div>
            <div class="kpi-value">{{ paidRate }}</div>
          </div>
        </div>

        <nav class="tabs">
          <button
            class="tab"
            :class="{ active: activeTab === 'courses' }"
            @click="activeTab = 'courses'"
          >
            <i class="bi bi-journal-code me-1"></i>Khoá học
          </button>
          <button
            class="tab"
            :class="{ active: activeTab === 'users' }"
            @click="activeTab = 'users'"
          >
            <i class="bi bi-people me-1"></i>Tài khoản
          </button>
        </nav>
      </header>

      <main class="body">
        <section v-show="activeTab === 'courses'" class="section">
          <div class="sec-head">
            <div class="sec-title">
              Quản lý khoá học
              <small v-if="coursesLoaded" class="muted"
                >({{ courses.length }} khoá)</small
              >
            </div>

            <div class="tools">
              <div class="pills">
                <button
                  class="pill"
                  :class="{ on: typeFilter === '' }"
                  @click="typeFilter = ''"
                >
                  Tất cả
                </button>
                <button
                  class="pill"
                  :class="{ on: typeFilter === 'FREE' }"
                  @click="typeFilter = 'FREE'"
                >
                  Miễn phí
                </button>
                <button
                  class="pill"
                  :class="{ on: typeFilter === 'PAID' }"
                  @click="typeFilter = 'PAID'"
                >
                  Trả phí
                </button>
              </div>

              <div class="pills">
                <button
                  class="pill"
                  :class="{ on: statusFilter === '' }"
                  @click="statusFilter = ''"
                >
                  Mọi trạng thái
                </button>
                <button
                  class="pill"
                  :class="{ on: statusFilter === 'AVAILABLE' }"
                  @click="statusFilter = 'AVAILABLE'"
                >
                  Còn bán
                </button>
                <button
                  class="pill"
                  :class="{ on: statusFilter === 'DISCONTINUED' }"
                  @click="statusFilter = 'DISCONTINUED'"
                >
                  Ngừng bán
                </button>
              </div>

              <div class="search">
                <i class="bi bi-search"></i>
                <input
                  v-model.trim="courseQuery"
                  type="search"
                  placeholder="Tìm khoá học…"
                />
              </div>

              <button
                class="btn btn-outline"
                @click="refreshCourses"
                title="Làm mới khoá học"
              >
                <i class="bi bi-arrow-repeat"></i>
              </button>
            </div>
          </div>

          <div class="sec-body">
            <div v-if="error.courses" class="alert">
              Không tải được khoá học. {{ error.courses }}
            </div>
            <div v-if="!error.courses && !coursesLoaded" class="sk-list">
              <div v-for="i in 6" :key="'skc' + i" class="sk-line"></div>
            </div>

            <div v-if="coursesLoaded" class="table-wrap">
              <table class="table">
                <thead>
                  <tr>
                    <th style="width: 76px">ID</th>
                    <th style="min-width: 220px">Tiêu đề</th>
                    <th>Danh mục</th>
                    <th>Loại</th>
                    <th>Trạng thái</th>
                    <th>Hình thức</th>
                    <th>Ngôn ngữ</th>
                    <th class="text-end" style="width: 120px">Giá</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="c in filteredCourses" :key="c.id">
                    <td>
                      <span class="id text text-light">{{ c.id }}</span>
                    </td>
                    <td>
                      <div class="text-strong text-ellip" :title="c.title">
                        {{ c.title }}
                      </div>
                      <div
                        class="text-dim text-ellip"
                        :title="c.category || guessCategory(c.title)"
                      >
                        <i class="bi bi-tag"></i>
                        <span class="ms-1">{{
                          c.category || guessCategory(c.title)
                        }}</span>
                      </div>
                    </td>
                    <td class="text-capitalize">
                      {{ c.category || guessCategory(c.title) }}
                    </td>
                    <td>
                      <span
                        class="chip"
                        :class="c.type === 'PAID' ? 'chip-paid' : 'chip-free'"
                      >
                        <i
                          class="bi"
                          :class="
                            c.type === 'PAID' ? 'bi-cash-coin' : 'bi-gift'
                          "
                        ></i>
                        <span class="ms-1">{{ c.type || "—" }}</span>
                      </span>
                    </td>
                    <td>
                      <span
                        class="chip"
                        :class="
                          (c.status || 'AVAILABLE') === 'DISCONTINUED'
                            ? 'chip-off'
                            : 'chip-on'
                        "
                      >
                        <i
                          class="bi"
                          :class="
                            (c.status || 'AVAILABLE') === 'DISCONTINUED'
                              ? 'bi-slash-circle'
                              : 'bi-check2-circle'
                          "
                        ></i>
                        <span class="ms-1">{{ formatStatus(c.status) }}</span>
                      </span>
                    </td>
                    <td class="text-capitalize">{{ c.mode || "—" }}</td>
                    <td class="text-uppercase">{{ c.language || "—" }}</td>
                    <td class="text-end">
                      <span :class="{ muted: !c.price }">{{
                        formatPrice(c.price)
                      }}</span>
                    </td>
                  </tr>
                  <tr v-if="filteredCourses.length === 0">
                    <td colspan="8" class="empty">Không có khoá học phù hợp</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- USERS -->
        <section v-show="activeTab === 'users'" class="section">
          <div class="sec-head">
            <div class="sec-title">
              Danh sách học viên
              <small v-if="usersLoaded" class="muted"
                >({{ users.length }} người dùng)</small
              >
            </div>
            <div class="tools">
              <select v-model="roleFilter" class="select">
                <option value="">Tất cả vai trò</option>
                <option value="student">Học viên</option>
                <option value="admin">Quản trị</option>
              </select>
              <button
                class="btn btn-outline"
                @click="refreshUsers"
                title="Làm mới người dùng"
              >
                <i class="bi bi-arrow-repeat"></i>
              </button>
            </div>
          </div>

          <div class="sec-body">
            <div v-if="error.users" class="alert">
              Không tải được users. {{ error.users }}
            </div>
            <div v-if="!error.users && !usersLoaded" class="sk-list">
              <div v-for="i in 6" :key="'sku' + i" class="sk-line"></div>
            </div>

            <ul v-if="usersLoaded" class="user-list">
              <li v-for="u in filteredUsers" :key="u.id" class="user-item">
                <div class="user-left">
                  <div class="avatar"><i class="bi bi-person"></i></div>
                  <div class="user-text">
                    <div class="line-1">
                      <span class="name text-ellip" :title="displayName(u)">{{
                        displayName(u)
                      }}</span>
                      <span
                        class="role"
                        :class="
                          u.role === 'admin' ? 'role-admin' : 'role-student'
                        "
                      >
                        {{ u.role === "admin" ? "Quản trị" : "Học viên" }}
                      </span>
                    </div>
                    <div
                      class="email text-ellip"
                      :title="u.email || 'no-email'"
                    >
                      {{ u.email || "no-email" }}
                    </div>
                  </div>
                </div>
                <div class="user-actions">
                  <button
                    class="icon"
                    @click="viewProfile(u)"
                    title="Xem hồ sơ"
                  >
                    <i class="bi bi-person-badge"></i>
                  </button>
                  <button class="icon" @click="messageUser(u)" title="Nhắn tin">
                    <i class="bi bi-chat-dots"></i>
                  </button>
                </div>
              </li>
              <li v-if="filteredUsers.length === 0" class="empty">
                Không có người dùng phù hợp
              </li>
            </ul>
          </div>
        </section>
      </main>

      <footer class="foot">
        <span
          >Tổng khoá: <b>{{ courses.length }}</b></span
        >
        <span
          >Tổng người dùng: <b>{{ users.length }}</b></span
        >
      </footer>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";

const activeTab = ref("courses");
const courses = ref([]);
const users = ref([]);
const loading = ref({ courses: false, users: false });
const error = ref({ courses: "", users: "" });

const courseQuery = ref("");
const typeFilter = ref("");
const statusFilter = ref("");
const roleFilter = ref("");

const coursesLoaded = computed(
  () => !loading.value.courses && courses.value?.length >= 0
);
const usersLoaded = computed(
  () => !loading.value.users && users.value?.length >= 0
);

function guessCategory(title = "") {
  const t = title.toLowerCase();
  if (t.includes("java") || t.includes("spring")) return "Java";
  if (t.includes("sql") || t.includes("database")) return "Database";
  if (
    t.includes("docker") ||
    t.includes("kubernetes") ||
    t.includes("microservice")
  )
    return "DevOps";
  if (t.includes("security")) return "Security";
  return "Other";
}

const filteredCourses = computed(() => {
  const q = courseQuery.value.toLowerCase();
  let list = courses.value;

  if (typeFilter.value)
    list = list.filter(
      (c) => (c.type || "").toUpperCase() === typeFilter.value
    );

  if (statusFilter.value)
    list = list.filter(
      (c) => (c.status || "AVAILABLE").toUpperCase() === statusFilter.value
    );

  if (!q) return list;

  return list.filter((c) => {
    const topics = Array.isArray(c.topics) ? c.topics.join(", ") : "";
    const cat = (c.category || guessCategory(c.title) || "").toLowerCase();
    return (
      (c.title || "").toLowerCase().includes(q) ||
      (c.type || "").toLowerCase().includes(q) ||
      (c.mode || "").toLowerCase().includes(q) ||
      (c.language || "").toLowerCase().includes(q) ||
      cat.includes(q) ||
      topics.toLowerCase().includes(q) ||
      (formatStatus(c.status) || "").toLowerCase().includes(q)
    );
  });
});

const filteredUsers = computed(() => {
  if (!roleFilter.value) return users.value;
  return users.value.filter(
    (u) => (u.role || "").toLowerCase() === roleFilter.value
  );
});

const paidRate = computed(() => {
  if (!courses.value.length) return "—";
  const paid = courses.value.filter(
    (c) => String(c.type).toUpperCase() === "PAID"
  ).length;
  return Math.round((paid / courses.value.length) * 100) + "%";
});

const API = "http://localhost:3000";

async function refreshCourses() {
  loading.value.courses = true;
  error.value.courses = "";
  try {
    const res = await fetch(`${API}/courses`);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    courses.value = await res.json();
  } catch (e) {
    error.value.courses = e?.message || "unknown error";
    courses.value = [];
  } finally {
    loading.value.courses = false;
  }
}
async function refreshUsers() {
  loading.value.users = true;
  error.value.users = "";
  try {
    const res = await fetch(`${API}/users`);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    users.value = await res.json();
  } catch (e) {
    error.value.users = e?.message || "unknown error";
    users.value = [];
  } finally {
    loading.value.users = false;
  }
}

function doRefreshAll() {
  refreshCourses();
  refreshUsers();
}
function openHelp() {
  alert("Dùng tab để chuyển nhanh; lọc & tìm kiếm ngay trong từng mục.");
}

function formatPrice(v) {
  if (!v || isNaN(v)) return "—";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(v);
}
function formatStatus(s) {
  return String(s || "AVAILABLE").toUpperCase() === "DISCONTINUED"
    ? "Ngừng bán"
    : "Còn bán";
}
function displayName(u) {
  return (
    u.username ||
    [u.firstName, u.lastName].filter(Boolean).join(" ") ||
    "Người dùng"
  );
}

function viewProfile() {}
function messageUser() {}

onMounted(() => {
  doRefreshAll();
});
</script>

<style scoped>
/* Màu sắc dùng trực tiếp */
.page {
  min-height: 100vh;
  background: #e6f1ea;
  padding: 20px;
  display: grid;
  place-items: start center;
}
.shell {
  width: min(1100px, 96vw);
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 18px;
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.hero {
  background: #d5eadc;
  padding: 16px;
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
  color: #157f3d;
  font-size: 22px;
  display: flex;
  align-items: center;
}
.actions {
  display: flex;
  gap: 8px;
}

.btn {
  border-radius: 10px;
  padding: 8px 12px;
  font-weight: 600;
}
.btn-solid {
  background: #22c55e;
  border: none;
  color: #fff;
}
.btn-ghost {
  background: #fff;
  border: 1px solid #cce5d6;
  color: #157f3d;
}
.btn-outline {
  background: #fff;
  border: 1px solid #e5e7eb;
  color: #0f172a;
}

.kpis {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 12px;
}
.kpi {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px 12px;
}
.kpi-label {
  color: #64748b;
  font-weight: 600;
}
.kpi-value {
  color: #157f3d;
  font-weight: 800;
  font-size: 20px;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
.tab {
  background: #fff;
  border: 1px solid #e5e7eb;
  color: #0f172a;
  border-radius: 999px;
  padding: 8px 14px;
  font-weight: 700;
}
.tab.active {
  background: #e7f5ec;
  border-color: #cfeede;
  color: #157f3d;
}

.body {
  padding: 16px;
}
.section {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  margin-bottom: 16px;
}

.sec-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid #f1f5f9;
}
.sec-title {
  font-weight: 800;
  color: #0f5132;
}
.muted {
  color: #64748b;
}

.tools {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.pills {
  display: flex;
  gap: 8px;
}
.pill {
  border: 1px solid #e5e7eb;
  background: #fff;
  color: #0f172a;
  padding: 6px 10px;
  border-radius: 999px;
  font-weight: 700;
}
.pill.on {
  background: #e7f5ec;
  border-color: #cfeede;
  color: #157f3d;
}

.search {
  position: relative;
  min-width: 220px;
  max-width: 280px;
  border: 1px solid #e5e7eb;
  border-radius: 999px;
  padding: 6px 10px 6px 32px;
  background: #fff;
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
  color: #0f172a;
}

.sec-body {
  padding: 12px 14px;
}
.table-wrap {
  overflow: auto;
  border: 1px solid #eef2f7;
  border-radius: 10px;
}
.table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}
.table thead th {
  background: #f8fafc;
  position: sticky;
  top: 0;
  z-index: 1;
  text-align: left;
  padding: 12px;
  font-weight: 800;
  border-bottom: 1px solid #e5e7eb;
}
.table tbody td {
  padding: 12px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}
.table tbody tr:hover {
  background: #f6fef8;
}

.id {
  background: #2563eb;
  color: #fff;
  font-weight: 700;
  border-radius: 999px;
  padding: 0.25rem 0.55rem;
}

.text-strong {
  font-weight: 700;
  color: #111827;
}
.text-dim {
  color: #6b7280;
  font-size: 0.9rem;
}
.text-ellip {
  min-width: 0;
  max-width: 560px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  font-weight: 700;
  border: 1px solid;
}
.chip-free {
  background: #ecfeff;
  color: #0e7490;
  border-color: #a5f3fc;
}
.chip-paid {
  background: #ecfdf5;
  color: #047857;
  border-color: #a7f3d0;
}
.chip-on {
  background: #eefdf3;
  color: #147b50;
  border-color: #b6f3cf;
}
.chip-off {
  background: #fff1f2;
  color: #b42318;
  border-color: #fecdd3;
}

.empty {
  text-align: center;
  color: #64748b;
  padding: 18px 0 !important;
}

.user-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.user-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 10px 12px;
}
.user-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.avatar {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #b7d0c2;
  color: #0f5132;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.user-text {
  min-width: 0;
}
.line-1 {
  display: flex;
  align-items: center;
  gap: 8px;
}
.name {
  font-weight: 700;
  color: #111827;
}
.email {
  color: #6b7280;
}
.role {
  font-size: 0.75rem;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  border: 1px solid;
}
.role-admin {
  background: #fff7ed;
  color: #b45309;
  border-color: #f59e0b;
}
.role-student {
  background: #ecfdf5;
  color: #047857;
  border-color: #a7f3d0;
}

.user-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}
.icon {
  border: 1px solid #e5e7eb;
  background: #fff;
  border-radius: 10px;
  padding: 6px 8px;
}
.icon:hover {
  background: #f8fafc;
}

.foot {
  padding: 12px 16px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  color: #475569;
}

.alert {
  margin-bottom: 12px;
  background: #fff3cd;
  border: 1px solid #ffe69c;
  border-radius: 10px;
  padding: 8px 10px;
  color: #664d03;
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

@media (max-width: 575.98px) {
  .kpis {
    grid-template-columns: 1fr 1fr 1fr;
  }
  .actions {
    width: 100%;
    justify-content: flex-end;
  }
  .search {
    min-width: 180px;
  }
  .name {
    max-width: 140px;
  }
  .email {
    max-width: 180px;
  }
}
</style>
