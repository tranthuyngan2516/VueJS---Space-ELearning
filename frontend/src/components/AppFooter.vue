<script setup>
</script>

<template>
  <footer class="text-light py-4" style="background-color:#1a1a1a">
    <div class="container">
      <div class="row gy-3">
        <div class="col-md-4">
          <h5 class="text-uppercase">Liên hệ</h5>
          <p class="mb-1">Email: space.platform@gmail.com</p>
          <p class="mb-1">Điện thoại: +84 123 456 789</p>
          <p class="mb-0">Zalo: +84 123 456 789</p>
        </div>

        <div class="col-md-4">
          <h5 class="text-uppercase">Liên kết nhanh</h5>
          <ul class="list-unstyled mb-0">
            <li><router-link :to="{ name: 'AboutUsPage' }" class="text-light text-decoration-none">Giới thiệu</router-link></li>
            <li><router-link :to="{ name: 'CoursesPage' }" class="text-light text-decoration-none">Khóa học</router-link></li>
            <li><router-link :to="{ name: 'ContactPage' }" class="text-light text-decoration-none">Liên hệ</router-link></li>
          </ul>
        </div>

        <div class="col-md-4 text-md-end">
          <h5 class="text-uppercase">Chứng nhận</h5>
          <img src="/boCongThuong.png" alt="Đã thông báo Bộ Công Thương" style="height: 50px" />
        </div>
      </div>

      <hr class="border-light" />
      <div class="text-center small">© 2025 Công ty TNHH Space E-Learning</div>
    </div>
  </footer>
</template>
