<template>
  <div class="cf-wrap">
    <div class="cf-top">
      <h1 class="cf-title">
        <i class="bi bi-journal-text me-2"></i>
        {{ isEdit ? "Chỉnh sửa khoá học" : "Thêm khoá học" }}
      </h1>

      <div class="cf-actions">
        <button
          class="btn btn-success text-white"
          type="button"
          :disabled="saving || uploadingImage"
          @click="save"
        >
          <span v-if="saving">
            <i class="bi bi-arrow-repeat me-1"></i> Đang lưu…
          </span>
          <span v-else class="fw-bold">
            <i class="bi bi-save2 me-1"></i
            >{{ isEdit ? "Lưu thay đổi" : "Thêm khoá học" }}
          </span>
        </button>

        <button
          v-if="isEdit"
          class="btn btn-danger text-white"
          type="button"
          :disabled="saving || uploadingImage"
          @click="remove"
          title="Chỉ xoá khi khoá học đã đặt trạng thái Ngừng bán"
        >
          <i class="bi bi-trash3 me-1"></i> Xoá
        </button>
      </div>
    </div>

    <div class="cf-shell">
      <form @submit.prevent="save" novalidate>
        <div class="grid-2">
          <section class="card">
            <div class="card-body">
              <label class="label"
                >Tên khoá học <span class="req">*</span></label
              >
              <input
                v-model.trim="form.title"
                type="text"
                class="input"
                placeholder="VD: Lập trình Web Fullstack"
              />
              <div v-if="fieldErrors.title" class="err">
                {{ fieldErrors.title }}
              </div>

              <label class="label mt-12"
                >Mô tả <span class="req">*</span></label
              >
              <textarea
                v-model.trim="form.description"
                rows="3"
                class="input"
                placeholder="Khoá học giúp bạn..."
              />
              <div v-if="fieldErrors.description" class="err">
                {{ fieldErrors.description }}
              </div>

              <label class="label mt-12"
                >Danh mục <span class="req">*</span></label
              >
              <select v-model="form.category" class="select">
                <option value="">-- Chọn --</option>
                <option>Java</option>
                <option>Database</option>
                <option>DevOps</option>
                <option>Security</option>
                <option>Other</option>
              </select>
              <div v-if="fieldErrors.category" class="err">
                {{ fieldErrors.category }}
              </div>
            </div>
          </section>

          <section class="card">
            <div class="card-body">
              <div class="grid-2 gap-12">
                <div>
                  <label class="label"
                    >Giá
                    <span class="req" v-if="form.type === 'PAID'"
                      >*</span
                    ></label
                  >
                  <input
                    v-model="form.price"
                    type="text"
                    inputmode="numeric"
                    class="input text-end"
                    placeholder="0"
                    :disabled="form.type === 'FREE'"
                  />
                  <small class="hint" v-if="form.type === 'FREE'"
                    >Khoá học miễn phí</small
                  >
                  <div v-if="fieldErrors.price" class="err">
                    {{ fieldErrors.price }}
                  </div>
                </div>

                <div>
                  <label class="label">Loại <span class="req">*</span></label>
                  <select v-model="form.type" class="select">
                    <option value="">-- Chọn --</option>
                    <option value="PAID">PAID</option>
                    <option value="FREE">FREE</option>
                  </select>
                  <div v-if="fieldErrors.type" class="err">
                    {{ fieldErrors.type }}
                  </div>
                </div>

                <div>
                  <label class="label"
                    >Hình thức <span class="req">*</span></label
                  >
                  <select v-model="form.mode" class="select">
                    <option value="">-- Chọn --</option>
                    <option value="self-paced">Tự học</option>
                    <option value="instructor_led">
                      Có giảng viên hướng dẫn
                    </option>
                  </select>
                  <div v-if="fieldErrors.mode" class="err">
                    {{ fieldErrors.mode }}
                  </div>
                </div>

                <div>
                  <label class="label"
                    >Ngôn ngữ <span class="req">*</span></label
                  >
                  <select v-model="form.language" class="select">
                    <option value="">-- Chọn --</option>
                    <option value="vi">Tiếng Việt</option>
                    <option value="en">Tiếng Anh</option>
                  </select>
                  <div v-if="fieldErrors.language" class="err">
                    {{ fieldErrors.language }}
                  </div>
                </div>
              </div>

              <hr class="my-3" />

              <div>
                <label class="label"
                  >Trạng thái bán <span class="req">*</span></label
                >
                <div class="radios">
                  <label class="radio">
                    <input
                      type="radio"
                      value="AVAILABLE"
                      v-model="form.status"
                    />
                    <span>Đang bán</span>
                  </label>
                  <label class="radio">
                    <input
                      type="radio"
                      value="DISCONTINUED"
                      v-model="form.status"
                    />
                    <span>Ngừng bán</span>
                  </label>
                </div>
              </div>
            </div>
          </section>

          <section class="card span-2">
            <div class="card-body">
              <div class="grid-2 gap-12">
                <div>
                  <label class="label"
                    >Ảnh bìa <span class="req">*</span></label
                  >
                  <input
                    ref="fileInput"
                    @change="pickImage"
                    type="file"
                    accept="image/*"
                    class="input"
                  />
                  <div v-if="fieldErrors.image" class="err">
                    {{ fieldErrors.image }}
                  </div>
                  <div v-if="imageError" class="warn">{{ imageError }}</div>
                  <div v-if="uploadingImage" class="warn">
                    <i class="bi bi-cloud-upload me-1"></i>Đang upload...
                  </div>
                </div>

                <div>
                  <div class="preview">
                    <img
                      v-if="imagePreview || form.image"
                      :src="imagePreview || form.image"
                      alt="preview"
                      loading="lazy"
                    />
                    <div v-else class="preview-empty">
                      <i class="bi bi-image"></i>
                    </div>
                  </div>
                  <div class="mt-8">
                    <button
                      class="btn btn-ghost"
                      type="button"
                      @click="clearImage"
                    >
                      <i class="bi bi-x-circle me-1"></i> Xoá ảnh
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div v-if="formError" class="alert">
          <i class="bi bi-exclamation-triangle me-2"></i>{{ formError }}
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const route = useRoute();
const router = useRouter();
const id = computed(() => String(route.params.id || ""));
const isEdit = computed(() => !!id.value);
const baseURL = "http://localhost:3000";

