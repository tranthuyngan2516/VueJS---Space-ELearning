<!-- AccountProfile.vue (rút gọn validate bằng <small>, vẫn giữ thanh “mạnh/yếu”; chỉ yêu cầu >= 6 ký tự) -->
<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import http from "@/services/http";

const router = useRouter();

const isAuthed = ref(localStorage.getItem("isAuthenticated") === "true");
const me = ref(JSON.parse(localStorage.getItem("currentUser") || "null"));
if (!isAuthed.value || !me.value?.id) {
  router.replace({ name: "SignInPage", query: { redirect: "/user/account" } });
}

const loading = ref(true);
const saving = ref(false);
const error = ref("");

const form = reactive({
  id: "",
  avatar: "",
  username: "",
  email: "",
  firstName: "",
  lastName: "",
  gender: "",
});
const avatarPreview = computed(() => form.avatar || "/images/Avatar.jpg");

async function loadProfile() {
  if (!me.value?.id) return;
  loading.value = true;
  error.value = "";
  try {
    const { data } = await http.get(`/users/${me.value.id}`);
    form.id = String(data.id ?? me.value.id);
    form.avatar = data.avatar || "";
    form.username = data.username || me.value.username || "";
    form.email = data.email || me.value.email || "";
    form.firstName = data.firstName || "";
    form.lastName = data.lastName || "";
    form.gender = data.gender || "";
  } catch {
    error.value = "Không tải được thông tin tài khoản.";
  } finally {
    loading.value = false;
  }
}

function notify(title, text, icon = "success") {
  if (window.Swal) return window.Swal.fire({ title, text, icon });
  alert(text || title);
}

async function saveProfile() {
  if (!form.username?.trim())
    return notify("Thiếu thông tin", "Vui lòng nhập Username", "warning");
  if (!form.firstName?.trim() || !form.lastName?.trim())
    return notify("Thiếu thông tin", "Vui lòng nhập Họ và Tên", "warning");

  saving.value = true;
  try {
    const payload = {
      avatar: form.avatar,
      username: form.username.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      gender: form.gender || "",
    };
    const { data } = await http.patch(`/users/${form.id}`, payload);
    const updated = { ...(me.value || {}), ...data };
    localStorage.setItem("currentUser", JSON.stringify(updated));
    window.dispatchEvent(new Event("auth-changed"));
    notify("Đã lưu", "Cập nhật hồ sơ thành công!");
  } catch {
    notify("Thất bại", "Không lưu được hồ sơ, thử lại sau.", "error");
  } finally {
    saving.value = false;
  }
}

function pickAvatar() {
  document.getElementById("avatarInput")?.click();
}
async function onAvatarFile(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "vue_upload_images");

  try {
    const res = await fetch(
      "https://api.cloudinary.com/v1_1/dkopskkmj/image/upload",
      { method: "POST", body: formData }
    );
    const data = await res.json();
    if (data.secure_url) {
      form.avatar = data.secure_url;
      notify("Thành công", "Đã cập nhật ảnh đại diện!");
    } else {
      throw new Error("Không nhận được URL từ Cloudinary");
    }
  } catch (err) {
    console.error("Upload lỗi:", err);
    notify("Lỗi", "Không thể upload ảnh. Thử lại sau.", "error");
  }
}

// Password modal (yêu cầu tối thiểu 6 ký tự)
const showPwModal = ref(false);
const pw = reactive({ newPwd: "", confirm: "" });
const showNew = ref(false);
const showConfirm = ref(false);

const checks = computed(() => {
  const v = pw.newPwd || "";
  return {
    length: v.length >= 6,
    lower: /[a-z]/.test(v),
    upper: /[A-Z]/.test(v),
    digit: /\d/.test(v),
    special: /[^A-Za-z0-9]/.test(v),
  };
});
const strengthScore = computed(
  () => Object.values(checks.value).filter(Boolean).length
);
const strengthLabel = computed(() => {
  const s = strengthScore.value;
  if (s <= 2) return "Yếu";
  if (s === 3) return "Trung bình";
  if (s === 4) return "Khá";
  return "Mạnh";
});
const strengthPercent = computed(() => (strengthScore.value / 5) * 100);

const confirmMatch = computed(() => !!pw.confirm && pw.confirm === pw.newPwd);

const canSavePassword = computed(
  () => checks.value.length && confirmMatch.value
);

function openPwModal() {
  pw.newPwd = "";
  pw.confirm = "";
  showNew.value = false;
  showConfirm.value = false;
  showPwModal.value = true;
}
function closePwModal() {
  showPwModal.value = false;
}

