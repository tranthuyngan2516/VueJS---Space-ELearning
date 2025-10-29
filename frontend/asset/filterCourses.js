const courses = [
  {
    id: 1,
    title: "Microservice Full Series",
    description:
      "🚀 Khoá học Microservice Full Series với Java Spring Boot – thực chiến 🔥",
    price: "9.999.000đ",
    type: "PAID",
    mode: "self-paced",
    language: "vi",
    image: "./images/Microservice_Full_Series_Banner.png",
    href: "./detailsCourses/microservice_full_series.html",
  },
  {
    id: 2,
    title: "Java Core Nâng Cao Thực Chiến - Full Version",
    description:
      "🚀 Khoá học Java Core nâng cao thực chiến – dành cho người đã có kiến thức.",
    price: "999.000đ",
    type: "PAID",
    mode: "self-paced",
    language: "vi",
    image: "./images/Java_Core_Banner.png",
    href: "./detailsCourses/java_core.html",
  },
  {
    id: 3,
    title: "Java Backend Full Steps",
    description:
      "🚀 Khoá học Java Backend Full Steps giúp bạn chinh phục con đường backend developer.",
    price: "99.999đ",
    type: "PAID",
    mode: "self-paced",
    language: "vi",
    image: "./images/Java_Backend_Full_Steps_Banner.png",
    href: "./detailsCourses/java_backend_full_steps.html",
  },
  {
    id: 4,
    title: "Java SpringBoot Step by Step",
    description:
      "🚀 Khoá học giúp bạn thành thạo Spring Boot qua dự án thực tế.",
    price: "99.000đ",
    type: "PAID",
    mode: "self-paced",
    language: "vi",
    image: "./images/Spring_Boot_Step_by_Step_Banner.png",
    href: "./detailsCourses/java_springboot.html",
  },
  {
    id: 5,
    title: "Backend Security",
    description: "🚀 Học cách bảo mật API backend – phòng chống tấn công mạng.",
    price: "599.000đ",
    type: "PAID",
    mode: "self-paced",
    language: "vi",
    image: "./images/Backend_Security.png",
    href: "./detailsCourses/backend_security.html",
  },
];

const $type = document.getElementById("type");
const $mode = document.getElementById("mode");
const $language = document.getElementById("language");
const $search = document.getElementById("search");
const $resetBtn = document.getElementById("resetBtn");
const $list = document.getElementById("courses-list");
const $noResult = document.getElementById("no-result");

function normalize(str) {
  return (str || "").toLowerCase().trim();
}

function filterCourses() {
  const type = $type.value;
  const mode = $mode.value;
  const lang = $language.value;
  const q = normalize($search.value);

  return courses.filter((course) => {
    const matchType = !type || course.type === type;
    const matchMode = !mode || course.mode === mode;
    const matchLang = !lang || course.language === lang;
    const matchSearch = !q || normalize(course.title).includes(q);
    return matchType && matchMode && matchLang && matchSearch;
  });
}

function renderCourses(items) {
  $list.innerHTML = "";

  if (!items.length) {
    $noResult.classList.remove("d-none");
    return;
  }

  $noResult.classList.add("d-none");

  const frag = document.createDocumentFragment();

  items.forEach((course) => {
    const col = document.createElement("div");
    col.className = "col-12 col-sm-6 col-md-4 mb-5";

    col.innerHTML = `
            <article class="card h-100 shadow-sm border-0 course-card">
              <img src="${course.image}" alt="${course.title}"
                   class="card-img-top rounded-top" loading="lazy" />
              <div class="card-body d-flex flex-column">
                <h5 class="card-title text-capitalize">
                  <a href="${course.href}" class="text-dark text-decoration-none">
                    ${course.title}
                  </a>
                </h5>
                <p class="card-text flex-grow-1">${course.description}</p>
                <div class="d-flex justify-content-between align-items-center mt-auto">
                  <span class="fw-bold text-danger">${course.price}</span>
                  <a href="${course.href}" class="btn btn-outline-secondary btn-sm">
                    <i class="bi bi-eye-fill me-1"></i> Xem chi tiết
                  </a>
                </div>
              </div>
            </article>
          `;

    frag.appendChild(col);
  });

  $list.appendChild(frag);
}

let t = null;
function scheduleRender() {
  clearTimeout(t);
  t = setTimeout(() => renderCourses(filterCourses()), 120);
}

[$type, $mode, $language].forEach((el) =>
  el.addEventListener("change", scheduleRender)
);
$search.addEventListener("input", scheduleRender);

$resetBtn.addEventListener("click", () => {
  $type.value = "";
  $mode.value = "";
  $language.value = "";
  $search.value = "";
  renderCourses(filterCourses());
});

renderCourses(filterCourses());
