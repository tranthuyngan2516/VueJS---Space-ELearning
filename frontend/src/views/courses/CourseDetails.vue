
<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import http from "@/services/http";

const route = useRoute();
const router = useRouter();
const id = String(route.params.id || "");

const isAuthed = ref(false);
const me = ref(null);
function syncAuth() {
  isAuthed.value = localStorage.getItem("isAuthenticated") === "true";
  me.value = JSON.parse(localStorage.getItem("currentUser") || "null");
}
const isAdmin = computed(
  () => (me.value?.role || localStorage.getItem("role")) === "admin"
);

const loading = ref(true);
const error = ref("");
const course = ref({
  id,
  title: "",
  description: "",
  price: "",
  image: "",
  type: "",
  mode: "",
  language: "",
  topics: null,
  status: "AVAILABLE",
  category: "",
});

const priceDisplay = computed(() => {
  if ((course.value.type || "").toUpperCase() === "FREE") return "Miễn phí";
  const raw = Number(course.value.price);
  if (!raw || isNaN(raw)) return "—";
  return new Intl.NumberFormat("vi-VN").format(raw) + "đ";
});

const isDiscontinued = computed(
  () =>
    String(course.value.status || "AVAILABLE").toUpperCase() === "DISCONTINUED"
);
const statusLabel = computed(() =>
  isDiscontinued.value ? "Ngừng bán" : "Còn bán"
);

async function loadCourse() {
  loading.value = true;
  error.value = "";
  try {
    const { data } = await http.get(`/courses/${id}`);
    course.value = { ...course.value, ...data };
  } catch {
    error.value = `Không tải được khoá học (GET /courses/${id}).`;
  } finally {
    loading.value = false;
  }
}

const checkingOwned = ref(false);
const ownedByUser = ref(false);
async function checkOwnership() {
  ownedByUser.value = false;
  if (!isAuthed.value || isAdmin.value || !me.value?.id) return;

  checkingOwned.value = true;
  try {
    const uid = String(me.value.id);
    const { data } = await http.get("/enrollments", {
      params: { userId: uid, courseId: id, _limit: 1 },
    });
    ownedByUser.value = Array.isArray(data) && data.length > 0;
  } finally {
    checkingOwned.value = false;
  }
}

const canComment = computed(() =>
  isAdmin.value ? true : isAuthed.value && ownedByUser.value
);

async function onBuyNow() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser?.id) {
    return router.push({
      name: "SignInPage",
      query: { redirect: route.fullPath },
    });
  }
  if (isDiscontinued.value) return;

  await checkOwnership();
  if (ownedByUser.value) {
    return router.push({
      name: "UserCourses",
      query: { success: "Bạn đã mua khoá này trước đó." },
    });
  }
  router.push({ name: "CheckoutPage", query: { courseId: course.value.id } });
}

const loadingComments = ref(false);
const commentsError = ref("");
const flatComments = ref([]);

const topLevel = computed(() => flatComments.value.filter((c) => !c.parentId));
const repliesMap = computed(() => {
  const map = {};
  for (const c of flatComments.value)
    if (c.parentId) (map[c.parentId] ||= []).push(c);
  Object.values(map).forEach((arr) =>
    arr.sort((a, b) => b.createdAt - a.createdAt)
  );
  return map;
});

async function loadComments() {
  loadingComments.value = true;
  commentsError.value = "";
  try {
    const { data } = await http.get("/comments", {
      params: {
        courseId: id,
        _expand: "user",
        _sort: "createdAt",
        _order: "desc",
      },
    });
    const rows = Array.isArray(data) ? data : [];

    let userById = {};
    if (rows.some((c) => !c.user)) {
      try {
        const ur = await http.get("/users");
        const ul = Array.isArray(ur.data) ? ur.data : [];
        userById = Object.fromEntries(ul.map((u) => [String(u.id), u]));
      } catch {
        userById = {};
      }
    }

    flatComments.value = rows.map((c) => {
      const uid = String(c.userId);
      const u = c.user || userById[uid] || {};
      return {
        id: c.id,
        text: c.text,
        createdAt: c.createdAt,
        parentId: c.parentId,
        likes: c.likes ?? 0,
        userId: uid,
        userName: u.username || u.email || c.username || "Ẩn danh",
        userAvatar: u.avatar || "/images/Avatar.jpg",
        role: u.role || c.role || "student",
      };
    });
  } catch {
    commentsError.value = "Không tải được bình luận.";
  } finally {
    loadingComments.value = false;
  }
}