async function savePassword() {
  if (!canSavePassword.value) return;
  try {
    await http.patch(`/users/${form.id}`, { password: pw.newPwd });
    if (window.Swal)
      await window.Swal.fire({
        icon: "success",
        title: "Đã đổi mật khẩu!",
        confirmButtonColor: "#198754",
      });
    else alert("Đã đổi mật khẩu!");
    closePwModal();
  } catch {
    if (window.Swal) window.Swal.fire("Lỗi", "Đổi mật khẩu thất bại.", "error");
    else alert("Đổi mật khẩu thất bại.");
  }
}

onMounted(loadProfile);
</script>

<template>
  <div class="account-page">
    <!-- HERO -->
    <header class="hero">
      <div class="hero-inner container">
        <div class="d-flex align-items-center gap-3">
          <div class="hero-icon">
            <i class="bi bi-person-gear"></i>
          </div>
          <div>
            <h1 class="display-6 fw-bold m-0 text-white">Hồ sơ cá nhân</h1>
            <p class="m-0 text-white-70">
              Quản lý thông tin của bạn và tuỳ chỉnh tài khoản.
            </p>
          </div>
        </div>
      </div>
      <div class="hero-wave"></div>
    </header>

    <main class="container main">
      <div v-if="loading" class="skeleton-card">
        <div class="sk-line w-50"></div>
        <div class="sk-line"></div>
        <div class="sk-line w-75"></div>
        <div class="sk-line w-25"></div>
      </div>

      <div v-else-if="error" class="alert alert-danger my-3">{{ error }}</div>

      <div v-else class="grid">
        <aside class="glass card-left">
          <div class="text-center">
            <div class="avatar-ring">
              <img :src="avatarPreview" class="avatar" alt="avatar" />
              <button class="btn-change" @click="pickAvatar" title="Đổi ảnh">
                <i class="bi bi-camera"></i>
              </button>
            </div>
            <h5 class="mt-3 mb-1 fw-bold">
              {{
                form.firstName || form.lastName
                  ? form.firstName + " " + form.lastName
                  : form.username || "Người dùng"
              }}
            </h5>
            <div class="small text-muted">{{ form.email }}</div>

            <div class="chips">
              <span class="chip">
                <i class="bi bi-shield-check me-1"></i> Đã xác thực
              </span>
              <span class="chip">
                <i class="bi bi-people me-1"></i> Thành viên
              </span>
            </div>
          </div>

          <hr />

          <div class="quick-actions">
            <button class="btn-quiet" @click="openPwModal">
              <i class="bi bi-key me-2"></i> Đổi mật khẩu
            </button>
          </div>

          <input
            id="avatarInput"
            class="d-none"
            type="file"
            accept="image/*"
            @change="onAvatarFile"
          />
        </aside>

        <section class="card-right">
          <div class="card-head">
            <div class="card-title">
              <i class="bi bi-pencil-square me-2"></i>Chỉnh sửa thông tin
            </div>
          </div>
          <div class="card-body">
            <form class="form-grid" @submit.prevent="saveProfile">
              <div class="field">
                <label class="lbl"
                  ><i class="bi bi-person-badge me-1"></i>Username</label
                >
                <input
                  v-model="form.username"
                  type="text"
                  class="form-control"
                  placeholder="username"
                />
              </div>

              <div class="field">
                <label class="lbl"
                  ><i class="bi bi-envelope me-1"></i>Email</label
                >
                <input
                  v-model="form.email"
                  type="email"
                  class="form-control"
                  disabled
                />
              </div>

              <div class="field">
                <label class="lbl"><i class="bi bi-person me-1"></i>Họ</label>
                <input
                  v-model="form.lastName"
                  type="text"
                  class="form-control"
                  placeholder="vd: Trần"
                />
              </div>

              <div class="field">
                <label class="lbl"><i class="bi bi-person me-1"></i>Tên</label>
                <input
                  v-model="form.firstName"
                  type="text"
                  class="form-control"
                  placeholder="vd: Ngân"
                />
              </div>

              <div class="field">
                <label class="lbl"
                  ><i class="bi bi-gender-ambiguous me-1"></i>Giới tính</label
                >
                <select v-model="form.gender" class="form-select">
                  <option value=""></option>
                  <option value="male">Nam</option>
                  <option value="female">Nữ</option>
                  <option value="other">Khác</option>
                </select>
              </div>

              <div class="actions">
                <button type="submit" class="btn-save" :disabled="saving">
                  <span
                    v-if="saving"
                    class="spinner-border spinner-border-sm me-2"
                  ></span>
                  <i v-else class="bi bi-save me-2"></i>Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </main>

    <div v-if="showPwModal" class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-header">
          <h5 class="mb-0"><i class="bi bi-key me-2"></i>Đổi mật khẩu</h5>
          <button
            type="button"
            class="btn-close"
            @click="closePwModal"
          ></button>
        </div>

        <div class="modal-body">
          <label class="form-label fw-semibold">Mật khẩu mới</label>
          <div class="input-wrap">
            <input
              :type="showNew ? 'text' : 'password'"
              v-model="pw.newPwd"
              class="form-control"
              autocomplete="new-password"
              placeholder="Tối thiểu 6 ký tự"
            />
            <button
              type="button"
              class="eye"
              :aria-label="showNew ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
              @click="showNew = !showNew"
            >
              <i class="bi" :class="showNew ? 'bi-eye-slash' : 'bi-eye'"></i>
            </button>
          </div>
          <small
            class="d-block mt-1"
            :class="checks.length ? 'text-success' : 'text-danger'"
          >
            {{
              checks.length ? "Hợp lệ: ≥ 6 ký tự" : "Yêu cầu: ít nhất 6 ký tự"
            }}
          </small>

          <div class="strength mt-2" aria-hidden="true">
            <div class="bar">
              <div
                class="fill"
                :style="{ width: strengthPercent + '%' }"
                :class="{
                  weak: strengthScore <= 2,
                  medium: strengthScore === 3,
                  good: strengthScore === 4,
                  strong: strengthScore === 5,
                }"
              ></div>
            </div>
            <div class="label small ms-1">
              Độ mạnh: <b>{{ strengthLabel }}</b>
            </div>
          </div>

          <label class="form-label fw-semibold mt-3">Xác nhận mật khẩu</label>
          <div class="input-wrap">
            <input
              :type="showConfirm ? 'text' : 'password'"
              v-model="pw.confirm"
              class="form-control"
              autocomplete="new-password"
              placeholder="Nhập lại mật khẩu"
            />
            <button
              type="button"
              class="eye"
              :aria-label="showConfirm ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
              @click="showConfirm = !showConfirm"
            >
              <i
                class="bi"
                :class="showConfirm ? 'bi-eye-slash' : 'bi-eye'"
              ></i>
            </button>
          </div>
          <small
            v-if="pw.confirm"
            class="d-block mt-1"
            :class="confirmMatch ? 'text-success' : 'text-danger'"
          >
            {{
              confirmMatch
                ? "Khớp mật khẩu"
                : "Mật khẩu xác nhận không trùng khớp"
            }}
          </small>
        </div>

        <div class="modal-footer">
          <button class="btn btn-light" @click="closePwModal">Huỷ</button>
          <button
            class="btn btn-success"
            :disabled="!canSavePassword"
            @click="savePassword"
          >
            <i class="bi bi-save me-1"></i> Lưu
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
:root {
  --green-600: #16a34a;
  --green-700: #15803d;
  --emerald-700: #047857;
  --emerald-500: #10b981;
  --slate-600: #475569;
  --slate-500: #64748b;
  --slate-200: #e2e8f0;
  --card: #ffffff;
  --ring: #e5e7eb;
}

