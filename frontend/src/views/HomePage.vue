<template>
  <div class="home-container">
    <div class="container-fluid p-0">
      <div
        id="homeCarousel"
        class="carousel slide"
        data-bs-ride="carousel"
        data-bs-interval="5000"
      >
        <div class="carousel-indicators">
          <button
            type="button"
            data-bs-target="#homeCarousel"
            data-bs-slide-to="0"
            class="active"
            aria-current="true"
            aria-label="Slide 1"
          ></button>
          <button
            type="button"
            data-bs-target="#homeCarousel"
            data-bs-slide-to="1"
            aria-label="Slide 2"
          ></button>
          <button
            type="button"
            data-bs-target="#homeCarousel"
            data-bs-slide-to="2"
            aria-label="Slide 3"
          ></button>
        </div>
        <div class="carousel-inner">
          <div class="carousel-item active">
            <div class="slide-wrapper">
              <div class="container h-100">
                <div class="row h-100 align-items-center">
                  <div class="col-md-6 slide-text">
                    <h2 class="display-5 fw-bold">Khám Phá Lộ Trình Java</h2>
                    <p class="lead my-3">
                      Lộ trình học Java chuyên sâu, từ cơ bản đến nâng cao.
                    </p>
                    <button type="button" class="btn slide-btn">
                      Xem Lộ Trình
                    </button>
                  </div>
                  <div class="col-md-6 text-center slide-gfx">
                    <img
                      src="/images/Java_Roadmap_HomePic.png"
                      alt="Java Roadmap"
                      class="img-fluid slide-image"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="carousel-item">
            <div class="slide-wrapper">
              <div class="container h-100">
                <div class="row h-100 align-items-center">
                  <div class="col-md-6 slide-text">
                    <h2 class="display-5 fw-bold">Học Lập Trình Online</h2>
                    <p class="lead my-3">
                      Các khoá học đa dạng, chất lượng cao, thực chiến.
                    </p>
                    <button type="button" class="btn slide-btn">
                      Đăng Ký Ngay
                    </button>
                  </div>
                  <div class="col-md-6 text-center slide-gfx">
                    <img
                      src="/images/carousel-1.jpg"
                      alt="Carousel 1"
                      class="img-fluid slide-image"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="carousel-item">
            <div class="slide-wrapper">
              <div class="container h-100">
                <div class="row h-100 align-items-center">
                  <div class="col-md-6 slide-text">
                    <h2 class="display-5 fw-bold">Cộng Đồng Hỗ Trợ</h2>
                    <p class="lead my-3">
                      Tham gia cộng đồng để trao đổi, học hỏi và phát triển.
                    </p>
                    <button type="button" class="btn slide-btn">
                      Tham Gia
                    </button>
                  </div>
                  <div class="col-md-6 text-center slide-gfx">
                    <img
                      src="/images/carousel-2.jpg"
                      alt="Carousel 2"
                      class="img-fluid slide-image"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <button
          class="carousel-control-prev"
          type="button"
          data-bs-target="#homeCarousel"
          data-bs-slide="prev"
        >
          <span class="carousel-control-prev-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Previous</span>
        </button>
        <button
          class="carousel-control-next"
          type="button"
          data-bs-target="#homeCarousel"
          data-bs-slide="next"
        >
          <span class="carousel-control-next-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Next</span>
        </button>
      </div>
    </div>
    <main>
      <div class="container my-5" id="courses">
        <div v-if="loading" class="alert alert-info">Đang tải khoá học…</div>
        <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

        <div v-else>
          <section id="pro-courses" class="mb-5">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h2 class="section-title">
                Khoá học nổi bật
                <span class="badge bg-primary">MỚI</span>
              </h2>
            </div>
            <div class="row">
              <div
                v-for="c in paidCourses.slice(0, 3)"
                :key="c.id"
                class="col-12 col-sm-6 col-lg-4 mb-4"
              >
                <div class="course-item">
                  <RouterLink
                    :to="
                      c.to || {
                        name: 'CourseDetail',
                        params: { id: String(c.id) },
                      }
                    "
                    class="course-link"
                  >
                    <div class="course-thumbnail">
                      <img
                        :src="c.image"
                        :alt="c.title"
                        class="course-image"
                        loading="lazy"
                      />
                    </div>
                    <div class="course-body">
                      <h5 class="course-title">{{ c.title }}</h5>
                      <div class="course-price">
                        <span class="price-new">{{
                          formatPrice(c.price)
                        }}</span>
                      </div>
                    </div>
                  </RouterLink>
                </div>
              </div>
            </div>
            <div v-if="!paidCourses.length" class="text-center text-muted py-3">
              Chưa có khoá học Pro nào.
            </div>
          </section>

          <section id="free-courses" class="mb-5">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h2 class="section-title">Khoá học miễn phí</h2>
            </div>
            <div class="row">
              <div
                v-for="c in freeCourses"
                :key="c.id"
                class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4"
              >
                <div class="course-item">
                  <RouterLink
                    :to="
                      c.to || {
                        name: 'CourseDetail',
                        params: { id: String(c.id) },
                      }
                    "
                    class="course-link"
                  >
                    <div class="course-thumbnail">
                      <img
                        :src="c.image"
                        :alt="c.title"
                        class="course-image"
                        loading="lazy"
                      />
                    </div>
                    <div class="course-body">
                      <h5 class="course-title">{{ c.title }}</h5>
                      <div class="course-price">
                        <span class="price-free">Miễn phí</span>
                      </div>
                    </div>
                  </RouterLink>
                </div>
              </div>
            </div>
            <div v-if="!freeCourses.length" class="text-center text-muted py-3">
              Chưa có khoá học miễn phí nào. <br />
              <small
                >(Hãy thêm khoá học có `type: "FREE"` vào tệp `db.json` của bạn
                nhé)</small
              >
            </div>
          </section>

          <section id="blog-posts" class="my-5 pt-3">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h2 class="section-title">Bài viết nổi bật</h2>
              <a href="#" class="view-all-link" @click.prevent>Xem tất cả ></a>
            </div>

            <div class="row">
              <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                <a href="#" class="blog-post-card" @click.prevent>
                  <div class="post-thumbnail">
                    <img
                      src="https://placehold.co/600x400/FFF1F2/EC4899?text=Blog+Post"
                      alt="Bài viết 1"
                    />
                  </div>
                  <div class="post-body">
                    <h5 class="post-title">
                      Tổng hợp các sản phẩm của học viên
                    </h5>
                    <div class="post-meta">
                      <span>Admin</span>
                      <span class="dot-divider">&middot;</span>
                      <span>8 phút đọc</span>
                    </div>
                  </div>
                </a>
              </div>
              <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                <a href="#" class="blog-post-card" @click.prevent>
                  <div class="post-thumbnail">
                    <img
                      src="https://placehold.co/600x400/ECFDF5/10B981?text=ES6"
                      alt="Bài viết 2"
                    />
                  </div>
                  <div class="post-body">
                    <h5 class="post-title">
                      [Phần 1] Tạo dự án ReactJS với Webpack
                    </h5>
                    <div class="post-meta">
                      <span>Admin</span>
                      <span class="dot-divider">&middot;</span>
                      <span>12 phút đọc</span>
                    </div>
                  </div>
                </a>
              </div>
              <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                <a href="#" class="blog-post-card" @click.prevent>
                  <div class="post-thumbnail">
                    <img
                      src="https://placehold.co/600x400/F3F4F6/1F2937?text=GitHub"
                      alt="Bài viết 3"
                    />
                  </div>
                  <div class="post-body">
                    <h5 class="post-title">
                      Cách đưa code lên GitHub và tạo GitHub Pages
                    </h5>
                    <div class="post-meta">
                      <span>Võ Minh Kha</span>
                      <span class="dot-divider">&middot;</span>
                      <span>4 phút đọc</span>
                    </div>
                  </div>
                </a>
              </div>
              <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                <a href="#" class="blog-post-card" @click.prevent>
                  <div class="post-thumbnail">
                    <img
                      src="https://placehold.co/600x400/FDFBFB/444444?text=Ký+sự"
                      alt="Bài viết 4"
                    />
                  </div>
                  <div class="post-body">
                    <h5 class="post-title">Ký sự ngày thứ 25 học ở F8</h5>
                    <div class="post-meta">
                      <span>Sơn Sơn</span>
                      <span class="dot-divider">&middot;</span>
                      <span>1 phút đọc</span>
                    </div>
                  </div>
                </a>
              </div>

              <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                <a href="#" class="blog-post-card" @click.prevent>
                  <div class="post-thumbnail">
                    <img
                      src="https://placehold.co/600x400/ECF2FF/4338CA?text=Tài+nguyên"
                      alt="Bài viết 5"
                    />
                  </div>
                  <div class="post-body">
                    <h5 class="post-title">
                      Các nguồn tài nguyên hữu ích cho 1 front-end developer
                    </h5>
                    <div class="post-meta">
                      <span>Dương Vương</span>
                      <span class="dot-divider">&middot;</span>
                      <span>2 phút đọc</span>
                    </div>
                  </div>
                </a>
              </div>
              <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                <a href="#" class="blog-post-card" @click.prevent>
                  <div class="post-thumbnail">
                    <img
                      src="https://placehold.co/600x400/F0FDFA/0D9488?text=Thời+gian"
                      alt="Bài viết 6"
                    />
                  </div>
                  <div class="post-body">
                    <h5 class="post-title">Thời gian và Động lực</h5>
                    <div class="post-meta">
                      <span>Dono Ngô</span>
                      <span class="dot-divider">&middot;</span>
                      <span>6 phút đọc</span>
                    </div>
                  </div>
                </a>
              </div>
              <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                <a href="#" class="blog-post-card" @click.prevent>
                  <div class="post-thumbnail">
                    <img
                      src="https://placehold.co/600x400/FFFBEB/F59E0B?text=English"
                      alt="Bài viết 7"
                    />
                  </div>
                  <div class="post-body">
                    <h5 class="post-title">
                      Tổng hợp tài liệu tự học tiếng anh cơ bản
                    </h5>
                    <div class="post-meta">
                      <span>Trang Lê Thanh</span>
                      <span class="dot-divider">&middot;</span>
                      <span>10 phút đọc</span>
                    </div>
                  </div>
                </a>
              </div>
              <div class="col-12 col-sm-6 col-md-4 col-lg-3 mb-4">
                <a href="#" class="blog-post-card" @click.prevent>
                  <div class="post-thumbnail">
                    <img
                      src="https://placehold.co/600x400/EFF6FF/3B82F6?text=Học+tập"
                      alt="Bài viết 8"
                    />
                  </div>
                  <div class="post-body">
                    <h5 class="post-title">Học như thế nào là phù hợp?</h5>
                    <div class="post-meta">
                      <span>Ngọc Tien Pham</span>
                      <span class="dot-divider">&middot;</span>
                      <span>4 phút đọc</span>
                    </div>
                  </div>
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import http from "@/services/http";


