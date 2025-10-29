<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import Navbar from "@/components/AppNavbar.vue";
import Footer from "@/components/AppFooter.vue";

const route = useRoute();

const showChrome = computed(
  () =>
    !route.matched.some(
      (r) =>
        r.meta?.hideChrome ||
        r.meta?.layout === "admin" ||
        r.meta?.layout === "user"
    )
);
</script>

<template>
  <div class="app-shell" :class="{ 'with-nav': showChrome }">
    <Navbar v-if="showChrome" variant="full" />
    <main class="app-main flex-fill">
      <router-view />
    </main>
    <Footer v-if="showChrome" class="app-footer" />
  </div>
</template>

<style scoped>
:root {
  --nav-h: 56px;
}
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.with-nav .app-main {
  /* padding-top: var(--nav-h); */
}
.app-footer {
  margin-top: auto;
}
</style>
