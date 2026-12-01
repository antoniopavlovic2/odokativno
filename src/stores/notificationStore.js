import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

import { useAuthStore } from '@/stores/authStore'

import {
  getNotifications,
  markNotificationsRead,
} from '@/services/notificationService'

export const useNotificationStore = defineStore(
  'notifications',
  () => {

    const authStore = useAuthStore()

    const notifications = ref([])
    const loading = ref(false)
    const errorMessage = ref('')

    let requestId = 0

    const canLoad = computed(() =>

      authStore.initialized &&
      authStore.isAuthenticated &&
      !authStore.isRecovery &&
      !authStore.user?.is_anonymous

    )

    const items = computed(() =>
      notifications.value
    )

    const unreadCount = computed(() =>

      notifications.value.filter(
        item => !item.read
      ).length

    )

    const hasUnread = computed(() =>
      unreadCount.value > 0
    )

    // =====================================
    // DOHVAT
    // =====================================

    async function load() {

      if (!canLoad.value) {

        notifications.value = []

        return []
      }

      const request = ++requestId

      const userId = authStore.userId

      loading.value = true
      errorMessage.value = ''

      try {

        const data = await getNotifications()

        if (
          request !== requestId ||
          userId !== authStore.userId ||
          !canLoad.value
        ) {
          return []
        }

        notifications.value = data

        return data

      } catch (error) {

        if (request === requestId) {

          errorMessage.value =
            'Dohvat obavijesti nije uspio.'
        }

        console.error(
          '[Notifications]',
          error
        )

        return []

      } finally {

        if (request === requestId) {
          loading.value = false
        }
      }
    }

    async function refresh() {

      return load()
    }

    // =====================================
    // OZNAČAVANJE KAO PROČITANO
    // =====================================

    async function markAllRead() {

      if (!canLoad.value) return false

      const unread = notifications.value.filter(
        item => !item.read
      )

      if (!unread.length) return true

      const userId = authStore.userId

      try {

        await markNotificationsRead(
          unread.map(item => item.id),
          userId
        )

        if (
          !canLoad.value ||
          userId !== authStore.userId
        ) {
          return false
        }

        notifications.value = notifications.value.map(
          item => item.read
            ? item
            : { ...item, read: true }
        )

        return true

      } catch (error) {

        errorMessage.value =
          'Označavanje obavijesti nije uspjelo.'

        console.error(
          '[Notifications]',
          error
        )

        return false
      }
    }

    // =====================================
    // PROMJENA KORISNIČKOG RAČUNA
    // =====================================

    function reset() {

      requestId++

      notifications.value = []
      loading.value = false
      errorMessage.value = ''
    }

    watch(
      [
        () => authStore.userId,
        () => canLoad.value,
      ],

      () => {

        reset()

        if (canLoad.value) {
          void load()
        }
      },

      { immediate: true }
    )

    return {

      notifications,
      items,
      loading,
      errorMessage,
      canLoad,

      unreadCount,
      hasUnread,

      load,
      refresh,
      markAllRead,
      reset,

    }
  }
)
