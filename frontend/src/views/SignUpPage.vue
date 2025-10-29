<template>
  <div class="login-page">
    <div class="auth-card shadow-xl">
      <div class="row g-0">
        <div class="col-12 col-lg-6 left-pane">
          <div class="left-inner">
            <h1 class="headline">Tạo tài khoản mới 🌱</h1>
            <p class="subtext">
              Bắt đầu hành trình học tập với các khoá học chất lượng và cộng
              đồng sôi động.
            </p>
            <ul class="highlights">
              <li><i class="bi bi-check2-circle"></i> Truy cập khoá đã mua</li>
              <li><i class="bi bi-check2-circle"></i> Đồng bộ tiến độ</li>
              <li><i class="bi bi-check2-circle"></i> Ưu đãi định kỳ</li>
            </ul>
          </div>
        </div>

        <div class="col-12 col-lg-6 right-pane">
          <div class="form-panel">
            <h4 class="mb-1 fw-bold text-center">Đăng ký tài khoản</h4>
            <p class="text-muted text-center mb-4">Chỉ mất một phút thôi!</p>

            <div class="form-group mb-3">
              <label class="form-label fw-medium">
                <i class="bi bi-person-lines-fill me-1"></i>Họ và tên
              </label>
              <div class="row g-2">
                <div class="col-12 col-sm-6">
                  <input
                    type="text"
                    class="form-control form-control-lg"
                    :class="{ 'is-invalid': errors.lastName }"
                    placeholder="Họ"
                    v-model="lastName"
                    @blur="onBlur('lastName')"
                    @input="validateField('lastName')"
                  />
                  <div class="invalid-feedback">{{ errors.lastName }}</div>
                </div>
                <div class="col-12 col-sm-6">
                  <input
                    type="text"
                    class="form-control form-control-lg"
                    :class="{ 'is-invalid': errors.firstName }"
                    placeholder="Tên"
                    v-model="firstName"
                    @blur="onBlur('firstName')"
                    @input="validateField('firstName')"
                  />
                  <div class="invalid-feedback">{{ errors.firstName }}</div>
                </div>
              </div>
            </div>

            <div class="form-group mb-3">
              <label class="form-label fw-medium">
                <i class="bi bi-person-badge me-1"></i>Tên đăng nhập
              </label>
              <input
                type="text"
                class="form-control form-control-lg"
                :class="{ 'is-invalid': errors.username }"
                placeholder="ví dụ: nguyenvana_01"
                v-model="username"
                @input="
                  username = username.toLowerCase().replace(/\s+/g, '');
                  validateField('username');
                "
                @blur="onBlur('username')"
                autocomplete="username"
              />
              <div class="invalid-feedback">{{ errors.username }}</div>
            </div>

            <div class="form-group mb-3">
              <label class="form-label fw-medium">
                <i class="bi bi-envelope me-1"></i>Email
              </label>
              <input
                type="email"
                class="form-control form-control-lg"
                :class="{ 'is-invalid': errors.email }"
                placeholder="you@example.com"
                v-model.trim="email"
                @input="validateField('email')"
                @blur="onBlur('email')"
                autocomplete="email"
              />
              <div class="invalid-feedback">{{ errors.email }}</div>
            </div>

            <div class="form-group mb-3">
              <label class="form-label fw-medium">
                <i class="bi bi-key me-1"></i>Mật khẩu
              </label>
              <div class="position-relative">
                <input
                  :type="showPwd ? 'text' : 'password'"
                  class="form-control form-control-lg"
                  :class="{ 'is-invalid': errors.password }"
                  placeholder="≥ 6 ký tự"
                  v-model="password"
                  @input="
                    validateField('password');
                    validateField('confirmPassword');
                  "
                  @blur="onBlur('password')"
                  autocomplete="new-password"
                />
                <span class="password-toggle-icon" @click="showPwd = !showPwd">
                  <i
                    class="bi"
                    :class="showPwd ? 'bi-eye-slash' : 'bi-eye'"
                  ></i>
                </span>
                <div class="invalid-feedback d-block" v-if="errors.password">
                  {{ errors.password }}
                </div>
              </div>
            </div>

            <div class="form-group mb-2">
              <label class="form-label fw-medium">
                <i class="bi bi-key-fill me-1"></i>Xác nhận mật khẩu
              </label>
              <div class="position-relative">
                <input
                  :type="showConfirm ? 'text' : 'password'"
                  class="form-control form-control-lg"
                  :class="{ 'is-invalid': errors.confirmPassword }"
                  placeholder="Nhập lại mật khẩu"
                  v-model="confirmPassword"
                  @input="validateField('confirmPassword')"
                  @blur="onBlur('confirmPassword')"
                  autocomplete="new-password"
                />
                <span
                  class="password-toggle-icon"
                  @click="showConfirm = !showConfirm"
                >
                  <i
                    class="bi"
                    :class="showConfirm ? 'bi-eye-slash' : 'bi-eye'"
                  ></i>
                </span>
                <div
                  class="invalid-feedback d-block"
                  v-if="errors.confirmPassword"
                >
                  {{ errors.confirmPassword }}
                </div>
              </div>
            </div>

            <button
              class="btn btn-login btn-lg w-100 mb-3 fw-bold"
              :disabled="loading || hasError"
              @click="handleSignup"
            >
              <span
                v-if="loading"
                class="spinner-border spinner-border-sm me-2"
                role="status"
              ></span>
              Đăng ký
            </button>

            <div class="login-links text-center mb-3">
              <RouterLink :to="{ name: 'SignInPage' }"
                >Đã có tài khoản? Đăng nhập</RouterLink
              >
            </div>

            <div class="text-center">
              <RouterLink
                :to="{ name: 'HomePage' }"
                class="btn btn-outline-secondary btn-sm"
              >
                <i class="bi bi-arrow-left me-1"></i>Về trang chủ
              </RouterLink>
            </div>
          </div>
        </div>
      </div>

      <div class="blob blob-1"></div>
      <div class="blob blob-2"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter, useRoute, RouterLink } from "vue-router";
