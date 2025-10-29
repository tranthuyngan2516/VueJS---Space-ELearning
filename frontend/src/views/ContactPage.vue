<script setup>
import { ref, onMounted } from 'vue'
import Swal from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

const fullname = ref('')
const email = ref('')
const phoneNumber = ref('')
const subject = ref('')
const message = ref('')

const captchaText = ref('')
const captchaInput = ref('')
const showCaptchaError = ref(false)

function genCaptcha () {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let s = ''
  for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)]
  captchaText.value = s
  captchaInput.value = ''
  showCaptchaError.value = false
}
function toastSuccess (msg) {
  Swal.fire({ title: msg, icon: 'success' })
}

function onSubmit (e) {
  e.preventDefault()
  if (captchaInput.value.trim() !== captchaText.value.trim()) {
    showCaptchaError.value = true
    return
  }
  showCaptchaError.value = false
  toastSuccess('Xác minh thành công! Form đã được gửi!')

  fullname.value = ''
  email.value = ''
  phoneNumber.value = ''
  subject.value = ''
  message.value = ''
  genCaptcha()
}

onMounted(genCaptcha)
</script>

<template>
  <div class="contact-page">
    <header class="hero">
      <div class="container text-center">
        <h1 class="hero-title">
          <i class="bi bi-envelope me-2"></i>Liên hệ với chúng tôi
        </h1>
        <p class="hero-sub">
          Nếu bạn cần hỗ trợ, phản hồi hay hợp tác – hãy để lại lời nhắn.
        </p>
      </div>
    </header>

    <main class="container py-4">
      <div class="row g-4 justify-content-center">
        <div class="col-lg-7">
          <div class="card border-0 shadow-sm rounded-4">
            <div class="card-body p-4">
              <h5 class="fw-bold mb-3"><i class="bi bi-chat-right-text me-2"></i>Gửi yêu cầu</h5>
              <form id="contactForm" @submit="onSubmit" novalidate>
                <div class="row g-3">
                  <div class="col-md-6">
                    <label for="fullname" class="form-label small fw-semibold">Họ và tên</label>
                    <input
                      id="fullname"
                      type="text"
                      class="form-control"
                      v-model.trim="fullname"
                      placeholder="Nguyễn Văn A"
                      required
                    />
                    <small class="text-muted">Nhập tên để tiện liên hệ bạn.</small>
                  </div>

                  <div class="col-md-6">
                    <label for="email" class="form-label small fw-semibold">Email</label>
                    <input
                      id="email"
                      type="email"
                      class="form-control"
                      v-model.trim="email"
                      placeholder="nguyenvana@gmail.com"
                      required
                    />
                    <small class="text-muted">Chúng tôi sẽ phản hồi qua email này.</small>
                  </div>

                  <div class="col-md-6">
                    <label for="phoneNumber" class="form-label small fw-semibold">Số điện thoại (không bắt buộc)</label>
                    <input
                      id="phoneNumber"
                      type="tel"
                      class="form-control"
                      v-model.trim="phoneNumber"
                      placeholder="09xx xxx xxx"
                      pattern="^[0-9\\s+()-]{8,}$"
                    />
                    <small class="text-muted">Có thể để trống.</small>
                  </div>

                  <div class="col-md-6">
                    <label for="subject" class="form-label small fw-semibold">Tiêu đề</label>
                    <input
                      id="subject"
                      class="form-control"
                      v-model.trim="subject"
                      placeholder="Chủ đề liên hệ"
                      required
                    />
                  </div>

                  <div class="col-12">
                    <label for="message" class="form-label small fw-semibold">Nội dung</label>
                    <textarea
                      id="message"
                      class="form-control"
                      rows="5"
                      placeholder="Mô tả ngắn gọn vấn đề hoặc yêu cầu của bạn…"
                      v-model.trim="message"
                      required
                    />
                    <small class="text-muted">Càng chi tiết, đội ngũ càng hỗ trợ nhanh.</small>
                  </div>

                  <div class="col-12">
                    <label class="form-label small fw-semibold">Mã xác minh</label>
                    <div class="d-flex align-items-center gap-2 flex-wrap">
                      <div class="captcha-box">
                        {{ captchaText }}
                      </div>
                      <button
                        type="button"
                        class="btn btn-outline-secondary btn-sm"
                        @click="genCaptcha"
                        title="Tạo mã mới"
                      >
                        <i class="bi bi-arrow-clockwise"></i>
                      </button>
                      <input
                        type="text"
                        class="form-control captcha-input"
                        placeholder="Nhập mã"
                        required
                        v-model="captchaInput"
                      />
                    </div>
                    <small v-if="showCaptchaError" class="text-danger d-block mt-1">
                      <i class="bi bi-exclamation-circle me-1"></i>Mã xác minh không đúng.
                    </small>
                    <small v-else class="text-muted d-block mt-1">
                      Phân biệt chữ HOA/thường.
                    </small>
                  </div>

                  <div class="col-12">
                    <button type="submit" class="btn btn-success w-100 fw-semibold">
                      <i class="bi bi-send-check me-1"></i> Gửi yêu cầu hỗ trợ
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        <div class="col-lg-5">
          <div class="card border-0 shadow-sm rounded-4 h-100">
            <div class="card-body p-4">
              <h5 class="fw-bold mb-3"><i class="bi bi-geo-alt me-2"></i>Thông tin liên hệ</h5>
              <ul class="list-unstyled small mb-4 text-muted">
                <li class="mb-2"><i class="bi bi-envelope me-2 text-success"></i>support@space-elearning.vn</li>
                <li class="mb-2"><i class="bi bi-telephone me-2 text-success"></i>+84 90 000 0000</li>
                <li class="mb-2"><i class="bi bi-clock me-2 text-success"></i>08:30–17:30 (T2–T6)</li>
              </ul>

              <div class="mini-map">
                <div class="mini-map-bg"></div>
                <div class="mini-map-mask"></div>
                <div class="mini-map-pin"><i class="bi bi-geo-alt-fill"></i></div>
              </div>
              <small class="text-muted d-block mt-2">
                Văn phòng FPoly Cần Thơ – hỗ trợ online toàn quốc.
              </small>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.contact-page {
  background: #fff;
  min-height: 100vh;
}

.hero {
  background: linear-gradient(180deg, #f8fafc, #ffffff);
  border-bottom: 1px solid #eef2f7;
  padding: 28px 0 18px;
}
.hero-title {
  font-weight: 800;
  color: #0f172a;
  margin: 0;
}
.hero-sub {
  color: #475569;
  margin: 6px 0 0;
}

.captcha-box {
  min-width: 112px;
  padding: 8px 10px;
  background: #111827;
  color: #fff;
  border-radius: 10px;
  font-weight: 800;
  letter-spacing: 2px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;
  user-select: none;
  text-align: center;
}
.captcha-input {
  max-width: 220px;
}

.mini-map {
  position: relative;
  border-radius: 14px;
  border: 1px solid #eef2f7;
  height: 180px;
  overflow: hidden;
}
.mini-map-bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(800px 400px at 10% 0%, rgba(34,197,94,.15), transparent 60%),
    radial-gradient(600px 300px at 110% 30%, rgba(14,165,233,.15), transparent 55%),
    #f8fafc;
}
.mini-map-mask {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, rgba(0,0,0,0.02), rgba(0,0,0,0));
}
.mini-map-pin {
  position: absolute;
  font-size: 28px;
  color: #22c55e;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -60%);
}

.card {
  border-radius: 14px;
}
</style>