const newComment = ref("");
const replyOpen = reactive({});
const replyDraft = reactive({});
const commentError = ref("");

function isReplyOpen(cId) {
  return !!replyOpen[cId];
}
function toggleReplyBox(cId) {
  replyOpen[cId] = !replyOpen[cId];
  if (replyDraft[cId] === undefined) replyDraft[cId] = "";
}

async function submitComment() {
  if (!isAuthed.value) {
    return router.push({
      name: "SignInPage",
      query: { redirect: route.fullPath + "#commentForm" },
    });
  }
  if (!canComment.value) {
    commentError.value = "Bạn cần mua/đăng ký khoá học để bình luận.";
    return;
  }
  const text = newComment.value.trim();
  if (!text) {
    commentError.value = "Vui lòng nhập nội dung bình luận.";
    return;
  }
  commentError.value = "";
  const createdAt = Date.now();
  const payload = {
    courseId: id,
    userId: String(me.value?.id || ""),
    text,
    parentId: null,
    likes: 0,
    createdAt,
  };
  const optimistic = {
    id: `tmp-${createdAt}`,
    text,
    createdAt,
    parentId: null,
    likes: 0,
    userId: payload.userId,
    userName: me.value?.username || me.value?.email || "Ẩn danh",
    userAvatar: me.value?.avatar || "/images/Avatar.jpg",
    role: me.value?.role || "student",
  };
  flatComments.value.unshift(optimistic);
  try {
    const { data } = await http.post("/comments", payload);
    const i = flatComments.value.findIndex((x) => x.id === optimistic.id);
    if (i !== -1)
      flatComments.value[i] = { ...flatComments.value[i], id: data.id };
    newComment.value = "";
  } catch {
    flatComments.value = flatComments.value.filter(
      (x) => x.id !== optimistic.id
    );
    alert("Gửi bình luận thất bại, vui lòng thử lại.");
  }
}

async function submitReply(parent) {
  if (!isAuthed.value) {
    return router.push({
      name: "SignInPage",
      query: { redirect: route.fullPath + `#reply-${parent.id}` },
    });
  }
  if (!canComment.value) return;

  const draft = (replyDraft[parent.id] || "").trim();
  if (!draft) return;

  const createdAt = Date.now();
  const payload = {
    courseId: id,
    userId: String(me.value?.id || ""),
    text: draft,
    parentId: parent.id,
    likes: 0,
    createdAt,
  };
  const optimistic = {
    id: `tmp-${createdAt}`,
    text: draft,
    createdAt,
    parentId: parent.id,
    likes: 0,
    userId: payload.userId,
    userName: me.value?.username || me.value?.email || "Ẩn danh",
    userAvatar: me.value?.avatar || "/images/Avatar.jpg",
    role: me.value?.role || "student",
  };
  flatComments.value.unshift(optimistic);

  try {
    const { data } = await http.post("/comments", payload);
    const i = flatComments.value.findIndex((x) => x.id === optimistic.id);
    if (i !== -1)
      flatComments.value[i] = { ...flatComments.value[i], id: data.id };
    replyDraft[parent.id] = "";
  } catch {
    flatComments.value = flatComments.value.filter(
      (x) => x.id !== optimistic.id
    );
    alert("Gửi trả lời thất bại, vui lòng thử lại.");
  }
}

async function likeComment(cmt) {
  const original = cmt.likes || 0;
  cmt.likes = original + 1;
  try {
    await http.patch(`/comments/${cmt.id}`, { likes: cmt.likes });
  } catch {
    cmt.likes = original;
  }
}

