<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import UserSidebar from "../components/UserSidebar.vue";

const router = useRouter();
const open = ref(false);
const btnRef = ref(null);
const menuRef = ref(null);

function toggle() {
  open.value = !open.value;
}
function onDoc(e) {
  const b = btnRef.value,
    m = menuRef.value;
  if (!b || !m) return;
  if (!b.contains(e.target) && !m.contains(e.target)) open.value = false;
}
onMounted(() => document.addEventListener("click", onDoc, true));
onBeforeUnmount(() => document.removeEventListener("click", onDoc, true));
router.afterEach(() => (open.value = false));

function logout() {
  localStorage.removeItem("isAuthenticated");
  localStorage.removeItem("currentUser");
  localStorage.removeItem("role");
  window.dispatchEvent(new Event("auth-changed"));
  router.push({ name: "SignInPage" });
}
</script>

<template>
  <div class="shell">
    <aside class="side"><UserSidebar /></aside>

    <div class="main">
      <nav class="topbar">
        <div class="topbar-in">
          <div class="crumb d-none d-md-flex">
            <span class="muted">Tài khoản</span><span class="dot"></span
            ><b>Quản lý</b>
          </div>

          <div class="ml-auto pos">
            <button
              ref="btnRef"
              class="icon"
              @click.stop="toggle"
              title="Thiết lập"
            >
              <i class="bi bi-gear"></i>
            </button>
            <ul v-show="open" ref="menuRef" class="menu" @click.stop>
              <li>
                <button class="item" @click="logout">
                  <i class="bi bi-box-arrow-right me-2"></i>Đăng xuất
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      <div class="content">
        <router-view />
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 220px 1fr;
  background: #f8fafc;
}
.side {
  position: sticky;
  top: 0;
  height: 100vh;
  background: #fff;
  border-right: 1px solid #eef2f7;
}
.main {
  display: grid;
  grid-template-rows: auto 1fr;
  min-width: 0;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  background: #fff;
  border-bottom: 1px solid #eef2f7;
}
.topbar-in {
  height: 66px;
  display: flex;
  align-items: center;
  padding: 0 12px;
}
.crumb {
  align-items: center;
  gap: 8px;
  font-size: 14px;
}
.muted {
  color: #64748b;
}
.dot {
  width: 4px;
  height: 4px;
  background: #cbd5e1;
  border-radius: 999px;
}
.ml-auto {
  margin-left: auto;
}

.icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background: #fff;
  display: grid;
  place-items: center;
  color: #0f172a;
}
.icon:hover {
  background: #f8fafc;
}

.pos {
  position: relative;
}
.menu {
  position: absolute;
  right: 0;
  top: calc(100% + 6px);
  min-width: 160px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  box-shadow: 0 12px 24px rgba(15, 23, 42, 0.08);
  padding: 6px;
}
.item {
  width: 100%;
  text-align: left;
  padding: 8px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
}
.item:hover {
  background: #f3f6f9;
}

.content {
  padding: 12px;
  max-width: 1100px;
  margin: 0 auto;
}

@media (max-width: 991.98px) {
  .shell {
    grid-template-columns: 1fr;
  }
  .side {
    position: static;
    height: auto;
    border-right: 0;
    border-bottom: 1px solid #eef2f7;
  }
}
</style>
