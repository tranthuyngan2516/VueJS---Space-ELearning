<template>
  <div class="login-page">
    <div class="auth-card shadow-xl">
      <div class="row g-0">
        <div class="col-12 col-lg-6 left-pane">
          <div class="left-inner">
            <h1 class="headline">Chào mừng trở lại ✨</h1>
            <p class="subtext">
              Rất vui được gặp lại bạn. Hãy đăng nhập để tiếp tục hành trình học
              tập và khám phá các khóa học yêu thích.
            </p>

            <ul class="highlights">
              <li>
                <i class="bi bi-check2-circle"></i> Nội dung cập nhật liên tục
              </li>
              <li><i class="bi bi-check2-circle"></i> Theo dõi tiến độ học</li>
              <li>
                <i class="bi bi-check2-circle"></i> Cộng đồng học tập năng động
              </li>
            </ul>
          </div>
        </div>

        <div class="col-12 col-lg-6 right-pane">
          <div class="form-panel">
            <h4 class="mb-1 fw-bold text-center">Đăng nhập</h4>
            <p class="text-muted text-center mb-4">Mừng bạn quay lại!</p>

            <div class="form-group mb-3">
              <label class="form-label fw-medium">
                <i class="bi bi-person me-1"></i>Tên đăng nhập
              </label>
              <input
                type="text"
                class="form-control form-control-lg"
                placeholder="Tên đăng nhập"
                v-model.trim="username"
                @keyup.enter="handleSignin"
                autocomplete="username"
              />
              <div class="error-placeholder">
                <small v-if="errors.username" class="text-danger">
                  {{ errors.username }}
                </small>
              </div>
            </div>

            <div class="form-group mb-3">
              <label class="form-label fw-medium">
                <i class="bi bi-key me-1"></i>Mật khẩu
              </label>
              <div class="position-relative">
                <input
                  :type="isPasswordVisible ? 'text' : 'password'"
                  class="form-control form-control-lg"
                  placeholder="Mật khẩu"
                  v-model="password"
                  @keyup.enter="handleSignin"
                  autocomplete="current-password"
                />
                <span
                  class="password-toggle-icon"
                  @click="togglePasswordVisibility"
                >
                  <i
                    class="bi"
                    :class="isPasswordVisible ? 'bi-eye-slash' : 'bi-eye'"
                  ></i>
                </span>
              </div>
              <div class="error-placeholder">
                <small v-if="errors.password" class="text-danger">
                  {{ errors.password }}
                </small>
              </div>
            </div>

            <button
              class="btn btn-login btn-lg w-100 mb-3 fw-bold"
              :disabled="loading"
              @click="handleSignin"
            >
              <span
                v-if="loading"
                class="spinner-border spinner-border-sm me-2"
                role="status"
              />
              Đăng nhập
            </button>

            <div class="login-links text-center mb-4">
              <RouterLink :to="{ name: 'ForgotPassword' }"
                >Quên mật khẩu</RouterLink
              >
              <span class="mx-2 text-muted">|</span>
              <RouterLink :to="{ name: 'SignUpPage' }">Đăng ký</RouterLink>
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
import { ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import axios from "axios";

const router = useRouter();
const route = useRoute();

const username = ref("");
const password = ref("");
const loading = ref(false);
const errors = ref({ username: "", password: "" });

const isPasswordVisible = ref(false);
function togglePasswordVisibility() {
  isPasswordVisible.value = !isPasswordVisible.value;
}

const http = axios.create({
  baseURL: "http://localhost:3000/users",
  timeout: 5000,
});

async function handleSignin() {
  errors.value = { username: "", password: "" };

  if (!username.value || !password.value) {
    if (!username.value) errors.value.username = "Vui lòng nhập tên đăng nhập!";
    if (!password.value) errors.value.password = "Vui lòng nhập mật khẩu!";
    return;
  }

  loading.value = true;
  try {
    const { data: users } = await http.get("");

    const byName = users.find(
      (u) => u.username?.toLowerCase() === username.value.toLowerCase()
    );
    if (!byName) {
      errors.value.username = "Tên đăng nhập không tồn tại!";
      return;
    }

    if (byName.password !== password.value) {
      errors.value.password = "Mật khẩu không đúng!";
      return;
    }

    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("currentUser", JSON.stringify(byName));
    localStorage.setItem("role", byName.role);

    if (route.query.redirect) {
      router.push(route.query.redirect);
      return;
    }

    const roleRouteMap = {
      admin: { name: "AdminPanel" },
      student: { name: "HomePage" },
    };
    router.push(roleRouteMap[byName.role] ?? { name: "AdminPanel" });
  } catch (err) {
    console.error(
      "API error:",
      err?.message,
      err?.code,
      err?.response?.status,
      err?.response?.data
    );
    errors.value.username = `Không gọi được API users: ${err?.message || "unknown"}. Kiểm tra json-server!`;
  } finally {
    loading.value = false;
  }
}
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

/* LEFT PANE */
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
  background: #ffffff;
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

.error-placeholder {
  min-height: 1.25em;
  margin-top: 0.25rem;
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
