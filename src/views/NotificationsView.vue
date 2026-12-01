<template>

  <v-container class="notifications-page">

    <!-- ZAGLAVLJE -->

    <header class="page-heading">

      <div class="eyebrow">
        ODOKATIVNO. / OBAVIJESTI
      </div>

      <div class="title-row">

        <h1>Obavijesti.</h1>

        <div class="heading-icon">
          <v-icon size="32">
            mdi-bell-outline
          </v-icon>
        </div>

      </div>

      <p>Novosti i važne informacije iz igre.</p>

    </header>

    <!-- UČITAVANJE SESIJE -->

    <section
      v-if="!authStore.initialized"
      class="state-card"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="42"
      />

      <h2>Učitavanje...</h2>

    </section>

    <!-- NEPRIJAVLJENI IGRAČ -->

    <section
      v-else-if="!notificationsStore.canLoad"
      class="state-card"
    >

      <v-icon size="45">
        mdi-bell-off-outline
      </v-icon>

      <h2>Obavijesti su dostupne prijavljenim igračima.</h2>

      <p>
        Prijavi se ili registriraj kako bi primao
        obavijesti o igri, nagradama i novostima.
      </p>

      <div class="actions">

        <v-btn
          v-if="authStore.isRecovery"
          to="/nova-lozinka"
          color="primary"
          elevation="0"
        >
          Postavi novu lozinku
        </v-btn>

        <template v-else>

          <v-btn
            to="/prijava"
            color="primary"
            elevation="0"
          >
            Prijava
          </v-btn>

          <v-btn
            to="/registracija"
            variant="outlined"
          >
            Registracija
          </v-btn>

        </template>

      </div>

    </section>

    <!-- UČITAVANJE POPISA -->

    <section
      v-else-if="
        notificationsStore.loading &&
        !notificationsStore.items.length
      "
      class="state-card"
    >

      <v-progress-circular
        indeterminate
        color="primary"
        size="42"
      />

      <h2>Učitavanje obavijesti...</h2>

    </section>

    <!-- GREŠKA -->

    <section
      v-else-if="
        notificationsStore.errorMessage &&
        !notificationsStore.items.length
      "
      class="state-card"
    >

      <v-icon size="42" color="error">
        mdi-alert-circle-outline
      </v-icon>

      <h2>Dohvat nije uspio.</h2>

      <p>{{ notificationsStore.errorMessage }}</p>

      <v-btn
        color="primary"
        elevation="0"
        prepend-icon="mdi-refresh"
        :loading="notificationsStore.loading"
        @click="reload"
      >
        Pokušaj ponovno
      </v-btn>

    </section>

    <!-- PRAZNO STANJE -->

    <section
      v-else-if="!notificationsStore.items.length"
      class="state-card"
    >

      <v-icon size="45">
        mdi-bell-sleep-outline
      </v-icon>

      <h2>Nema obavijesti.</h2>

      <p>
        Kad se pojavi nešto važno,
        naći ćeš to ovdje.
      </p>

    </section>

    <!-- POPIS -->

    <section v-else class="notification-list">

      <article
        v-for="item in notificationsStore.items"
        :key="item.id"
        class="notification-card"
        :class="'level-' + levelOf(item)"
      >

        <div class="notification-icon">
          <v-icon size="24">
            {{ iconOf(item) }}
          </v-icon>
        </div>

        <div class="notification-content">

          <div class="notification-meta">

            <span class="notification-label">
              {{ labelOf(item) }}
            </span>

            <time :datetime="item.createdAt">
              {{ formatDate(item.createdAt) }}
            </time>

          </div>

          <h2>{{ item.title }}</h2>

          <p class="notification-body">
            {{ item.body }}
          </p>

          <div class="notification-author">

            <v-icon size="15">
              {{ item.authorName
                ? 'mdi-account-outline'
                : 'mdi-shield-account-outline' }}
            </v-icon>

            <template v-if="item.authorName">

              <span>Poslao</span>

              <router-link
                :to="'/igrac/' +
                  encodeURIComponent(item.authorName)"
              >
                {{ item.authorName }}
              </router-link>

            </template>

            <span v-else>
              Odokativno tim
            </span>

          </div>

        </div>

      </article>

    </section>

  </v-container>

