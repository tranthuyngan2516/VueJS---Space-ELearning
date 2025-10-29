<!-- RevenuePage.vue -->
<!-- FLOW: Tải courses + enrollments → join theo courseId → lọc theo preset/date + mode + language + category + status → KPI + chart → bảng Top Courses → bảng Recent Orders (xếp dọc) -->
<template>
  <div class="page">
    <div class="shell">
      <header class="hero">
        <h1 class="title"><i class="bi bi-cash-coin me-2"></i>Doanh thu</h1>

        <div class="filters">
          <div class="quick">
            <button
              class="pill"
              :class="{ on: preset === '7d' }"
              @click="usePreset('7d')"
            >
              7 ngày
            </button>
            <button
              class="pill"
              :class="{ on: preset === '30d' }"
              @click="usePreset('30d')"
            >
              30 ngày
            </button>
            <button
              class="pill"
              :class="{ on: preset === 'ytd' }"
              @click="usePreset('ytd')"
            >
              YTD
            </button>
            <button
              class="pill"
              :class="{ on: preset === 'all' }"
              @click="usePreset('all')"
            >
              Toàn thời gian
            </button>
          </div>

          <div class="range">
            <label>Từ</label><input type="date" v-model="fromDate" />
            <label>đến</label><input type="date" v-model="toDate" />
          </div>

          <div class="more">
            <select v-model="modeFilter">
              <option value="">Tất cả hình thức</option>
              <option value="self-paced">Tự học</option>
              <option value="instructor_led">Có giảng viên</option>
            </select>
            <select v-model="langFilter">
              <option value="">Tất cả ngôn ngữ</option>
              <option value="vi">Tiếng Việt</option>
              <option value="en">Tiếng Anh</option>
            </select>
            <select v-model="categoryFilter">
              <option value="">Tất cả danh mục</option>
              <option>Java</option>
              <option>Database</option>
              <option>DevOps</option>
              <option>Security</option>
              <option>Other</option>
            </select>
            <select v-model="statusFilter" title="Trạng thái khoá học">
              <option value="">Mọi trạng thái</option>
              <option value="AVAILABLE">Còn bán</option>
              <option value="DISCONTINUED">Ngừng bán</option>
            </select>

            <button class="btn" @click="reload" :disabled="loading">
              <span
                v-if="loading"
                class="spinner-border spinner-border-sm me-1"
              ></span>
              <i v-else class="bi bi-arrow-repeat me-1"></i>Làm mới
            </button>
          </div>
        </div>
      </header>

      <section class="kpis">
        <div class="kpi">
          <div class="kpi-label">Tổng doanh thu</div>
          <div class="kpi-value">{{ money(totalRevenue) }}</div>
          <div class="kpi-sub">Khoảng: {{ rangeLabel }}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Số đơn (PAID)</div>
          <div class="kpi-value">{{ paidOrders.length }}</div>
          <div class="kpi-sub">
            Tổng số khoá học đã bán
          </div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Trung bình / đơn</div>
          <div class="kpi-value">
            {{
              paidOrders.length
                ? money(Math.round(totalRevenue / paidOrders.length))
                : "—"
            }}
          </div>
          <div class="kpi-sub">Doanh thu trung bình</div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">
            <i class="bi bi-bar-chart-line me-1"></i>Doanh thu theo ngày
          </div>
        </div>
        <div class="card-body">
          <div v-if="loading" class="empty">Đang tải dữ liệu…</div>
          <div v-else-if="dailyRows.length === 0" class="empty">
            Không có dữ liệu trong khoảng đã chọn.
          </div>
          <div v-else class="bars">
            <div
              v-for="row in dailyRows"
              :key="row.date"
              class="bar"
              :title="`${fmtDate(row.date)} • ${money(row.total)}`"
            >
              <div
                class="bar-col"
                :style="{ height: barHeight(row.total) }"
              ></div>
              <div class="bar-label">{{ shortDate(row.date) }}</div>
            </div>
          </div>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">
            <i class="bi bi-trophy me-1"></i>Top khoá mang doanh thu
          </div>
        </div>
        <div class="card-body p-0">
          <div v-if="loading" class="empty">Đang tải…</div>
          <div v-else-if="topCourses.length === 0" class="empty">
            Chưa có doanh thu.
          </div>
          <table v-else class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Khoá học</th>
                <th>Danh mục</th>
                <th>Trạng thái</th>
                <th class="text-center">Đơn</th>
                <th class="text-end" style="width: 160px">Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="c in topCourses" :key="c.id">
                <td class="fw-semibold text-truncate" :title="c.title">
                  {{ c.title }}
                </td>
                <td class="text-capitalize">{{ c.category }}</td>
                <td>
                  <span
                    :class="
                      c.status === 'DISCONTINUED'
                        ? 'badge text-bg-danger'
                        : 'badge text-bg-success'
                    "
                  >
                    {{ c.status === "DISCONTINUED" ? "Ngừng bán" : "Còn bán" }}
                  </span>
                </td>
                <td class="text-center">{{ c.count }}</td>
                <td class="text-end">{{ money(c.revenue) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="card">
        <div class="card-head">
          <div class="card-title">
            <i class="bi bi-clock-history me-1"></i>Giao dịch gần đây
          </div>
        </div>
        <div class="card-body p-0">
          <div v-if="loading" class="empty">Đang tải…</div>
          <div v-else-if="recentOrders.length === 0" class="empty">
            Chưa có giao dịch.
          </div>
          <table v-else class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>Ngày</th>
                <th>Khoá học</th>
                <th>Danh mục</th>
                <th>Trạng thái</th>
                <th class="text-end" style="width: 160px">Giá</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="o in recentOrders" :key="o._id">
                <td class="text-muted">{{ fmtDateTime(o.createdAt) }}</td>
                <td class="text-truncate" :title="o.title">{{ o.title }}</td>
                <td class="text-capitalize">{{ o.category }}</td>
                <td>
                  <span
                    :class="
                      o.status === 'DISCONTINUED'
                        ? 'badge text-bg-danger'
                        : 'badge text-bg-success'
                    "
                  >
                    {{ o.status === "DISCONTINUED" ? "Ngừng bán" : "Còn bán" }}
                  </span>
                </td>
                <td class="text-end">{{ money(o.price) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div v-if="error" class="alert alert-warning mt-2">{{ error }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";

const API = "http://localhost:3000";

const courses = ref([]);
const enrollments = ref([]);
const loading = ref(false);
const error = ref("");

const preset = ref("30d");
const fromDate = ref("");
const toDate = ref("");
const modeFilter = ref("");
const langFilter = ref("");
const categoryFilter = ref("");
const statusFilter = ref("");

function usePreset(p) {
  preset.value = p;
  const now = new Date();
  if (p === "7d") {
    const d = new Date(now);
    d.setDate(d.getDate() - 6);
    fromDate.value = toISO(d);
    toDate.value = toISO(now);
  } else if (p === "30d") {
    const d = new Date(now);
    d.setDate(d.getDate() - 29);
    fromDate.value = toISO(d);
    toDate.value = toISO(now);
  } else if (p === "ytd") {
    fromDate.value = `${now.getFullYear()}-01-01`;
    toDate.value = toISO(now);
  } else {
    fromDate.value = "";
    toDate.value = "";
  }
}
function toISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function reload() {
  loading.value = true;
  error.value = "";
  try {
    const [cr, er] = await Promise.all([
      axios.get(`${API}/courses`),
      axios.get(`${API}/enrollments`, {
        params: { _sort: "createdAt", _order: "asc" },
      }),
    ]);
    courses.value = Array.isArray(cr.data) ? cr.data : [];
    enrollments.value = Array.isArray(er.data) ? er.data : [];
  } catch (e) {
    error.value = e?.message || "Không tải được dữ liệu.";
    courses.value = [];
    enrollments.value = [];
  } finally {
    loading.value = false;
  }
}

function guessCategory(title = "") {
  const t = String(title).toLowerCase();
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

const courseById = computed(() => {
  const map = {};
  for (const c of courses.value) {
    map[String(c.id)] = {
      ...c,
      category: c.category || guessCategory(c.title),
      status: String(c.status || "AVAILABLE").toUpperCase(),
    };
  }
  return map;
});

function inRange(ts) {
  const d = new Date(Number(ts) || ts);
  if (isNaN(+d)) return false;
  if (fromDate.value && d < new Date(fromDate.value)) return false;
  if (toDate.value && d > new Date(toDate.value + "T23:59:59")) return false;
  return true;
}

const rows = computed(() => {
  const out = [];
  for (const e of enrollments.value) {
    const c = courseById.value[String(e.courseId)] || {};
    const price = Number(e.amountPaid ?? c.price ?? 0);
    out.push({
      _id: `enr-${e.id}`,
      courseId: e.courseId,
      createdAt: e.createdAt ?? e.purchasedAt,
      title: c.title || `#${e.courseId}`,
      price,
      type: String(c.type || "").toUpperCase(),
      mode: c.mode || "",
      language: c.language || "",
      category: c.category || "Other",
      status: c.status || "AVAILABLE",
    });
  }
  return out;
});

const paidOrders = computed(() => {
  const list = [];
  for (const r of rows.value) {
    if (r.type !== "PAID") continue;
    if (!r.price) continue;
    if (!inRange(r.createdAt)) continue;
    if (modeFilter.value && r.mode !== modeFilter.value) continue;
    if (langFilter.value && r.language !== langFilter.value) continue;
    if (categoryFilter.value && r.category !== categoryFilter.value) continue;
    if (statusFilter.value && r.status !== statusFilter.value) continue;
    list.push(r);
  }
  return list;
});

const totalRevenue = computed(() =>
  paidOrders.value.reduce((s, r) => s + (r.price || 0), 0)
);

const rangeLabel = computed(() => {
  if (!fromDate.value && !toDate.value) return "đầu đến nay";
  const a = fromDate.value ? fmtDate(fromDate.value) : "—";
  const b = toDate.value ? fmtDate(toDate.value) : "—";
  return `${a} → ${b}`;
});

const dailyRows = computed(() => {
  const map = {};
  for (const r of paidOrders.value) {
    const key = toISO(new Date(Number(r.createdAt) || r.createdAt));
    map[key] = (map[key] || 0) + (r.price || 0);
  }
  const arr = Object.keys(map).map((k) => ({ date: k, total: map[k] }));
  arr.sort((a, b) => new Date(a.date) - new Date(b.date));
  return arr;
});
const maxDaily = computed(() =>
  dailyRows.value.reduce((m, d) => Math.max(m, d.total), 0)
);
function barHeight(v) {
  if (!maxDaily.value) return "6px";
  const pct = Math.max(6, Math.round((v / maxDaily.value) * 100));
  return pct + "px";
}

const topCourses = computed(() => {
  const by = {};
  for (const r of paidOrders.value) {
    const id = String(r.courseId);
    if (!by[id])
      by[id] = {
        id,
        title: r.title,
        category: r.category,
        status: r.status,
        revenue: 0,
        count: 0,
      };
    by[id].revenue += r.price || 0;
    by[id].count += 1;
  }
  return Object.values(by)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 8);
});

const recentOrders = computed(() => {
  const arr = paidOrders.value.slice();
  arr.sort((a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0));
  return arr.slice(0, 10);
});

function money(v) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(v) || 0);
}
function fmtDate(d) {
  return new Date(d).toLocaleDateString("vi-VN");
}
function fmtDateTime(d) {
  return new Date(Number(d) || d).toLocaleString("vi-VN");
}
function shortDate(d) {
  const dt = new Date(d);
  return (
    String(dt.getDate()).padStart(2, "0") +
    "/" +
    String(dt.getMonth() + 1).padStart(2, "0")
  );
}

onMounted(() => {
  usePreset("30d");
  reload();
});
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
.title {
  margin: 0;
  font-weight: 800;
  color: #145a3a;
  font-size: 22px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
  align-items: center;
  justify-content: space-between;
}
.quick {
  display: flex;
  gap: 8px;
}
.pill {
  border: 1px solid #cfeede;
  background: #fff;
  color: #0f5132;
  padding: 6px 10px;
  border-radius: 999px;
  font-weight: 700;
}
.pill.on {
  background: #e7f5ec;
  border-color: #bfe5d3;
}
.range {
  display: flex;
  align-items: center;
  gap: 8px;
}
.range input {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 6px 10px;
}
.more {
  display: flex;
  align-items: center;
  gap: 8px;
}
.more select {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 6px 10px;
  background: #fff;
}
.btn {
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 8px 12px;
  font-weight: 700;
  background: #fff;
}

.kpis {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin: 14px 14px 0;
}
.kpi {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 12px;
}
.kpi-label {
  color: #6b7280;
  font-weight: 700;
}
.kpi-value {
  font-weight: 900;
  color: #0f5132;
  font-size: 22px;
}
.kpi-sub {
  color: #64748b;
  font-size: 0.9rem;
  margin-top: 2px;
}

.card {
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  background: #fff;
  margin: 14px;
}
.card-head {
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
.empty {
  padding: 12px;
  text-align: center;
  color: #6b7280;
}

.bars {
  display: flex;
  gap: 8px;
  align-items: flex-end;
  min-height: 120px;
  border: 1px solid #eef2f7;
  border-radius: 10px;
  padding: 10px;
  background: #f8fffb;
}
.bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1;
  min-width: 20px;
}
.bar-col {
  width: 100%;
  background: #22c55e;
  border-radius: 6px;
}
.bar-label {
  font-size: 12px;
  color: #64748b;
}

.table > :not(caption) > * > * {
  padding: 0.7rem 0.875rem;
}

@media (max-width: 991.98px) {
  .kpis {
    grid-template-columns: 1fr;
  }
}
</style>
