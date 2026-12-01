<template>

  <v-btn
    v-if="notificationsStore.canLoad"
    :to="{ name: 'notifications' }"
    variant="text"
    icon
    class="notification-bell"
    :aria-label="ariaLabel"
    :title="ariaLabel"
  >

    <v-badge
      :model-value="notificationsStore.hasUnread"
      :content="badgeContent"
      color="#facc15"
      text-color="#181818"
      offset-x="-4"
      offset-y="-4"
      class="bell-badge"
    >

      <v-icon
        :icon="
          notificationsStore.hasUnread
            ? 'mdi-bell-ring-outline'
            : 'mdi-bell-outline'
        "
      />

    </v-badge>

  </v-btn>

</template>

<script setup>
import { computed } from 'vue'

import { useNotificationStore }
  from '@/stores/notificationStore'

const notificationsStore = useNotificationStore()

const badgeContent = computed(() => {

  const count = notificationsStore.unreadCount

  return count > 99 ? '99+' : String(count)
})

const ariaLabel = computed(() => {

  const count = notificationsStore.unreadCount

  return count > 0
    ? `Obavijesti: ${count} nepročitanih`
    : 'Obavijesti'
})
</script>

<style scoped>
.notification-bell {
  color: #181818 !important;
}

.bell-badge :deep(.v-badge__badge) {
  font-size: 11px;
  font-weight: 700;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border: 1px solid #181818;
}

@media (prefers-reduced-motion: reduce) {
  .notification-bell {
    transition: none;
  }
}
</style>
