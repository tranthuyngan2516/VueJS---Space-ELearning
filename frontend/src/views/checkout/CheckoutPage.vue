<!--
 * PAY FLOW (đơn giản, rõ ràng): * - Nếu user chưa có enrollment của khoá ->
tạo mới: * { userId, courseId, amountPaid: coursePrice, createdAt: now, gateway,
status: 'PAID' } * - Nếu đã có -> thông báo đã sở hữu (không nhân đôi giao
dịch). * - Lưu "amountPaid" + "createdAt" để RevenuePage tính doanh thu chắc
chắn. -->

<template>
  <div class="page">
    <div class="shell">
      <header class="hero">
        <div class="hero-row">
          <h1 class="title">
            <i class="bi bi-credit-card-2-front me-2"></i>Thanh toán
          </h1>
          <div v-if="isAuthed" class="actions">
            <button class="btn btn-outline" @click="goBack">
              <i class="bi bi-arrow-left-short me-1"></i>Quay lại
            </button>
          </div>
        </div>
        <p class="muted m-0">
          Xác nhận khoá học và hoàn tất thanh toán an toàn.
        </p>
      </header>

      <main class="body" v-if="isAuthed">
        <div class="grid-2">
          <section class="card">
            <div class="card-head">
              <div class="card-title">Khoá học</div>
            </div>
            <div class="card-body">
              <div v-if="course" class="course">
                <img :src="course.image" :alt="course.title" class="thumb" />
                <div class="info">
                  <div class="name">{{ course.title }}</div>
                  <div class="small text-muted">ID: {{ course.id }}</div>
                  <div class="price">
                    {{ formatVND(coursePrice) }}
                  </div>
                </div>
              </div>
              <div v-else class="alert">Không tìm thấy khoá học.</div>

              <div class="sep"></div>

              <div class="field">
                <label class="lbl">Cổng thanh toán</label>
                <select class="form-select" v-model="gateway">
                  <option value="VNPAY">VNPAY</option>
                </select>
              </div>
            </div>
          </section>

          <section class="card highlight">
            <div class="card-head">
              <div class="card-title">Tóm tắt đơn hàng</div>
            </div>
            <div class="card-body">
              <ul class="summary">
                <li class="row">
                  <span>Tạm tính</span>
                  <b>{{ formatVND(coursePrice) }}</b>
                </li>
                <li class="row">
                  <span>Phí xử lý</span>
                  <b>0₫</b>
                </li>
                <li class="row total">
                  <span>Tổng thanh toán</span>
                  <b class="text-success">{{ formatVND(coursePrice) }}</b>
                </li>
              </ul>

              <button
                class="btn btn-solid w-100 mt-2"
                @click="pay"
                :disabled="!course || paying"
              >
                <span
                  v-if="paying"
                  class="spinner-border spinner-border-sm me-2"
                ></span>
                <i v-else class="bi bi-cart-check me-1"></i>
                Tiến hành thanh toán
              </button>

              <div class="benefits">
                <div class="b-item">
                  <i class="bi bi-star"></i>
                  Truy cập trọn đời nội dung khoá
                </div>
                <div class="b-item">
                  <i class="bi bi-cloud-arrow-down"></i>
                  Tài liệu, mã nguồn đính kèm
                </div>
                <div class="b-item">
                  <i class="bi bi-headset"></i>
                  Hỗ trợ nhanh trong giờ làm việc
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <main class="body" v-else>
        <div class="card">
          <div class="card-body">
            <div class="d-flex align-items-center">
              <i class="bi bi-shield-lock fs-1 me-3"></i>
              <div>
                <div class="fw-semibold">Đăng nhập để tiếp tục thanh toán</div>
                <div class="small text-muted">
                  Vui lòng đăng nhập hoặc đăng ký trước khi tiếp tục.
                </div>
              </div>
            </div>
            <hr class="my-3" />
            <div class="d-flex gap-2">
              <button class="btn btn-solid" @click="goLogin">Đăng nhập</button>
              <button class="btn btn-outline" @click="goSignup">Đăng ký</button>
              <button class="btn btn-outline ms-auto" @click="goBack">
                Quay lại khoá học
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import Swal from "sweetalert2";
import http from "@/services/http";

let auth = null;
onMounted(async () => {
  try {
    const { useAuthStore } = await import("@/stores/auth");
    auth = useAuthStore();
    // eslint-disable-next-line no-unused-vars
  } catch (_) {
    auth = null;
  }
});

const route = useRoute();
const router = useRouter();

const COURSE_ROUTE_BY_ID = {
  1: "Microservice_full_series",
  2: "Java_core",
  3: "Java_backend_full_step",
  4: "Java_springboot",
  5: "Backend_security",
};

const courseId = computed(() => String(route.query.courseId ?? ""));
const course = ref(null);
const loadingCourse = ref(false);
const loadError = ref("");

