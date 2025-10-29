<template>
  <div class="admin-shell">
    <div
      class="admin-overlay"
      :class="{ show: drawerOpen }"
      @click="closeDrawer"
      aria-hidden="true"
    />

    <AdminSidebar
      v-model:collapsed="collapsed"
      :drawer-open="drawerOpen"
      @close-drawer="closeDrawer"
      :menu-top="menuTop"
      :menu-account="menuAccount"
    />

    <div class="admin-main">
      <nav class="admin-nav" id="navbarBlur">
        <div class="nav-left">
          <button
            class="btn-icon d-xl-none"
            aria-label="Toggle sidebar"
            @click="openDrawer"
          >
            <i class="bi bi-list"></i>
          </button>

          <button
            class="btn-icon d-none d-xl-inline-flex"
            :aria-expanded="!collapsed"
            aria-controls="admin-sidebar"
            @click="toggleCollapsed"
            title="Thu gọn/ Mở rộng sidebar"
          >
            <i
              :class="
                collapsed
                  ? 'bi bi-layout-sidebar-inset'
                  : 'bi bi-layout-sidebar'
              "
            ></i>
          </button>

          <div class="nav-breadcrumb">
            <slot name="breadcrumb">
              <span class="crumb">Admin</span>
              <i class="bi bi-chevron-right mx-1"></i>
              <span class="crumb text-muted">Dashboard</span>
            </slot>
          </div>
        </div>

        <div class="nav-right">
          <div class="search">
            <i class="bi bi-search"></i>
            <input
              v-model.trim="q"
              type="search"
              placeholder="Tìm nhanh"
              @keydown.k.prevent="focusSearch"
            />
          </div>

          <button class="btn-icon" title="Làm mới" @click="$emit('refresh')">
            <i class="bi bi-arrow-clockwise"></i>
          </button>

          <div class="menu-wrap" ref="notifWrapRef">
            <button
              ref="notifBtnRef"
              class="btn-primary"
              :aria-expanded="notifOpen ? 'true' : 'false'"
              aria-haspopup="menu"
              @click.stop="toggleNotif"
              title="Cài đặt"
            >
              <i class="bi bi-gear"></i>
            </button>

            <ul
              v-show="notifOpen"
              ref="notifMenuRef"
              class="dropdown-sheet"
              role="menu"
              @click.stop
            >
              <li role="menuitem">
                <RouterLink class="dropdown-item" :to="{ name: 'AdminPanel' }">
                  <i class="bi bi-speedometer2 me-2"></i>Bảng tổng quan
                </RouterLink>
              </li>
              <li><hr class="dropdown-divider" /></li>
              <li role="menuitem">
                <button class="dropdown-item text-danger" @click="logout">
                  <i class="bi bi-box-arrow-right me-2"></i>Đăng xuất
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <main class="admin-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter, RouterLink } from "vue-router";
import AdminSidebar from "@/admin/components/AdminSidebar.vue";

const router = useRouter();

const collapsed = ref(
  JSON.parse(localStorage.getItem("admin-collapsed") || "false")
);
const drawerOpen = ref(false);

function toggleCollapsed() {
  collapsed.value = !collapsed.value;
  localStorage.setItem("admin-collapsed", JSON.stringify(collapsed.value));
}
function openDrawer() {
  drawerOpen.value = true;
}
function closeDrawer() {
  drawerOpen.value = false;
}

const q = ref("");
function focusSearch() {}

const notifOpen = ref(false);
const notifMenuRef = ref(null);
const notifBtnRef = ref(null);
const notifWrapRef = ref(null);

function toggleNotif() {
  notifOpen.value = !notifOpen.value;
}
function onDocClick(e) {
  const wrap = notifWrapRef.value;
  if (!wrap) return;
  if (!wrap.contains(e.target)) notifOpen.value = false;
}
onMounted(() => document.addEventListener("click", onDocClick, true));
onBeforeUnmount(() => document.removeEventListener("click", onDocClick, true));

router.afterEach(() => {
  notifOpen.value = false;
  drawerOpen.value = false;
});

function logout() {
  localStorage.removeItem("isAuthenticated");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("role");
  window.dispatchEvent(new Event("auth-changed"));
  router.push({ name: "SignInPage" });
}

const menuTop = [
  { label: "Tổng quan", icon: "bi-speedometer2", to: { name: "AdminPanel" } },
  { label: "Khoá học", icon: "bi-journal", to: { name: "AdminAllCourses" } },
  {
    label: "Tạo khoá học",
    icon: "bi-plus-square",
    to: { name: "AdminCreateCourse" },
  },
  { label: "Học viên", icon: "bi-people", to: { name: "AdminStudents" } },
  { label: "Doanh thu", icon: "bi-cash-coin", to: { name: "RevenuePage" } },
];

const menuAccount = []; // tạm ẩn
</script>

<style scoped>
/* 1. XOÁ :root Ở ĐÂY */

/* 2. CHUYỂN BIẾN VÀO .admin-shell VÀ SỬA LỖI "TRÔI" */
.admin-shell {
  --sidebar-w: 260px;
  --sidebar-w-collapsed: 84px;
  --border: rgba(0, 0, 0, 0.06);
  --brand: #198754;

  display: grid;
  grid-template-columns: var(--sidebar-w) 1fr;
  height: 100vh;
  overflow: hidden;
  background: #f5f7fb;
}
@media (max-width: 1199.98px) {
  .admin-shell {
    grid-template-columns: 0 1fr;
  }
}
.admin-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
  opacity: 0;
  visibility: hidden;
  transition: 0.2s;
  z-index: 1035;
}
.admin-overlay.show {
  opacity: 1;
  visibility: visible;
}

/* 3. THÊM overflow-y ĐỂ CỘT NÀY CUỘN */
.admin-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow-y: auto;
}

.admin-nav {
  position: sticky;
  top: 0;
  z-index: 1040;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: saturate(160%) blur(14px);
  border-bottom: 1px solid var(--border);
}
.nav-left,
.nav-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 38px;
  width: 38px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: #fff;
}
.btn-primary {
  height: 38px;
  padding: 0 0.9rem;
  border-radius: 12px;
  border: 1px solid rgba(25, 135, 84, 0.25);
  color: #fff;
  background: var(--brand);
}
.nav-breadcrumb {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  margin-left: 0.25rem;
}
.crumb {
  font-weight: 600;
  color: #2b3a4a;
}

.search {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  padding: 0 0.5rem;
  height: 38px;
}
.search i {
  margin-right: 0.35rem;
  color: #6b7785;
}
.search input {
  border: 0;
  outline: 0;
  background: transparent;
  width: 220px;
  font-size: 0.95rem;
}

.menu-wrap {
  position: relative;
}
.dropdown-sheet {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  min-width: 240px;
  padding: 0.4rem;
  border: 1px solid var(--border);
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
}

.admin-content {
  padding: 16px;
  max-width: 1200px;
  margin: 0 auto;
}
@media (min-width: 1400px) {
  .admin-content {
    padding: 24px;
  }
}
</style>