async function moderate(cmt, action) {
  if (!isAdmin.value) return;
  if (action === "delete") {
    const backup = [...flatComments.value];
    flatComments.value = flatComments.value.filter(
      (x) => x.id !== cmt.id && x.parentId !== cmt.id
    );
    try {
      await http.delete(`/comments/${cmt.id}`);
      const replies = backup.filter((x) => x.parentId === cmt.id);
      await Promise.all(
        replies.map((r) => http.delete(`/comments/${r.id}`).catch(() => {}))
      );
    } catch {
      flatComments.value = backup;
      alert("Xoá bình luận thất bại.");
    }
  }
}

function timeFrom(ts) {
  if (!ts) return "vừa xong";
  const diff = Math.max(1, Math.floor((Date.now() - Number(ts)) / 1000));
  if (diff < 60) return `${diff}s trước`;
  const m = Math.floor(diff / 60);
  if (m < 60) return `${m} phút trước`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} giờ trước`;
  const d = Math.floor(h / 24);
  return `${d} ngày trước`;
}

onMounted(async () => {
  syncAuth();
  window.addEventListener("storage", syncAuth);
  window.addEventListener("auth-changed", syncAuth);
  await loadCourse();
  await checkOwnership();
  await loadComments();
});
onUnmounted(() => {
  window.removeEventListener("storage", syncAuth);
  window.removeEventListener("auth-changed", syncAuth);
});

const fallbackTopics = [
  {
    title: "Giới thiệu & nền tảng",
    items: ["Tổng quan kiến trúc", "Khi nào nên dùng", "Best practices cơ bản"],
  },
  {
    title: "Thiết kế & phát triển",
    items: [
      "Tổ chức module/service",
      "Giao tiếp giữa service",
      "Thiết kế CSDL",
    ],
  },
  {
    title: "Triển khai & vận hành",
    items: ["Docker/K8s", "Giám sát & logging", "CI/CD cơ bản"],
  },
];
</script>

<template>
  <div class="container-xxl page-wrap">
    <div v-if="loading" class="alert alert-info my-4">Đang tải khoá học…</div>
    <div v-else-if="error" class="alert alert-danger my-4">{{ error }}</div>

    <template v-else>
      <section class="card border-0 rounded-4 shadow hero overflow-hidden">
        <div
          class="hero-bg"
          :style="{
            backgroundImage: course.image
              ? `url(${course.image})`
              : `url(/images/placeholder-16x9.jpg)`,
          }"
        />
        <div class="hero-mask"></div>
        <div class="bubble b1"></div>
        <div class="bubble b2"></div>

        <div class="hero-inner container py-5 py-md-6">
          <div class="row align-items-center g-4">
            <div class="col-lg-8 text-white">
              <div class="d-inline-flex align-items-center gap-2 mb-2">
                <span class="spark"></span>
                <span class="badge badge-soft px-3 py-2">
                  <i class="bi bi-magic me-1"></i> New release
                </span>
              </div>

              <h1 class="display-5 fw-bold mb-2 title-glow title-wrap">
                <i class="bi bi-journal-bookmark me-2"></i>
                {{ course.title || "Khoá học" }}
              </h1>

              <p class="lead text-white-75 mb-3">
                {{
                  course.description?.slice(0, 140) ||
                  "Khoá học chất lượng, cập nhật thường xuyên, hướng dẫn thực chiến."
                }}
              </p>

              <div class="d-flex flex-wrap gap-2">
                <span
                  class="chip"
                  :class="
                    (course.type || '').toUpperCase() === 'FREE'
                      ? 'chip-free'
                      : 'chip-paid'
                  "
                >
                  <i class="bi bi-tag me-1"></i
                  >{{ (course.type || "—").toUpperCase() }}
                </span>
                <span class="chip"
                  ><i class="bi bi-tv me-1"></i>{{ course.mode || "—" }}</span
                >
                <span class="chip"
                  ><i class="bi bi-translate me-1"></i
                  >{{ course.language || "—" }}</span
                >
                <span class="chip"
                  ><i class="bi bi-grid me-1"></i
                  >{{ course.category || "Other" }}</span
                >
                <span
                  class="chip"
                  :class="isDiscontinued ? 'chip-off' : 'chip-on'"
                >
                  <i
                    class="bi"
                    :class="
                      isDiscontinued ? 'bi-slash-circle' : 'bi-check2-circle'
                    "
                  ></i>
                  {{ statusLabel }}
                </span>
              </div>
            </div>

            <div class="col-lg-4">
              <div class="glass p-4 rounded-4 text-center">
                <div class="text-white-75 small mb-1">Giá</div>
                <div
                  class="display-6 fw-black price mb-3"
                  :class="
                    (course.type || '').toUpperCase() === 'FREE'
                      ? 'text-free'
                      : 'text-danger'
                  "
                >
                  {{ priceDisplay }}
                </div>

                <div
                  v-if="isAdmin"
                  class="alert alert-dark-subtle py-2 px-3 mb-0 rounded-3"
                >
                  Admin đang xem • Trạng thái: <b>{{ statusLabel }}</b>
                </div>

                <template v-else>
                  <button
                    v-if="isAuthed && ownedByUser"
                    class="btn btn-outline-success w-100 fw-semibold text-light"
                    disabled
                  >
                    <i class="bi bi-check2-circle me-1"></i> Bạn đã sở hữu khoá
                    học này
                  </button>

                  <button
                    v-else-if="isDiscontinued"
                    class="btn btn-outline-light w-100 fw-semibold"
                    disabled
                  >
                    <i class="bi bi-slash-circle me-1"></i> Ngừng bán
                  </button>

                  <button
                    v-else
                    class="btn btn-success w-100 fw-semibold btn-shine"
                    :disabled="checkingOwned"
                    @click="onBuyNow"
                  >
                    <i
                      class="bi"
                      :class="
                        (course.type || '').toUpperCase() === 'FREE'
                          ? 'bi-person-plus'
                          : 'bi-cart-check'
                      "
                    ></i>
                    <span class="ms-1">
                      {{
                        (course.type || "").toUpperCase() === "FREE"
                          ? "Đăng ký miễn phí"
                          : "Mua ngay"
                      }}
                    </span>
                  </button>

                  <div v-if="checkingOwned" class="small text-white-75 mt-2">
                    Đang kiểm tra trạng thái sở hữu…
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div class="row g-4 mt-4">
        <div class="col-lg-8">
          <div class="card border-0 rounded-4 shadow-sm mb-3">
            <div class="card-body p-4">
              <h5 class="mb-3 text-secondary">
                <i class="bi bi-bullseye me-2"></i>Giới thiệu khoá học
              </h5>

              <div
                v-if="/<[a-z][\\s\\S]*>/i.test(course.description || '')"
                class="text-muted"
                v-html="course.description"
              />
              <p v-else class="text-muted mb-0">
                {{ course.description || "Khoá học đang cập nhật mô tả." }}
              </p>
            </div>
          </div>

          <div class="card border-0 rounded-4 shadow-sm mb-4">
            <div class="card-body p-4">
              <h5 class="mb-3 text-success">
                <i class="bi bi-list-ul me-2"></i>Bạn sẽ học những gì?
              </h5>

              <div class="accordion" id="curriculum">
                <div
                  v-for="(sec, si) in course.topics?.length
                    ? course.topics
                    : fallbackTopics"
                  :key="si"
                  class="accordion-item rounded-3 overflow-hidden border-0 shadow-xs mb-2"
                >
                  <h2 class="accordion-header">
                    <button
                      class="accordion-button collapsed"
                      type="button"
                      data-bs-toggle="collapse"
                      :data-bs-target="`#c${si}`"
                    >
                      <i class="bi bi-layers me-2 text-info"></i>{{ sec.title }}
                    </button>
                  </h2>
                  <div
                    :id="`c${si}`"
                    class="accordion-collapse collapse"
                    data-bs-parent="#curriculum"
                  >
                    <div class="accordion-body">
                      <ol class="mb-0 small text-muted ps-3">
                        <li
                          v-for="(it, ii) in sec.items"
                          :key="ii"
                          class="py-1"
                        >
                          {{ it }}
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card border-0 rounded-4 shadow-sm">
            <div class="card-body p-4">
              <h5 class="mb-3 text-secondary">Bình luận</h5>

              <div v-if="!isAuthed" class="alert alert-light border">
                Bạn phải
                <RouterLink
                  :to="{
                    name: 'SignInPage',
                    query: { redirect: $route.fullPath + '#commentForm' },
                  }"
                  >đăng nhập</RouterLink
                >
                để gửi bình luận.
              </div>

              <div
                v-else-if="!canComment"
                class="alert alert-warning d-flex align-items-center justify-content-between"
              >
                <span>Bạn cần <b>mua/đăng ký</b> khoá học để bình luận.</span>
              </div>

              <form
                v-else
                id="commentForm"
                class="mb-4"
                @submit.prevent="submitComment"
              >
                <textarea
                  class="form-control"
                  rows="3"
                  v-model="newComment"
                  placeholder="Viết bình luận…"
                />
                <div v-if="commentError" class="text-danger small mt-2">
                  {{ commentError }}
                </div>
                <div class="text-end mt-2">
                  <button class="btn btn-primary">Gửi bình luận</button>
                </div>
              </form>

              <div v-if="loadingComments" class="alert alert-info py-2">
                Đang tải bình luận…
              </div>
              <div v-else-if="commentsError" class="alert alert-danger py-2">
                {{ commentsError }}
              </div>

              <ul v-else class="list-unstyled">
                <li v-for="c in topLevel" :key="c.id" class="mb-4">
                  <div class="d-flex">
                    <img
                      :src="c.userAvatar || '/images/Avatar.jpg'"
                      @error="(e) => (e.target.src = '/images/Avatar.jpg')"
                      class="rounded-circle me-3"
                      width="40"
                      height="40"
                    />
                    <div class="flex-grow-1">
                      <div class="d-flex align-items-center gap-2 flex-wrap">
                        <strong>@{{ c.userName || "user" }}</strong>
                        <span v-if="c.role === 'admin'" class="badge bg-danger"
                          >ADMIN</span
                        >
                        <small class="text-muted">{{
                          timeFrom(c.createdAt)
                        }}</small>
                        <div v-if="isAdmin" class="ms-auto">
                          <select
                            class="form-select form-select-sm"
                            style="width: 120px"
                            @change="moderate(c, $event.target.value)"
                          >
                            <option value="">Quản lý</option>
                            <option value="delete">Xoá</option>
                          </select>
                        </div>
                      </div>

                      <div class="mt-1" style="word-break: break-word">
                        {{ c.text }}
                      </div>

                      <div class="mt-2 d-flex align-items-center gap-2">
                        <button
                          class="btn btn-sm btn-outline-secondary"
                          @click="likeComment(c)"
                        >
                          <i class="bi bi-hand-thumbs-up"></i
                          ><span class="ms-1">{{ c.likes || 0 }}</span>
                        </button>
                        <button
                          class="btn btn-sm btn-outline-secondary"
                          @click="toggleReplyBox(c.id)"
                        >
                          <i class="bi bi-reply"></i> Trả lời
                        </button>
                      </div>

                      <div
                        v-if="isReplyOpen(c.id)"
                        :id="`reply-${c.id}`"
                        class="mt-3"
                      >
                        <textarea
                          v-model="replyDraft[c.id]"
                          rows="2"
                          class="form-control"
                          placeholder="Viết trả lời…"
                        />
                        <div
                          class="text-end mt-2 d-flex gap-2 justify-content-end"
                        >
                          <button
                            class="btn btn-light btn-sm"
                            @click="toggleReplyBox(c.id)"
                          >
                            Huỷ
                          </button>
                          <button
                            class="btn btn-success btn-sm"
                            @click="submitReply(c)"
                          >
                            Gửi
                          </button>
                        </div>
                      </div>

                      <ul class="list-unstyled mt-3 ps-4 border-start">
                        <li
                          v-for="r in repliesMap[c.id] || []"
                          :key="r.id"
                          class="mb-3"
                        >
                          <div class="d-flex">
                            <img
                              :src="r.userAvatar || '/images/Avatar.jpg'"
                              @error="
                                (e) => (e.target.src = '/images/Avatar.jpg')
                              "
                              class="rounded-circle me-2"
                              width="32"
                              height="32"
                            />
                            <div class="flex-grow-1">
                              <div
                                class="d-flex align-items-center gap-2 flex-wrap"
                              >
                                <strong>@{{ r.userName || "user" }}</strong>
                                <span
                                  v-if="r.role === 'admin'"
                                  class="badge bg-info"
                                  >ADMIN</span
                                >
                                <small class="text-muted">{{
                                  timeFrom(r.createdAt)
                                }}</small>
                                <div v-if="isAdmin" class="ms-auto">
                                  <select
                                    class="form-select form-select-sm"
                                    style="width: 120px"
                                    @change="moderate(r, $event.target.value)"
                                  >
                                    <option value="">Quản lý</option>
                                    <option value="delete">Xoá</option>
                                  </select>
                                </div>
                              </div>

                              <div class="mt-1" style="word-break: break-word">
                                {{ r.text }}
                              </div>

                              <div class="mt-2 d-flex align-items-center gap-2">
                                <button
                                  class="btn btn-sm btn-outline-secondary"
                                  @click="likeComment(r)"
                                >
                                  <i class="bi bi-hand-thumbs-up"></i
                                  ><span class="ms-1">{{ r.likes || 0 }}</span>
                                </button>
                                <button
                                  class="btn btn-sm btn-outline-secondary"
                                  @click="toggleReplyBox(r.id)"
                                >
                                  <i class="bi bi-reply"></i> Trả lời
                                </button>
                              </div>

                              <div
                                v-if="isReplyOpen(r.id)"
                                :id="`reply-${r.id}`"
                                class="mt-2"
                              >
                                <textarea
                                  v-model="replyDraft[r.id]"
                                  rows="2"
                                  class="form-control"
                                  placeholder="Viết trả lời…"
                                />
                                <div
                                  class="text-end mt-2 d-flex gap-2 justify-content-end"
                                >
                                  <button
                                    class="btn btn-light btn-sm"
                                    @click="toggleReplyBox(r.id)"
                                  >
                                    Huỷ
                                  </button>
                                  <button
                                    class="btn btn-success btn-sm"
                                    @click="submitReply(r)"
                                  >
                                    Gửi
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </div>
                </li>

                <li v-if="!topLevel.length" class="text-muted">
                  Chưa có bình luận nào.
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div class="col-lg-4 d-none d-lg-block">
          <div
            class="card border-0 rounded-4 shadow-sm position-sticky"
            style="top: 96px"
          >
            <div class="card-body p-4">
              <h6 class="text-secondary mb-3">
                <i class="bi bi-info-circle me-1"></i>Thông tin nhanh
              </h6>
              <ul class="list-unstyled small mb-0">
                <li class="mb-2">
                  <i class="bi bi-check-circle text-success me-2"></i>Truy cập
                  trọn đời
                </li>
                <li class="mb-2">
                  <i class="bi bi-check-circle text-success me-2"></i>Cập nhật
                  nội dung liên tục
                </li>
                <li class="mb-2">
                  <i class="bi bi-check-circle text-success me-2"></i>Cộng đồng
                  hỗ trợ
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div class="buybar d-lg-none" v-if="!isAdmin">
        <div
          class="container d-flex align-items-center justify-content-between py-2"
        >
          <div class="fw-bold">
            <span class="small text-white-50">Giá</span>
            <div class="text-white h5 m-0">{{ priceDisplay }}</div>
          </div>

          <button
            v-if="isAuthed && ownedByUser"
            class="btn btn-outline-light btn-sm px-3"
            disabled
          >
            <i class="bi bi-check2-circle me-1"></i> Đã sở hữu
          </button>

          <button
            v-else-if="isDiscontinued"
            class="btn btn-outline-light btn-sm px-3"
            disabled
          >
            <i class="bi bi-slash-circle me-1"></i> Ngừng bán
          </button>

          <button
            v-else
            class="btn btn-light btn-sm px-3 fw-semibold"
            :disabled="checkingOwned"
            @click="onBuyNow"
          >
            {{
              (course.type || "").toUpperCase() === "FREE"
                ? "Đăng ký"
                : "Mua ngay"
            }}
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.page-wrap {
  margin-top: 84px;
}
.hero {
  min-height: 320px;
  position: relative;
  background: #0b2e23;
}
.hero-bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  transform: scale(1.06);
  filter: saturate(1.05) contrast(1.03) brightness(0.95);
}
.hero-mask {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      1200px 600px at 10% -10%,
      rgba(25, 135, 84, 0.35),
      transparent 60%
    ),
    radial-gradient(
      1000px 700px at 120% 20%,
      rgba(13, 110, 253, 0.22),
      transparent 55%
    ),
    linear-gradient(180deg, rgba(0, 0, 0, 0.12), rgba(0, 0, 0, 0.22));
}
.hero-inner {
  position: relative;
  z-index: 2;
}