const emptyCourse = () => ({
  title: "",
  description: "",
  category: "",
  price: "",
  type: "",
  mode: "",
  language: "",
  image: "",
  status: "AVAILABLE",
  createdAt: null,
  updatedAt: null,
});

const form = ref(emptyCourse());
const fieldErrors = ref({ ...emptyCourse(), status: "" });
const formError = ref("");
const imageError = ref("");
const imagePreview = ref("");
const uploadingImage = ref(false);
const saving = ref(false);
const fileInput = ref(null);

onMounted(init);
watch(id, init);

onBeforeUnmount(() => {
  if (imagePreview.value?.startsWith("blob:"))
    URL.revokeObjectURL(imagePreview.value);
});

watch(
  () => form.value.type,
  (t) => {
    if (t === "FREE") form.value.price = "0";
  }
);

async function init() {
  formError.value = "";
  imageError.value = "";
  if (imagePreview.value?.startsWith("blob:"))
    URL.revokeObjectURL(imagePreview.value);
  imagePreview.value = "";
  Object.keys(fieldErrors.value).forEach((k) => (fieldErrors.value[k] = ""));
  if (isEdit.value) await loadCourse();
  else form.value = emptyCourse();
}

async function loadCourse() {
  try {
    const { data } = await axios.get(`${baseURL}/courses/${id.value}`);
    form.value = {
      ...emptyCourse(),
      ...data,
      price: String(data?.price ?? ""),
      status: String(data?.status || "AVAILABLE").toUpperCase(),
    };
  } catch {
    formError.value = `Không tải được khoá học (GET /courses/${id.value}).`;
  }
}

