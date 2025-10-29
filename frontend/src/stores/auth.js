// src/stores/auth.js

import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";

/* global __BUILD_ID__ */

const STORAGE = localStorage;

const BUILD_ID = typeof __BUILD_ID__ !== "undefined" ? __BUILD_ID__ : "dev";
const KEY = `auth_user_${BUILD_ID}`; 

export const useAuthStore = defineStore("auth", () => {
  const user = ref(null); // { username, role }
  const isAuthenticated = computed(() => !!user.value);

  function signInAs({ username, role = "user" }) {
    user.value = { username, role };
  }

  function logout() {
    user.value = null;
  }

  if (typeof window !== "undefined") {
    try {
      const raw = STORAGE.getItem(KEY);
      if (raw) user.value = JSON.parse(raw);
    } catch (err) {
      console.warn("[auth] read storage failed:", err);

      STORAGE.removeItem(KEY);
    }

    watch(
      user,
      (val) => {
        try {
          if (val) STORAGE.setItem(KEY, JSON.stringify(val));
          else STORAGE.removeItem(KEY);
        } catch (err) {
          console.warn("[auth] write storage failed:", err);
        }
      },
      { deep: true }
    );
  }

  return { user, isAuthenticated, signInAs, logout };
});
