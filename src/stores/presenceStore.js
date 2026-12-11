import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

import { useAuthStore } from '@/stores/authStore'

import { pingPresence }
  from '@/services/presenceService'

const HEARTBEAT_INTERVAL = 30 * 1000

export const usePresenceStore = defineStore(
  'presence',
  () => {

    const authStore = useAuthStore()

    const activity = ref('idle')
    const started = ref(false)

    let timer = null
    let sending = false
    let queued = false

    const canPing = computed(() =>

      authStore.initialized &&
      authStore.isAuthenticated &&
      !authStore.isRecovery &&
      !authStore.user?.is_anonymous

    )

    // =====================================
    // JAVLJANJE
    // =====================================

    async function ping() {
      if (!canPing.value || document.hidden) return
      queued = true
      if (sending) return
      sending = true
      try {
        // Pošalji najnoviju stranicu nakon prethodnog zahtjeva, tako da
        // zakašnjeli 'party' ne prepiše 'idle' nakon izlaska iz sobe.
        while (queued && canPing.value && !document.hidden) {
          queued = false
          try {
            await pingPresence(activity.value)
          } catch (error) {
            console.warn('[Presence]', error)
          }
        }
      } finally {
        sending = false
      }
    }

    function start(next = 'idle') {
      if (!canPing.value) return
      activity.value = next
      void ping()

      if (started.value) return

      started.value = true

      timer = window.setInterval(() => {

        if (document.visibilityState === 'visible') {
          void ping()
        }

      }, HEARTBEAT_INTERVAL)
    }

    function stop() {

      if (timer !== null) {
        window.clearInterval(timer)
        timer = null
      }

      started.value = false
      queued = false
      activity.value = 'idle'
    }

    return {

      activity,
      canPing,

      ping,
      start,
      stop,

    }
  }
)
