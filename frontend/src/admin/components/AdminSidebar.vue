<template>
  <aside
    :id="'admin-sidebar'"
    class="admin-sidebar"
    :class="[{ collapsed, drawer: true, 'drawer-open': drawerOpen }]"
    @keydown.esc="$emit('close-drawer')"
  >
    <div class="sidebar-header">
      <div class="brand">
        <i class="bi bi-shield-check"></i>
        <span v-show="!collapsed" class="brand-text">Admin Dashboard</span>
      </div>
    </div>

    <div class="sidebar-line" />

    <nav class="sidebar-scroll">
      <ul class="menu">
        <li v-for="(it, i) in menuTop" :key="'top-' + i">
          <RouterLink
            :to="it.to"
            class="menu-item"
            active-class="is-active"
            :title="collapsed ? it.label : ''"
          >
            <i :class="['bi', it.icon]" />
            <span v-show="!collapsed">{{ it.label }}</span>
          </RouterLink>
        </li>
      </ul>

      <ul class="menu">
        <li v-for="(it, i) in menuAccount" :key="'acc-' + i">
          <RouterLink
            :to="it.to"
            class="menu-item"
            active-class="is-active"
            :title="collapsed ? it.label : ''"
          >
            <i :class="['bi', it.icon]" />
            <span v-show="!collapsed">{{ it.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>

    <div class="sidebar-footer">
      <div class="help" :title="collapsed ? 'Trợ giúp' : ''">
        <img v-show="!collapsed" src="/images/help-folder.svg" alt="" />
        <div class="help-text" v-show="!collapsed">
          <strong>Need Help?</strong>
          <small class="text-muted d-block">Xem tài liệu hướng dẫn</small>
        </div>
        <i v-show="collapsed" class="bi bi-question-circle"></i>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed, watch } from "vue";

const props = defineProps({
  collapsed: { type: Boolean, default: false },
  drawerOpen: { type: Boolean, default: false },
  menuTop: { type: Array, default: () => [] },
  menuAccount: { type: Array, default: () => [] },
});

const sidebarWidthVar = computed(() =>
  props.collapsed ? "var(--sidebar-w-collapsed)" : "var(--sidebar-w)"
);
watch(
  () => props.collapsed,
  () => {
    document.documentElement.style.setProperty(
      "--sidebar-current-w",
      sidebarWidthVar.value
    );
  },
  { immediate: true }
);
</script>

<style scoped>
.admin-sidebar {
  grid-column: 1 / 2;
  position: sticky;
  top: 0;
  height: 100vh;
  width: var(--sidebar-w);
  background: #185f32;
  border-right: 1px solid var(--sidebar-border);
  display: flex;
  flex-direction: column;
  transition: width 0.2s ease;
  z-index: 1036;
}
.admin-sidebar.collapsed {
  width: var(--sidebar-w-collapsed);
}

@media (max-width: 1199.98px) {
  .admin-sidebar {
    position: fixed;
    left: 0;
    top: 0;
    transform: translateX(-100%);
    width: 280px;
    border-right: none;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
    border-radius: 0 20px 20px 0;
  }
  .admin-sidebar.drawer-open {
    transform: translateX(0);
  }
}

.sidebar-header {
  padding: 14px 12px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 50px;
  border: 1px solid var(--sidebar-border);
  border-radius: 14px;
  padding: 0 12px;
  background: #fff;
}
.brand i {
  color: var(--brand);
  font-size: 1.25rem;
}
.brand-text {
  font-weight: 700;
  color: #243042;
  letter-spacing: 0.2px;
}

.sidebar-line {
  height: 1px;
  background: var(--sidebar-border);
  margin: 8px 12px 10px;
  border-radius: 1px;
}

.sidebar-scroll {
  flex: 1 1 auto;
  overflow: auto;
  padding: 6px 8px;
}
.sidebar-scroll::-webkit-scrollbar {
  width: 8px;
}
.sidebar-scroll::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.08);
  border-radius: 8px;
}

.group-label {
  font-size: 1.25rem;
  font-weight: bold;
  color: #ffffff;
  margin: 6px 14px 8px;
}

.menu {
  list-style: none;
  padding: 0;
  margin: 0;
}
.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  margin: 6px 6px;
  border-radius: 12px;
  color: #e9ecef;
  font-weight: bold;
  text-decoration: none;
  transition: 0.18s ease;
  position: relative;
  border: 1px solid transparent;
}
.menu-item i {
  font-size: 1.05rem;
  color: #ced4da;
}
.menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(25, 135, 84, 0.16);
  color: #ffffff;
}
.menu-item.is-active {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(25, 135, 84, 0.22);
  color: #ffffff;
  font-weight: bold;
  box-shadow: inset 0 0 0 1px rgba(25, 135, 84, 0.12);
}
.menu-item.is-active i {
  color: #ffffff;
}

.sidebar-footer {
  padding: 10px 12px 16px;
  border-top: 1px solid var(--sidebar-border);
}
.help {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px dashed rgba(0, 0, 0, 0.08);
  border-radius: 14px;
  background: #fff;
}
.help img {
  width: 54px;
  height: 54px;
  object-fit: contain;
}
.help-text strong {
  display: block;
  font-size: 0.95rem;
  color: #233246;
}
.help i {
  font-size: 1.25rem;
  color: var(--brand);
}
</style>