const loading = ref(true);
const error = ref("");
const courses = ref([]);

onMounted(async () => {
  try {
    const { data } = await http.get("courses");
    courses.value = Array.isArray(data) ? data : [];
    // eslint-disable-next-line no-unused-vars
  } catch (e) {
    error.value = "Không tải được khoá học. Kiểm tra json-server & baseURL.";
  } finally {
    loading.value = false;
  }
});


const paidCourses = computed(() => {
  return courses.value.filter((c) => c.type === "PAID");
});

const freeCourses = computed(() => {
  return courses.value.filter((c) => c.type === "FREE");
});

function formatPrice(priceString) {
  const price = Number(priceString);
  if (isNaN(price) || price === 0) return "Miễn phí";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
}
</script>

<style scoped>
.slide-wrapper {
  background: linear-gradient(90deg, #f96d6d 0%, #fc9772 100%);
  aspect-ratio: 27/9;
  width: 100%;
  display: flex;
  align-items: center;
  overflow: hidden;
}
@media (max-width: 768px) {
  .slide-wrapper {
    aspect-ratio: 18/9;
    padding-top: 2rem;
    padding-bottom: 2rem;
  }
  .slide-gfx {
    display: none;
  }
  .slide-text {
    text-align: center;
  }
}
.slide-text {
  color: white;
}
.slide-btn {
  background-color: transparent;
  border: 2px solid white;
  color: white;
  border-radius: 99px;
  font-weight: 600;
  padding: 0.6rem 1.8rem;
  transition: all 0.2s ease-in-out;
}
.slide-btn:hover {
  background-color: white;
  color: #f96d6d;
}
.slide-image {
  max-width: 100%;
  height: auto;
  animation: float 4s ease-in-out infinite;
}
@keyframes float {
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
  100% {
    transform: translateY(0px);
  }
}
.carousel-indicators {
  justify-content: flex-start;
  bottom: 20px;
  margin-left: 5%;
  margin-right: 0;
}
.carousel-indicators button {
  width: 25px;
  height: 6px;
  border-radius: 3px;
  background-color: #fff;
  opacity: 0.5;
  border: 0;
  margin: 0 4px;
}
.carousel-indicators button.active {
  opacity: 1;
}
.carousel-control-prev,
.carousel-control-next {
  width: auto;
  opacity: 0.8;
  padding: 0 2rem;
}
.carousel-control-prev:hover,
.carousel-control-next:hover {
  opacity: 1;
}

.section-title {
  font-size: 1.6rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: #212529;
}
.section-title .badge {
  font-size: 0.75rem;
  font-weight: 700;
  padding: 0.4em 0.7em;
  border-radius: 0.3rem;
  transform: translateY(-2px);
}
.view-all-link {
  color: #f05123;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
}
.view-all-link:hover {
  text-decoration: underline;
}
.course-item {
  background-color: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
  transition:
    transform 0.25s ease-in-out,
    box-shadow 0.25s ease-in-out;
}
.course-item:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}
.course-link {
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.course-thumbnail {
  width: 100%;
  aspect-ratio: 16/9;
  overflow: hidden;
  background-color: #f0f0f0;
}
.course-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}
.course-item:hover .course-image {
  transform: scale(1.05);
}
.course-body {
  padding: 1rem;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
}
.course-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: #212529;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 2.8em;
  margin-bottom: 0.5rem;
}
.course-price {
  margin-top: auto;
}
.price-free {
  font-size: 1.05rem;
  font-weight: 600;
  color: #555;
}
.price-new {
  font-size: 1.1rem;
  font-weight: 700;
  color: #d00000;
}

.blog-post-card {
  text-decoration: none;
  color: inherit;
  display: block;
  transition: transform 0.2s ease-in-out;
}
.blog-post-card:hover {
  transform: translateY(-5px);
}
.blog-post-card:hover .post-title {
  color: #f05123;
}
.post-thumbnail img {
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
  border-radius: 12px;
}
.post-body {
  padding-top: 12px;
}
.post-title {
  font-size: 1rem;
  font-weight: 600;
  color: #212529;
  line-height: 1.4;
  transition: color 0.2s ease-in-out;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  min-height: 2.8em;
  margin-bottom: 0.35rem;
}
.post-meta {
  font-size: 0.875rem;
  color: #555;
}
.post-meta .dot-divider {
  margin: 0 4px;
}
</style>
