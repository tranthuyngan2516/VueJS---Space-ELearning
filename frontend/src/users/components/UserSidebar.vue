<template>
  <aside class="user-sidebar d-flex flex-column shadow-sm bg-white">
    <div class="sidebar-header d-flex align-items-center px-4 py-3">
      <span class="fw-bold text-success fs-5">Tài khoản của tôi</span>
    </div>

    <hr class="my-1" />

    <nav class="flex-grow-1 px-2">
      <ul class="nav flex-column">
        <li
          v-for="(item, i) in menuAccount"
          :key="'acc-' + i"
          class="nav-item mb-1"
        >
          <RouterLink
            class="nav-link d-flex align-items-center gap-2 px-3 py-2 rounded-3"
            :to="item.to"
            active-class="active"
          >
            <i :class="['bi', item.icon]"></i>
            <span>{{ item.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>
    <div class="mb-3 px-2">
      <RouterLink
        class="nav-link d-flex align-items-center gap-2 px-3 py-2 rounded-3"
        :to="{ name: 'HomePage' }"
      >
        <i class="bi bi-arrow-90deg-left"></i>
        <span>Trở về trang chủ</span>
      </RouterLink>
    </div>
    <div class="p-3">
      <div class="help-box text-center p-3 rounded-4 border">
        <img
          src="/images/help-folder.svg"
          alt="Help"
          class="img-fluid mb-2"
          style="max-width: 88px"
        />
        <h6 class="mb-0">Cần hỗ trợ?</h6>
      </div>
    </div>
  </aside>
</template>

<script setup>
const menuAccount = [
  {
    label: "Khóa học",
    icon: "bi-journal-bookmark",
    to: { name: "UserCourses" },
  },
  { label: "Tài khoản", icon: "bi-person-circle", to: { name: "UserAccount" } },
];
</script>

<style scoped>
.user-sidebar {
  width: 260px;
  min-height: 100vh;
  border-radius: 1rem;
  position: sticky;
  top: 0;
  z-index: 1020;
  background: #fff;
}
.nav-link {
  color: #344767;
  font-weight: 500;
  transition: 0.2s;
  border: none;
  background: transparent;
}
.nav-link:hover,
.nav-link.active {
  background: linear-gradient(
    90deg,
    rgba(25, 135, 84, 0.12),
    rgba(25, 135, 84, 0.04)
  );
  color: #198754;
  box-shadow: inset 0 0 0 1px rgba(25, 135, 84, 0.15);
}
.help-box {
  background: #fff;
  border: 1px solid rgba(0, 0, 0, 0.05);
}
.signout {
  cursor: pointer;
}
</style>