import http from "@/services/http";

const router = useRouter();
const route = useRoute();

const firstName = ref("");
const lastName = ref("");
const username = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");

const showPwd = ref(false);
const showConfirm = ref(false);
const loading = ref(false);

const errors = ref({
  firstName: "",
  lastName: "",
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
});
const touched = ref({
  firstName: false,
  lastName: false,
  username: false,
  email: false,
  password: false,
  confirmPassword: false,
});

const nameRe = /^[\p{L} ]{1,30}$/u;
const userRe = /^[a-z0-9_]{3,20}$/;
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function compactSpaces(s) {
  return (s || "").replace(/\s+/g, " ").trim();
}

function validateField(field) {
  let v = "";
  switch (field) {
    case "firstName":
      firstName.value = compactSpaces(firstName.value);
      v = firstName.value;
      if (!v) errors.value.firstName = "Vui lòng nhập Tên.";
      else if (!nameRe.test(v))
        errors.value.firstName = "Tên chỉ gồm chữ và khoảng trắng (≤ 30).";
      else errors.value.firstName = "";
      break;
    case "lastName":
      lastName.value = compactSpaces(lastName.value);
      v = lastName.value;
      if (!v) errors.value.lastName = "Vui lòng nhập Họ.";
      else if (!nameRe.test(v))
        errors.value.lastName = "Họ chỉ gồm chữ và khoảng trắng (≤ 30).";
      else errors.value.lastName = "";
      break;
    case "username":
      v = username.value;
      if (!v) errors.value.username = "Vui lòng nhập tên đăng nhập.";
      else if (!userRe.test(v))
        errors.value.username = "Chỉ a-z, 0-9, gạch dưới; 3–20 ký tự.";
      else errors.value.username = "";
      break;
    case "email":
      v = email.value;
      if (!v) errors.value.email = "Vui lòng nhập email.";
      else if (!emailRe.test(v)) errors.value.email = "Email không hợp lệ.";
      else errors.value.email = "";
      break;
    case "password":
      v = password.value;
      if (!v) errors.value.password = "Vui lòng nhập mật khẩu.";
      else if (v.length < 6)
        errors.value.password = "Mật khẩu tối thiểu 6 ký tự.";
      else errors.value.password = "";
      break;
    case "confirmPassword":
      v = confirmPassword.value;
      if (!v) errors.value.confirmPassword = "Vui lòng nhập lại mật khẩu.";
      else if (v !== password.value)
        errors.value.confirmPassword = "Mật khẩu xác nhận không khớp.";
      else errors.value.confirmPassword = "";
      break;
  }
}

function onBlur(field) {
  touched.value[field] = true;
  validateField(field);
}

const hasError = computed(() => {
  const vFirst = compactSpaces(firstName.value);
  if (!vFirst || !nameRe.test(vFirst)) return true;

  const vLast = compactSpaces(lastName.value);
  if (!vLast || !nameRe.test(vLast)) return true;

  const vUser = username.value;
  if (!vUser || !userRe.test(vUser)) return true;

  const vEmail = email.value;
  if (!vEmail || !emailRe.test(vEmail)) return true;

  const vPwd = password.value;
  if (!vPwd || vPwd.length < 6) return true;

  const vConfirm = confirmPassword.value;
  if (!vConfirm || vConfirm !== vPwd) return true;

  return false;
});

function resetForm() {
  firstName.value = "";
  lastName.value = "";
  username.value = "";
  email.value = "";
  password.value = "";
  confirmPassword.value = "";

  showPwd.value = false;
  showConfirm.value = false;
  loading.value = false;

  Object.keys(errors.value).forEach((key) => {
    errors.value[key] = "";
  });
  Object.keys(touched.value).forEach((key) => {
    touched.value[key] = false;
  });
}