.account-page {
  background:
    radial-gradient(
      1200px 800px at 10% -10%,
      rgba(16, 185, 129, 0.15),
      transparent 60%
    ),
    radial-gradient(
      900px 600px at 110% 0%,
      rgba(14, 165, 233, 0.12),
      transparent 55%
    ),
    #f6faf7;
  min-height: 100vh;
}

.hero {
  position: relative;
  background: linear-gradient(135deg, #0f5132, #0b2e23);
  padding: 36px 0 64px;
  overflow: hidden;
}
.hero::before {
  content: "";
  position: absolute;
  inset: -20%;
  background:
    radial-gradient(
      800px 400px at 0% 0%,
      rgba(16, 185, 129, 0.25),
      transparent 60%
    ),
    radial-gradient(
      700px 500px at 120% 30%,
      rgba(14, 165, 233, 0.22),
      transparent 55%
    );
  filter: blur(8px);
}
.hero-inner {
  position: relative;
  z-index: 1;
}
.text-white-70 {
  color: rgba(255, 255, 255, 0.75);
}
.hero-icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #fff;
  font-size: 26px;
  backdrop-filter: blur(6px);
}
.hero-wave {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 40px;
  background: radial-gradient(
    60% 30px at 50% 0,
    rgba(255, 255, 255, 0.9),
    transparent 70%
  );
}