async function loadCourse() {
  if (!courseId.value) return;
  loadingCourse.value = true;
  loadError.value = "";
  try {
    const { data } = await http.get(`/courses/${courseId.value}`);
    course.value = data || null;
    // eslint-disable-next-line no-unused-vars
  } catch (e) {
    loadError.value = "Không tải được khoá học.";
    course.value = null;
  } finally {
    loadingCourse.value = false;
  }
}

const isAuthed = computed(() => {
  if (auth && typeof auth.isAuthenticated !== "undefined")
    return auth.isAuthenticated;
  return localStorage.getItem("isAuthenticated") === "true";
});

onMounted(async () => {
  if (!courseId.value) return router.replace({ name: "CoursesPage" });
  await loadCourse();
});

const gateway = ref("VNPAY");
const paying = ref(false);

// Lấy giá từ API, ép về number an toàn
const coursePrice = computed(() => {
  const raw = Number(course.value?.price ?? 0);
  return isNaN(raw) ? 0 : raw;
});

function formatVND(v) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(v) || 0);
}

function goLogin() {
  router.push({ name: "SignInPage", query: { redirect: route.fullPath } });
}
function goSignup() {
  router.push({ name: "SignUpPage", query: { redirect: route.fullPath } });
}
function goBack() {
  const name = COURSE_ROUTE_BY_ID[courseId.value];
  router.push({ name: name || "CoursesPage" });
}

/**
 * PAY FLOW:
 * - Nếu chưa có enrollment -> tạo mới với amountPaid = coursePrice
 * - Nếu đã có -> báo đã sở hữu
 */
async function pay() {
  if (!course.value) return;

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser?.id) {
    return router.push({
      name: "SignInPage",
      query: { redirect: route.fullPath },
    });
  }

  const userId = String(currentUser.id);
  const courseIdStr = String(courseId.value);
  const now = Date.now();
  paying.value = true;

  try {
    const existed = await http.get("/enrollments", {
      params: { userId, courseId: courseIdStr, _limit: 1 },
    });
    if (Array.isArray(existed.data) && existed.data.length > 0) {
      await Swal.fire({
        icon: "info",
        title: "Bạn đã sở hữu khoá học này",
        confirmButtonText: "Xem khoá học",
        confirmButtonColor: "#198754",
      });
      return router.push({ name: "UserCourses" });
    }

    await http.post("/enrollments", {
      userId,
      courseId: courseIdStr,
      amountPaid: coursePrice.value, 
      createdAt: now,
      gateway: gateway.value,
      status: "PAID",
    });

    await Swal.fire({
      title: "Thanh toán thành công!",
      text: `Bạn đã mua khoá "${course.value.title}".`,
      icon: "success",
      confirmButtonText: "Xem khoá học đã mua",
      confirmButtonColor: "#198754",
    });

    router.push({ name: "UserCourses" });
  } catch (e) {
    console.error(e);
    Swal.fire(
      "Lỗi",
      "Ghi nhận thanh toán thất bại. Vui lòng thử lại.",
      "error"
    );
  } finally {
    paying.value = false;
  }
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #e6f1ea;
  padding: 20px;
  display: grid;
  place-items: start center;
}
.shell {
  width: min(980px, 96vw);
  background: #fff;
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
  color: #145a3a;
  font-size: 22px;
  display: flex;
  align-items: center;
}
.actions {
  display: flex;
  gap: 8px;
}
.muted {
  color: #64748b;
}
.btn {
  border-radius: 10px;
  padding: 8px 12px;
  font-weight: 700;
  cursor: pointer;
}
.btn-solid {
  background: #136b33;
  color: #fff;
  border: 1px solid transparent;
}
.btn-outline {
  background: #fff;
  border: 1px solid #e5e7eb;
}
.w-100 {
  width: 100%;
}

.body {
  padding: 16px;
}
.grid-2 {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 14px;
}

.card {
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  background: #fff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
.card.highlight {
  border: 1px solid #cde9da;
  box-shadow: 0 8px 28px rgba(34, 197, 94, 0.08);
}

.course {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 12px;
  align-items: center;
}
.thumb {
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid #eef2f7;
}
.info .name {
  font-weight: 800;
  color: #111827;
}
.info .price {
  margin-top: 6px;
  font-weight: 800;
  color: #dc2626;
  font-size: 18px;
}

.field {
  margin-top: 10px;
}
.lbl {
  font-weight: 700;
  color: #0f5132;
  margin-bottom: 6px;
  display: inline-block;
}
.form-select {
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}
.sep {
  height: 1px;
  background: #f1f5f9;
  margin: 12px 0;
}

.summary {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.total {
  border-top: 1px dashed #e5e7eb;
  padding-top: 8px;
}
.benefits {
  margin-top: 14px;
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}
.b-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #475569;
}

.alert {
  background: #fff3cd;
  border: 1px solid #ffe69c;
  border-radius: 10px;
  padding: 10px 12px;
  color: #664d03;
}

@media (max-width: 991.98px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>
