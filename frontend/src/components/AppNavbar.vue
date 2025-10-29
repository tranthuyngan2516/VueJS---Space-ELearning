<script setup>
import { reactive, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";

const props = defineProps({ variant: { type: String, default: "full" } });

const router = useRouter();
const route = useRoute();

const auth = reactive({ isAuthenticated: false, user: null, role: "" });

function syncAuth() {
  auth.isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  auth.user = JSON.parse(localStorage.getItem("currentUser") || "null");
  auth.role = auth.user?.role || localStorage.getItem("role") || "";
}
onMounted(() => {
  syncAuth();
  window.addEventListener("storage", syncAuth);
  window.addEventListener("auth-changed", syncAuth);
});

const isStudent = computed(
  () => auth.isAuthenticated && auth.role === "student"
);
const displayName = computed(
  () => auth.user?.username || auth.user?.email || "User"
);

function logout() {
  localStorage.removeItem("isAuthenticated");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("role");
  window.dispatchEvent(new Event("auth-changed"));
  syncAuth();
  router.push({ name: "SignInPage", query: { redirect: route.fullPath } });
}
function myaccount() {
  router.push({ name: "UserAccount" });
}
</script>

<template>
  <nav class="app-nav">
    <div class="container-fluid nav-inner">
      <router-link :to="{ name: 'HomePage' }" class="brand">
        <img src="/Purple_Planet_Logo.svg" alt="Logo" class="brand-logo" />
        <span class="brand-name">Space E-Learning</span>
      </router-link>

      <ul v-if="props.variant === 'full'" class="links">
        <li><router-link :to="{ name: 'HomePage' }">Trang chủ</router-link></li>
        <li>
          <router-link :to="{ name: 'CoursesPage' }">Khoá học</router-link>
        </li>
        <li>
          <router-link :to="{ name: 'AboutUsPage' }">Giới thiệu</router-link>
        </li>
        <li>
          <router-link :to="{ name: 'ContactPage' }">Liên hệ</router-link>
        </li>
      </ul>

      <div class="actions">
        <template v-if="isStudent">
          <div class="dropdown">
            <button
              class="user-btn"
              type="button"
              data-bs-toggle="dropdown"
              aria-expanded="false"
              title="Tài khoản"
            >
              <i class="bi bi-person-circle me-2"></i>
              <span class="user-name">{{ displayName }}</span>
              <i class="bi bi-caret-down-fill ms-2 caret"></i>
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li>
                <button class="dropdown-item" @click="myaccount">
                  <i class="bi bi-person-gear me-2"></i> Quản lý tài khoản
                </button>
              </li>
              <li><hr class="dropdown-divider" /></li>
              <li>
                <button class="dropdown-item" @click="logout">
                  <i class="bi bi-box-arrow-right me-2"></i> Đăng xuất
                </button>
              </li>
            </ul>
          </div>
        </template>

        <template v-else>
          <router-link :to="{ name: 'SignUpPage' }" class="btn-ghost">
            Đăng ký
          </router-link>
          <router-link
            :to="{ name: 'SignInPage' }"
            class="btn-solid text text-dark"
          >
            Đăng nhập
          </router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<style scoped>
:root {
  --carousel-bg: #f6f7ff;
  --carousel-border: #e6e8f5;
  --accent: #16a34a;
  --text: #0f172a;
}

.app-nav {
  position: sticky;
  top: 0;
  z-index: 1030;
  background: #fff;
  border-bottom: 1px solid #eef1f5;
}
.nav-inner {
  height: 60px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
}
.brand-logo {
  height: 32px;
}
.brand-name {
  font-weight: 800;
  color: var(--accent);
  white-space: nowrap;
  color: #000;
}

.links {
  display: flex;
  gap: 16px;
  list-style: none;
  margin: 0 0 0 12px;
  padding: 0;
}
.links a {
  color: var(--text);
  text-decoration: none;
  padding: 8px 10px;
  border-radius: 8px;
}
.links a.router-link-active {
  background: #f8fafc;
  font-weight: 700;
}

.actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-ghost,
.btn-solid,
.user-btn {
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  font-weight: 700;
  text-decoration: none;
  line-height: 1;
  white-space: nowrap;
}

.btn-ghost {
  background: var(--carousel-bg);
  border: 1px solid var(--carousel-border);
  color: var(--text);
}
.btn-ghost:hover {
  filter: brightness(0.98);
}

.btn-solid {
  background: var(--accent);
  border: 1px solid transparent;
  color: #fff;
}
.btn-solid:hover {
  filter: brightness(0.95);
}

.user-btn {
  background: var(--carousel-bg);
  border: 1px solid var(--carousel-border);
  color: var(--text);
}
.caret {
  font-size: 0.7rem;
  color: #94a3b8;
}
.user-name {
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 991.98px) {
  .links {
    display: none;
  }
  .user-name {
    display: none;
  }
}
</style>
