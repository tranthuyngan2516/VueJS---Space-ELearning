<template>
  <div
    class="min-vh-100 d-flex justify-content-center align-items-center text-center pt-5"
    style="background-color: rgb(26, 26, 26)"
  >
    <div class="w-75">
      <h1 class="main-text fw-bold display-3">
        Học lập trình theo cách của bạn từ cơ bản đến chuyên sâu
      </h1>

      <div class="mt-4">
        <router-link
          :to="{ name: 'HomePage' }"
          class="custom-btn btn-lg me-2 text-undecoration"
        >
          Bắt đầu →
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>


</script>

<style scoped>
.main-text {
  background-image: linear-gradient(
    90deg,
    #22c58c 0%,
    #2dd4bf 40%,
    #60a5fa 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  display: inline-block;
}
</style>