async function handleSignup() {
  [
    "firstName",
    "lastName",
    "username",
    "email",
    "password",
    "confirmPassword",
  ].forEach((f) => {
    touched.value[f] = true;
    validateField(f);
  });
  if (hasError.value) return;

  loading.value = true;
  try {
    const [byUser, byEmail] = await Promise.all([
      http.get("/users", { params: { username: username.value } }),
      http.get("/users", { params: { email: email.value } }),
    ]);
    if ((byUser.data?.length || 0) > 0) {
      errors.value.username = "Tên đăng nhập đã được sử dụng.";
      loading.value = false;
      return;
    }
    if ((byEmail.data?.length || 0) > 0) {
      errors.value.email = "Email đã được sử dụng.";
      loading.value = false;
      return;
    }

    const newUser = {
      id: String(Date.now()),
      role: "student",
      username: username.value,
      password: password.value,
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      createdAt: Date.now(),
    };

    await http.post("/users", newUser);
    alert("Đăng ký thành công! Vui lòng đăng nhập.");
    router.push({ name: "SignInPage" });
  } catch (e) {
    console.error("Signup error:", e);
    alert(
      `Đăng ký thất bại. Lỗi: ${e.message || "Unknown error"}. Vui lòng thử lại.`
    );
  } finally {
    loading.value = false;
  }
}

watch(
  () => route.name,
  (newName) => {
    if (newName === "SignUpPage") {
      resetForm();
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: #ffffff;
  display: grid;
  place-items: center;
  padding: 24px;
}
.auth-card {
  position: relative;
  width: min(1100px, 95vw);
  border-radius: 24px;
  overflow: hidden;
  border: 1px solid rgba(5, 150, 105, 0.18);
  background: linear-gradient(135deg, #c8f4dc 0%, #ffffff 50%, #bff0d5 100%);
  box-shadow:
    0 14px 28px rgba(0, 0, 0, 0.07),
    0 4px 10px rgba(0, 0, 0, 0.05);
}
.blob {
  position: absolute;
  filter: blur(28px);
  opacity: 0.45;
  pointer-events: none;
}
.blob-1 {
  width: 240px;
  height: 240px;
  right: -60px;
  top: -60px;
  background: radial-gradient(circle at 30% 30%, #86efac, transparent 60%);
}
.blob-2 {
  width: 280px;
  height: 280px;
  left: -70px;
  bottom: -70px;
  background: radial-gradient(circle at 70% 70%, #99f6e4, transparent 60%);
}

.left-pane {
  display: grid;
  place-items: center;
  padding: clamp(24px, 3vw, 48px);
}
.left-inner {
  max-width: 520px;
}
.headline {
  font-weight: 800;
  letter-spacing: -0.2px;
  margin: 6px 0 10px;
  background: linear-gradient(90deg, #059669, #065f46);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.subtext {
  color: #374151;
  margin-bottom: 18px;
}
.highlights {
  list-style: none;
  padding: 0;
  margin: 0;
}
.highlights li {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #1f2937;
  margin: 8px 0;
  font-weight: 500;
}
.highlights i {
  color: #10b981;
  font-size: 1.1rem;
}

.right-pane {
  display: grid;
  place-items: center;
  padding: clamp(20px, 3vw, 48px);
  background: linear-gradient(
    180deg,
    rgba(255, 255, 255, 0.35),
    rgba(255, 255, 255, 0.85)
  );
  backdrop-filter: saturate(1.1);
}
.form-panel {
  width: 100%;
  max-width: 440px;
  background: #fff;
  border-radius: 16px;
  padding: 28px;
  box-shadow:
    0 12px 22px rgba(5, 150, 105, 0.1),
    0 3px 8px rgba(5, 150, 105, 0.08);
  border: 1px solid rgba(5, 150, 105, 0.16);
}

.form-control-lg {
  padding: 0.8rem 1rem;
  border-radius: 0.6rem;
  border: 1px solid rgba(0, 0, 0, 0.08);
}
.form-control-lg:focus {
  border-color: rgba(5, 150, 105, 0.55);
  box-shadow: 0 0 0 0.2rem rgba(5, 150, 105, 0.17);
}
.is-invalid {
  border-color: #dc3545 !important;
}

.btn-login {
  background: linear-gradient(90deg, #34d399 0%, #10b981 100%);
  border: none;
  color: white;
  padding: 0.9rem;
  border-radius: 0.7rem;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease;
}
.btn-login:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 26px rgba(5, 150, 105, 0.22);
  color: white;
}
.btn-login:disabled {
  background: #a7a7a7;
  opacity: 1;
}

.password-toggle-icon {
  position: absolute;
  top: 50%;
  right: 1rem;
  transform: translateY(-50%);
  cursor: pointer;
  color: #6b7280;
  z-index: 5;
}

.login-links a {
  color: #6b7280;
  text-decoration: none;
  font-size: 0.95rem;
  transition: color 0.2s;
}
.login-links a:hover {
  color: #0d6efd;
  text-decoration: underline;
}

@media (max-width: 991.98px) {
  .auth-card {
    border-radius: 20px;
  }
  .left-pane {
    padding-bottom: 8px;
  }
  .headline {
    font-size: 1.75rem;
  }
}
@media (min-width: 992px) {
  .left-pane {
    border-right: 1px dashed rgba(5, 150, 105, 0.28);
  }
  .headline {
    font-size: 2rem;
  }
}
</style>