</template>

<script setup>
import { onMounted } from 'vue'

import { useAuthStore } from '@/stores/authStore'
import { useNotificationStore }
  from '@/stores/notificationStore'

import { GAME_TIMEZONE } from '@/utils/date'

const authStore = useAuthStore()
const notificationsStore = useNotificationStore()

const levels = {
  info: {
    icon: 'mdi-information-outline',
    label: 'Obavijest',
  },
  success: {
    icon: 'mdi-check-circle-outline',
    label: 'Dobra vijest',
  },
  warning: {
    icon: 'mdi-alert-outline',
    label: 'Važno',
  },
}

function levelOf(item) {
  return levels[item.level]
    ? item.level
    : 'info'
}

function iconOf(item) {
  return levels[levelOf(item)].icon
}

function labelOf(item) {
  return levels[levelOf(item)].label
}

const dateFormatter = new Intl.DateTimeFormat(
  'hr-HR',
  {
    timeZone: GAME_TIMEZONE,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }
)

function formatDate(value) {

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  return dateFormatter.format(date)
}

async function reload() {

  await notificationsStore.refresh()

  await notificationsStore.markAllRead()
}

// Ulazak u sekciju označava
// sve obavijesti pročitanima.

onMounted(async () => {

  if (!notificationsStore.canLoad) return

  if (!notificationsStore.items.length) {
    await notificationsStore.refresh()
  }

  await notificationsStore.markAllRead()
})
</script>

<style scoped>
.notifications-page {
  max-width: 760px;
  margin: 0 auto;
  padding-top: 40px;
  padding-bottom: 64px;
}

.page-heading {
  margin-bottom: 28px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #66645d;
  margin-bottom: 8px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

h1 {
  font-size: clamp(34px, 6vw, 52px);
  font-weight: 700;
  letter-spacing: -2px;
  line-height: 1.1;
}

.heading-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  background: #facc15;
  border: 1.5px solid #181818;
  border-radius: 12px;
  flex-shrink: 0;
}

.page-heading p {
  margin-top: 10px;
  color: #66645d;
  font-size: 14px;
}

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  text-align: center;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 40px 24px;
  margin: 20px 0;
}

.state-card h2 {
  font-size: 20px;
  font-weight: 700;
}

.state-card p {
  color: #66645d;
  font-size: 14px;
  line-height: 1.7;
  max-width: 420px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 6px;
}

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.notification-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-left-width: 4px;
  border-radius: 14px;
  padding: 20px;
}

.level-info {
  border-left-color: #94721c;
}

.level-success {
  border-left-color: #16a34a;
}

.level-warning {
  border-left-color: #f59e0b;
}

.notification-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: #f4f1e7;
  flex-shrink: 0;
}

.level-success .notification-icon {
  background: #dcfce7;
  color: #15803d;
}

.level-warning .notification-icon {
  background: #fef3c7;
  color: #b45309;
}

.level-info .notification-icon {
  background: #f4f1e7;
  color: #181818;
}

.notification-content {
  min-width: 0;
  flex: 1;
}

.notification-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 6px;
}

.notification-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #66645d;
}

.notification-meta time {
  font-size: 11px;
  color: #8a8778;
}

.notification-content h2 {
  font-size: 17px;
  font-weight: 700;
  line-height: 1.35;
  margin-bottom: 8px;
  overflow-wrap: anywhere;
}

.notification-body {
  font-size: 14px;
  line-height: 1.75;
  color: #4b4a45;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.notification-author {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #e3e0d4;
  font-size: 12px;
  color: #66645d;
}

.notification-author a {
  color: #181818;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.notification-author a:hover {
  color: #94721c;
}

@media (max-width: 599px) {

  .notifications-page {
    padding-top: 24px;
  }

  .heading-icon {
    width: 44px;
    height: 44px;
  }

  .notification-card {
    gap: 12px;
    padding: 16px;
  }

  .notification-icon {
    width: 36px;
    height: 36px;
  }

  .notification-content h2 {
    font-size: 16px;
  }
}
</style>