async function save() {
  if (uploadingImage.value) {
    formError.value = "Ảnh đang upload. Vui lòng đợi hoàn tất rồi mới lưu.";
    return;
  }
  saving.value = true;
  formError.value = "";
  if (!validateFields()) {
    saving.value = false;
    return;
  }

  const now = Date.now();
  const rawPrice = onlyDigits(form.value.price);
  const payload = { ...form.value, price: rawPrice, updatedAt: now };

  try {
    if (isEdit.value) {
      await axios.put(`${baseURL}/courses/${id.value}`, payload);
    } else {
      payload.createdAt = now;
      await axios.post(`${baseURL}/courses`, payload);
    }

    const result = await Swal.fire({
      icon: "success",
      title: isEdit.value ? "Đã lưu thay đổi" : "Thêm khoá học thành công",
      confirmButtonText: "Xem tất cả khoá học",
      showCancelButton: true,
      cancelButtonText: "Ở lại trang này",
      confirmButtonColor: "#16a34a",
    });
    if (result.isConfirmed) router.push({ name: "AdminAllCourses" });
  } catch (e) {
    formError.value = e?.message || "Có lỗi xảy ra khi lưu.";
  } finally {
    saving.value = false;
  }
}

async function remove() {
  if (!isEdit.value) return;

  if (
    String(form.value.status || "AVAILABLE").toUpperCase() !== "DISCONTINUED"
  ) {
    await Swal.fire({
      icon: "info",
      title: "Chưa thể xoá",
      text: "Khoá học vẫn đang được bán nên không thể xoá.",
      confirmButtonText: "Đã hiểu",
      confirmButtonColor: "#16a34a",
    });
    return;
  }

  const ok = await Swal.fire({
    icon: "warning",
    title: "Xoá khoá học?",
    text: "Hành động này chỉ xoá trên web quản trị. Học viên đã mua vẫn giữ khoá trong trang của họ.",
    showCancelButton: true,
    confirmButtonText: "Xoá",
    cancelButtonText: "Huỷ",
    confirmButtonColor: "#dc2626",
  });
  if (!ok.isConfirmed) return;

  saving.value = true;
  formError.value = "";
  try {
    await axios.delete(`${baseURL}/courses/${id.value}`);
    await Swal.fire({
      icon: "success",
      title: "Đã xoá",
      confirmButtonText: "Quay lại danh sách",
      confirmButtonColor: "#16a34a",
    });
    router.push({ name: "AdminAllCourses" });
  } catch {
    formError.value = `Xoá thất bại (DELETE /courses/${id.value}).`;
  } finally {
    saving.value = false;
  }
}

function validateFields() {
  let ok = true;
  const v = form.value;
  Object.keys(fieldErrors.value).forEach((k) => (fieldErrors.value[k] = ""));

  if (!v.title?.trim()) {
    fieldErrors.value.title = "Tên khoá học không được để trống.";
    ok = false;
  }
  if (!v.description?.trim()) {
    fieldErrors.value.description = "Mô tả không được để trống.";
    ok = false;
  }
  if (!v.category) {
    fieldErrors.value.category = "Vui lòng chọn danh mục.";
    ok = false;
  }

  if (!v.type) {
    fieldErrors.value.type = "Vui lòng chọn loại khoá học.";
    ok = false;
  }

  if (v.type === "FREE") {
    v.price = "0";
  } else {
    const n = Number(onlyDigits(v.price));
    if (!n || Number.isNaN(n)) {
      fieldErrors.value.price = "Giá khoá học không hợp lệ.";
      ok = false;
    } else if (n < 1000) {
      fieldErrors.value.price = "Giá khoá học phải trên 1.000.";
      ok = false;
    }
  }

  if (!v.mode) {
    fieldErrors.value.mode = "Vui lòng chọn hình thức học.";
    ok = false;
  }
  if (!v.language) {
    fieldErrors.value.language = "Vui lòng chọn ngôn ngữ.";
    ok = false;
  }

  if (!v.status) {
    fieldErrors.value.status = "Vui lòng chọn trạng thái bán.";
    ok = false;
  }

  if (uploadingImage.value) {
    fieldErrors.value.image = "Đang upload ảnh, vui lòng đợi.";
    ok = false;
  } else if (!v.image) {
    fieldErrors.value.image = "Ảnh khoá học là bắt buộc.";
    ok = false;
  } else if (!/^https?:\/\//i.test(v.image)) {
    fieldErrors.value.image = "Ảnh chưa upload xong.";
    ok = false;
  }

  return ok;
}

function clearImage() {
  if (imagePreview.value?.startsWith("blob:"))
    URL.revokeObjectURL(imagePreview.value);
  imagePreview.value = "";
  form.value.image = "";
  if (fileInput.value) fileInput.value.value = "";
}

function onlyDigits(v) {
  return String(v ?? "").replace(/\D+/g, "");
}