.title-wrap {
  display: inline-block;
  padding: 0.4rem 0.7rem;
  border-radius: 0.7rem;
  background: linear-gradient(90deg, rgba(0, 0, 0, 0.55), rgba(0, 0, 0, 0.28));
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
  -webkit-text-stroke: 0.6px rgba(255, 255, 255, 0.35);
}
.title-glow {
  color: #f9fafb;
  text-shadow:
    0 6px 18px rgba(0, 0, 0, 0.24),
    0 0 16px rgba(16, 185, 129, 0.22);
}

.badge-soft {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.bubble {
  position: absolute;
  border-radius: 50%;
  filter: blur(6px);
  z-index: 1;
  opacity: 0.35;
}
.b1 {
  width: 220px;
  height: 220px;
  right: -60px;
  top: -40px;
  background: radial-gradient(circle at 30% 30%, #22c55e, #0ea5e9);
  animation: float 9s ease-in-out infinite;
}
.b2 {
  width: 160px;
  height: 160px;
  left: -40px;
  bottom: -40px;
  background: radial-gradient(circle at 30% 30%, #0ea5e9, #22c55e);
  animation: float 11s ease-in-out infinite reverse;
}
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-12px);
  }
}

.chip {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 0.5rem 0.75rem;
  border-radius: 999px;
  backdrop-filter: blur(4px);
}
.chip-free {
  background: rgba(34, 197, 94, 0.18);
  border-color: rgba(34, 197, 94, 0.35);
}
.chip-paid {
  background: rgba(255, 193, 7, 0.18);
  border-color: rgba(255, 193, 7, 0.4);
}
.chip-on {
  background: rgba(34, 197, 94, 0.18);
  border-color: rgba(34, 197, 94, 0.4);
  color: #d1fae5;
}
.chip-off {
  background: rgba(244, 63, 94, 0.18);
  border-color: rgba(244, 63, 94, 0.45);
  color: #ffe4e6;
}

.glass {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}
.text-free {
  color: #22c55e;
}

.btn-shine {
  position: relative;
  overflow: hidden;
}
.btn-shine::after {
  content: "";
  position: absolute;
  inset: -200%;
  transform: skewX(-20deg);
  background: linear-gradient(
    90deg,
    transparent 40%,
    rgba(255, 255, 255, 0.4),
    transparent 60%
  );
  animation: shine 2.6s ease-in-out infinite;
}
@keyframes shine {
  0% {
    left: -120%;
  }
  100% {
    left: 120%;
  }
}

.shadow-xs {
  box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.06);
}

.buybar {
  position: sticky;
  bottom: 0;
  z-index: 1030;
  background:
    linear-gradient(180deg, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.35)), #0f3a2d;
  color: #fff;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
}

.text-white-75 {
  color: rgba(255, 255, 255, 0.75);
}
.fw-black {
  font-weight: 900;
}
</style>
