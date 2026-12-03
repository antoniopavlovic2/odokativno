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

      if (!canPing.value) return

      try {

        await pingPresence(activity.value)

      } catch (error) {

        console.warn('[Presence]', error)
      }
    }

    function setActivity(next) {

      const clean = ['game', 'party'].includes(next)
        ? next
        : 'idle'

      if (clean === activity.value) return

      activity.value = clean

      void ping()
    }

    // =====================================
    // TIMER
    // =====================================

    function start() {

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
    }

    return {

      activity,
      canPing,

      ping,
      setActivity,
      start,
      stop,

    }
  }
)
