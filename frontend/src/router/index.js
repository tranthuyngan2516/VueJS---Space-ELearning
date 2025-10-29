import { createRouter, createWebHistory } from "vue-router";

const publicRoutes = [
  {
    path: "/",
    redirect: { name: "HomePage" },
  },
  {
    path: "/home",
    name: "HomePage",
    component: () => import("@/views/HomePage.vue"),
    meta: { navbar: "full" },
  },
  {
    path: "/signin",
    name: "SignInPage",
    component: () => import("@/views/SignInPage.vue"),
    meta: { hideChrome: true },
  },
  {
    path: "/signup",
    name: "SignUpPage",
    component: () => import("@/views/SignUpPage.vue"),
    meta: { hideChrome: true },
  },
  {
    path: "/forgot",
    name: "ForgotPassword",
    component: () => import("@/views/ForgotPassword.vue"),
  },

  {
    path: "/aboutus",
    name: "AboutUsPage",
    component: () => import("@/views/AboutUsPage.vue"),
    meta: { navbar: "full" },
  },
  {
    path: "/contact",
    name: "ContactPage",
    component: () => import("@/views/ContactPage.vue"),
    meta: { navbar: "full" },
  },

  {
    path: "/courses",
    name: "CoursesPage",
    component: () => import("@/views/CoursesPage.vue"),
    meta: { navbar: "full" },
  },
  {
    path: "/courses/:id",
    name: "CourseDetail",
    component: () => import("@/views/courses/CourseDetails.vue"),
    meta: { navbar: "full" },
  },

  {
    path: "/courses/microservice-full-series",
    name: "Microservice_full_series",
    redirect: { name: "CourseDetail", params: { id: "1" } },
  },
  {
    path: "/courses/java-core-nang-cao-thuc-chien-full-version",
    name: "Java_core",
    redirect: { name: "CourseDetail", params: { id: "2" } },
  },
  {
    path: "/courses/lap-trinh-java-backend-full-step",
    name: "Java_backend_full_step",
    redirect: { name: "CourseDetail", params: { id: "3" } },
  },
  {
    path: "/courses/phat-trien-ung-dung-spring-boot-step-by-step",
    name: "Java_springboot",
    redirect: { name: "CourseDetail", params: { id: "4" } },
  },
  {
    path: "/courses/chuyen-gia-bao-mat-ung-dung",
    name: "Backend_security",
    redirect: { name: "CourseDetail", params: { id: "5" } },
  },

  {
    path: "/checkout",
    name: "CheckoutPage",
    component: () => import("@/views/checkout/CheckoutPage.vue"),
    meta: { navbar: "full" },
  },

  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const userRoutes = [
  {
    path: "/user",
    component: () => import("@/users/layouts/UserLayout.vue"),
    meta: { requiresAuth: true, layout: "user", hideChrome: true },
    children: [
      {
        path: "courses",
        name: "UserCourses",
        component: () => import("@/users/views/UserCourses.vue"),
      },

      {
        path: "account",
        name: "UserAccount",
        component: () => import("@/users/views/UserAccount.vue"),
      },
      { path: "", redirect: { name: "UserAccount" } },
    ],
  },
];

const adminRoutes = {
  path: "/admin",
  component: () => import("@/admin/layouts/AdminLayout.vue"),
  redirect: { name: "AdminPanel" },
  meta: {
    requiresAuth: true,
    adminOnly: true,
    layout: "admin",
    hideChrome: true,
  },
  children: [
    {
      path: "admin-panel",
      name: "AdminPanel",
      component: () => import("@/admin/views/AdminPanel.vue"),
    },
    {
      path: "all-courses",
      name: "AdminAllCourses",
      component: () => import("@/admin/views/AllCourses.vue"),
    },
    {
      path: "courses/new",
      name: "AdminCreateCourse",
      component: () => import("@/admin/views/EditCourses.vue"),
    },
    {
      path: "courses/:id/edit",
      name: "AdminEditCourses",
      component: () => import("@/admin/views/EditCourses.vue"),
      props: true,
    },
    {
      path: "students",
      name: "AdminStudents",
      component: () => import("@/admin/views/AdminStudents.vue"),
    },
    {
      path: "courses/:id/view",
      name: "AdminCourseDetail",
      component: () => import("@/views/courses/CourseDetails.vue"),
      props: true,
    },
    {
      path: "revenue",
      name: "RevenuePage",
      component: () => import("@/admin/views/RevenuePage.vue"),
    },
  ],
};
const router = createRouter({
  history: createWebHistory(),
  routes: [...publicRoutes, ...userRoutes, adminRoutes],
});

router.beforeEach((to, _from, next) => {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const role = currentUser?.role || localStorage.getItem("role");

  if (to.matched.some((r) => r.meta?.adminOnly)) {
    if (!isAuthenticated)
      return next({ name: "SignInPage", query: { redirect: to.fullPath } });
    if (role !== "admin") return next({ name: "SignInPage" });
  }

  if (to.matched.some((r) => r.meta?.requiresAuth)) {
    if (!isAuthenticated) {
      return next({ name: "SignInPage", query: { redirect: to.fullPath } });
    }
  }

  next();
});

export default router;
