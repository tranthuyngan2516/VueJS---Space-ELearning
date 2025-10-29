<template>
  <div class="about-page">
    <header class="hero">
      <div class="container d-flex flex-column align-items-center text-center">
        <img src="/Purple_Planet_Logo.svg" alt="Logo" class="hero-logo mb-3" />
        <h1 class="hero-title">
          <i class="bi bi-info-circle-fill me-2"></i>Giới thiệu về Space
          E-Learning
        </h1>
        <p class="hero-sub">
          Nền tảng học Java bài bản – thực chiến – bám sát doanh nghiệp.
        </p>
      </div>
    </header>

    <main class="container py-5">
      <div class="row justify-content-center">
        <div class="col-lg-10 col-xl-9">
          <section class="card-section">
            <h2 class="section-title text-success">
              <i class="bi bi-stars me-2"></i>Chúng tôi là ai?
            </h2>
            <p class="lead m-0">
              Space E-Learning là nền tảng học lập trình Java bài bản, định
              hướng thực chiến và bám sát nhu cầu tuyển dụng tại Việt Nam cũng
              như quốc tế. Chúng tôi tin rằng để trở thành lập trình viên giỏi,
              ngoài kiến thức vững chắc còn cần trải nghiệm thực tế và tư duy
              phát triển liên tục.
            </p>
          </section>

          <section class="card-section">
            <h2 class="section-title text-success">
              <i class="bi bi-eye-fill me-2"></i>Tầm nhìn
            </h2>
            <p class="m-0">
              Xây dựng cộng đồng lập trình Java Việt Nam lớn mạnh, nơi mọi học
              viên có thể bắt đầu sự nghiệp vững chắc và vươn ra quốc tế.
            </p>
          </section>

          <section class="card-section">
            <h2 class="section-title text-danger">
              <i class="bi bi-bullseye me-2"></i>Sứ mệnh
            </h2>
            <p class="m-0">
              Mỗi học viên khi tham gia các khoá học tại Space E-Learning đều
              được trang bị đủ năng lực để tham gia ngay vào dự án thực tế.
              Chúng tôi cung cấp lộ trình rõ ràng, nội dung sát nhu cầu doanh
              nghiệp và đồng hành dài hạn trên con đường phát triển sự nghiệp.
            </p>
          </section>

          <section class="card-section">
            <h2 class="section-title text-warning">
              <i class="bi bi-lightbulb me-2"></i>Giá trị cốt lõi
            </h2>

            <ul class="list-group list-group-flush values">
              <li class="list-group-item">
                <i class="bi bi-check-circle-fill text-success me-2"></i>
                <b>Chất lượng:</b> Nội dung bám dự án thực tế hiện nay.
              </li>
              <li class="list-group-item">
                <i class="bi bi-check-circle-fill text-success me-2"></i>
                <b>Công nghệ:</b> Cập nhật công nghệ mới, sẵn sàng nhiều loại
                hình dự án.
              </li>
              <li class="list-group-item">
                <i class="bi bi-check-circle-fill text-success me-2"></i>
                <b>Thực tế:</b> Tập trung thứ “làm được việc”, không lan man hàn
                lâm.
              </li>
              <li class="list-group-item">
                <i class="bi bi-check-circle-fill text-success me-2"></i>
                <b>Đồng hành:</b> Hỗ trợ xuyên suốt quá trình học.
              </li>
              <li class="list-group-item">
                <i class="bi bi-check-circle-fill text-success me-2"></i>
                <b>Tận tâm:</b> Phản hồi nhanh, thân thiện – giúp bạn “bứt tốc”.
              </li>
              <li class="list-group-item">
                <i class="bi bi-check-circle-fill text-success me-2"></i>
                <b>Cộng đồng:</b> Gắn kết – chia sẻ – cùng phát triển.
              </li>
            </ul>
          </section>

          <section class="card-section">
            <h2 class="section-title text-primary">
              <i class="bi bi-people-fill me-2"></i>Cộng đồng học viên
            </h2>
            <p class="m-0">
              Space E-Learning đã đồng hành cùng hàng ngàn học viên trong và
              ngoài nước. Nhiều học viên đang làm việc tại các công ty như FPT,
              Viettel, MISA, NAB, Vietcombank, VNPT... Học viên đạt mục tiêu đi
              làm, tăng thu nhập, hoặc chinh phục cơ hội tại Nhật Bản, Canada,
              Phần Lan,... Chúng tôi thường xuyên tổ chức học nhóm, livestream,
              mentoring 1-1.
            </p>
          </section>

          <section class="card-section">
            <h2 class="section-title text-info">
              <i class="bi bi-hand-thumbs-up-fill me-2"></i>Hợp tác doanh nghiệp
            </h2>
            <p class="m-0">
              Chúng tôi hợp tác cùng doanh nghiệp để cập nhật yêu cầu kỹ năng,
              xây dựng nội dung sát thực tế và kết nối cơ hội việc làm cho học
              viên.
            </p>
          </section>

          <section class="cta card-section text-center">
            <h2 class="h4 fw-bold mb-3 text-danger">
              <i class="bi bi-rocket-takeoff-fill me-2"></i>Tham gia cùng chúng
              tôi
            </h2>
            <p class="mb-3">
              Nếu bạn muốn một lộ trình Java bài bản, thực tế và có cộng đồng
              đồng hành – Space E-Learning là nơi dành cho bạn!
            </p>
            <router-link
              :to="{ name: 'SignUpPage' }"
              class="btn btn-success fw-semibold px-4"
              title="Đăng ký thành viên"
            >
              <i class="bi bi-person-add me-1"></i> Đăng ký tài khoản
            </router-link>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup></script>

<style scoped>
.about-page {
  background: #fff;
  min-height: 100vh;
}

.hero {
  background: linear-gradient(180deg, #f8fafc, #ffffff);
  border-bottom: 1px solid #eef2f7;
  padding: 36px 0 28px;
}
.hero-logo {
  width: 96px;
  height: auto;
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

.card-section {
  background: #fff;
  border: 1px solid #eef2f7;
  border-radius: 14px;
  padding: 16px 18px;
  margin-bottom: 14px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.04);
}
.section-title {
  font-weight: 800;
  margin-bottom: 8px;
}

.values .list-group-item {
  border: 0;
  border-top: 1px dashed #e5e7eb;
  padding-left: 0;
  padding-right: 0;
}
.values .list-group-item:first-child {
  border-top: 0;
}

.cta {
  background: #f8fffb;
  border: 1px solid #d9fbe3;
}

@media (max-width: 991.98px) {
  .hero-logo {
    width: 76px;
  }
}
</style>