async function pickImage(e) {
  imageError.value = "";
  const input = e.target;
  const file = input.files?.[0];
  if (!file) return;

  const okTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
  if (!okTypes.includes(file.type)) {
    imageError.value = "Chỉ chấp nhận JPEG/PNG/WEBP/GIF.";
    input.value = "";
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    imageError.value = "Ảnh vượt quá 2MB.";
    input.value = "";
    return;
  }

  if (imagePreview.value?.startsWith("blob:"))
    URL.revokeObjectURL(imagePreview.value);
  imagePreview.value = URL.createObjectURL(file);

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "vue_upload_images");

  uploadingImage.value = true;
  try {
    const res = await fetch(
      "https://api.cloudinary.com/v1_1/dkopskkmj/image/upload",
      { method: "POST", body: formData }
    );
    const data = await res.json();
    if (data?.secure_url) {
      form.value.image = data.secure_url;
      imageError.value = "";
    } else {
      throw new Error(
        data?.error?.message || "Không lấy được URL từ Cloudinary."
      );
    }
    // eslint-disable-next-line no-unused-vars
  } catch (err) {
    imageError.value = "Không upload được ảnh. Vui lòng thử lại.";
    form.value.image = "";
    if (imagePreview.value?.startsWith("blob:"))
      URL.revokeObjectURL(imagePreview.value);
    imagePreview.value = "";
    if (fileInput.value) fileInput.value.value = "";
  } finally {
    uploadingImage.value = false;
  }
}
</script>

<style scoped>
.cf-wrap {
  min-height: 100vh;
  background: #eef5f1;
  display: grid;
  place-items: start center;
  padding: 16px;
}
.cf-shell {
  width: min(1040px, 96vw);
}

.cf-top {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: min(1040px, 96vw);
  padding: 12px 14px;
  margin-bottom: 12px;
  background: #0f4a31;
  color: #eaf7ef;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  box-shadow: 0 10px 22px rgba(15, 74, 49, 0.16);
}
.cf-title {
  margin: 0;
  font-weight: 900;
  font-size: 25px;
  display: flex;
  align-items: center;
  color: #ffffff;
}
.cf-actions {
  display: flex;
  gap: 8px;
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.gap-12 {
  gap: 12px;
}
.mt-12 {
  margin-top: 12px;
}
.mt-8 {
  margin-top: 8px;
}

.card {
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.04);
}
.card-body {
  padding: 14px;
}
.span-2 {
  grid-column: 1 / -1;
}

.label {
  font-weight: 800;
  color: #145a3a;
  margin-bottom: 6px;
  display: block;
}
.req {
  color: #ef4444;
  margin-left: 4px;
}
.input,
.select {
  width: 100%;
  padding: 10px 12px;
  background: #ffffff;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  outline: none;
  color: #0f172a;
}
.input:focus,
.select:focus {
  border-color: #a7f3d0;
  box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.18);
}
.text-end {
  text-align: end;
}
.select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  padding-right: 36px;
}

.radios {
  display: flex;
  gap: 12px;
  margin-top: 4px;
}
.radio {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 999px;
  background: #ffffff;
}
.radio input {
  accent-color: #22c55e;
}

.err {
  color: #b91c1c;
  font-size: 0.9rem;
  margin-top: 6px;
}
.warn {
  color: #b45309;
  font-size: 0.9rem;
  margin-top: 6px;
}

.preview {
  aspect-ratio: 16/9;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  background: #f8fafc;
  display: grid;
  place-items: center;
  overflow: hidden;
}
.preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.preview-empty {
  color: #94a3b8;
  font-size: 2rem;
}

.btn {
  border-radius: 10px;
  padding: 10px 14px;
  font-weight: 800;
  border: 1px solid transparent;
  cursor: pointer;
}
.btn-ghost {
  background: #ffffff;
  color: #145a3a;
  border: 1px solid #cfeede;
}
.btn-ghost:hover {
  background: #f6fff9;
}
.alert {
  margin-top: 8px;
  background: #fff3cd;
  border: 1px solid #ffe69c;
  color: #664d03;
  border-radius: 12px;
  padding: 10px 12px;
}

@media (max-width: 992px) {
  .grid-2 {
    grid-template-columns: 1fr;
  }
  .span-2 {
    grid-column: auto;
  }
  .cf-top {
    border-radius: 10px;
  }
}
</style>