/* MAIN */
.main {
  margin-top: -40px;
  padding-bottom: 40px;
}
.grid {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 16px;
}

.glass {
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  border-radius: 18px;
  padding: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
}
.card-left .avatar-ring {
  position: relative;
  width: 132px;
  height: 132px;
  margin: 0 auto;
  border-radius: 50%;
  padding: 6px;
  background: conic-gradient(from 180deg, #22c55e, #0ea5e9, #a3e635, #22c55e);
}
.card-left .avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  border: 3px solid #fff;
}
.btn-change {
  position: absolute;
  right: 0;
  bottom: 0;
  transform: translate(20%, 20%);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 0;
  display: grid;
  place-items: center;
  background: #fff;
  color: var(--green-700);
  box-shadow: 0 8px 22px rgba(16, 185, 129, 0.25);
}
.chips {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-top: 10px;
  flex-wrap: wrap;
}
.chip {
  padding: 6px 10px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #fff;
  font-size: 12px;
  color: var(--slate-600);
}
.quick-actions {
  display: grid;
  gap: 8px;
}
.btn-quiet {
  border: 1px solid var(--ring);
  background: #fff;
  color: #111827;
  border-radius: 12px;
  padding: 10px 12px;
  text-align: left;
  font-weight: 600;
}
.btn-quiet:hover {
  background: #f8fafc;
}

.card-right {
  background: var(--card);
  border: 1px solid var(--ring);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
}
.card-head {
  padding: 12px 16px;
  border-bottom: 1px solid #f1f5f9;
  background: linear-gradient(90deg, rgba(34, 197, 94, 0.08), transparent);
}
.card-title {
  font-weight: 800;
  color: #0f5132;
}
.card-body {
  padding: 16px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 16px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.lbl {
  font-weight: 700;
  color: var(--slate-600);
}
.form-control,
.form-select {
  padding: 10px 12px;
  border-radius: 12px;
  border: 1px solid var(--ring);
  background: #fff;
}
.form-control:focus,
.form-select:focus {
  outline: none;
  border-color: #a7f3d0;
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.12);
}
.actions {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}
.btn-save {
  background: linear-gradient(135deg, #22c55e, #16a34a);
  color: #fff;
  border: 0;
  border-radius: 12px;
  padding: 10px 14px;
  font-weight: 800;
  box-shadow: 0 10px 24px rgba(34, 197, 94, 0.25);
}
.btn-save:disabled {
  opacity: 0.8;
  cursor: not-allowed;
}

.skeleton-card {
  background: var(--card);
  border: 1px solid var(--ring);
  border-radius: 18px;
  padding: 18px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
}
.sk-line {
  height: 14px;
  background: linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9);
  background-size: 200% 100%;
  animation: pulse 1.2s ease-in-out infinite;
  border-radius: 8px;
  margin: 10px 0;
}
.sk-line.w-50 {
  width: 50%;
}
.sk-line.w-75 {
  width: 75%;
}
.sk-line.w-25 {
  width: 25%;
}
@keyframes pulse {
  0% {
    background-position: 0%;
  }
  100% {
    background-position: 200%;
  }
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: grid;
  place-items: center;
  z-index: 1050;
}
.modal-card {
  width: min(560px, 94vw);
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.2);
  border: 1px solid var(--ring);
}
.modal-header,
.modal-footer {
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f8fafc;
}
.modal-body {
  padding: 16px;
}
.btn-close {
  border: 0;
  background: transparent;
  width: 32px;
  height: 32px;
}

.input-wrap {
  position: relative;
}
.input-wrap .form-control {
  padding-right: 44px;
}
.eye {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 34px;
  height: 34px;
  border: 1px solid var(--ring);
  border-radius: 8px;
  background: #fff;
  display: grid;
  place-items: center;
  color: #334155;
}

.strength .bar {
  height: 8px;
  background: #eef2f7;
  border-radius: 999px;
  overflow: hidden;
}
.strength .fill {
  height: 100%;
  width: 0;
  transition: width 0.25s ease;
  border-radius: 999px;
}
.strength .fill.weak {
  background: #ef4444;
}
.strength .fill.medium {
  background: #f59e0b;
}
.strength .fill.good {
  background: #22c55e;
}
.strength .fill.strong {
  background: #16a34a;
}

.container {
  max-width: 1100px;
}
hr {
  margin: 14px 0;
  color: #e5e7eb;
}

@media (max-width: 991.98px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
