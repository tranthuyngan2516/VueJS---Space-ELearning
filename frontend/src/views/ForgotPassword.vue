<template>
  <div class="bg-light d-flex justify-content-center align-items-center vh-100">
    <div class="card shadow p-4" style="max-width: 400px; width: 100%">
      <div class="text-center mb-4">
        <img
          src="/Purple_Planet_Logo.svg"
          alt="Space E-Learning Logo"
          style="max-width: 100px"
        />
        <h1 class="h5 fw-bold mt-3">Khôi phục mật khẩu</h1>
      </div>

      <form @submit.prevent="handleForgot">
        <div class="mb-3 input-group">
          <span class="input-group-text">
            <i class="bi bi-envelope-at"></i>
          </span>
          <input
            type="email"
            class="form-control"
            v-model="email"
            placeholder="Nhập email của bạn"
            required
          />
        </div>
        <button type="submit" class="btn btn-success w-100">
          <i class="bi bi-send"></i>
          Gửi yêu cầu khôi phục
        </button>
      </form>

      <div
        v-if="message"
        :class="['alert', isError ? 'alert-danger' : 'alert-success', 'mt-3']"
        role="alert"
      >
        {{ message }}
      </div>

      <div class="text-center mt-4 small">
        <router-link to="/signin" class="me-2 text-success">
          <i class="bi bi-box-arrow-in-right me-2"></i>Đăng nhập
        </router-link>
        |
        <router-link to="/home" class="ms-2 text-success">
          <i class="bi bi-house-fill me-2"></i>Trang chủ
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const email = ref("");
const message = ref("");
const isError = ref(false);

function handleForgot() {
  if (!email.value) {
    message.value = "❌ Vui lòng nhập email!";
    isError.value = true;
    return;
  }

  if (email.value === "admin@gmail.com") {
    message.value = "✅ Email khôi phục đã được gửi. Vui lòng kiểm tra hộp thư!";
    isError.value = false;
  } else {
    message.value = "❌ Không tìm thấy tài khoản với email này.";
    isError.value = true;
  }
}
</script>
