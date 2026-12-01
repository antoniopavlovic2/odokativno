<template>

  <section class="composer-card">

    <div class="composer-heading">

      <div class="composer-icon">
        <v-icon size="26">mdi-bullhorn-outline</v-icon>
      </div>

      <div>
        <h2>Nova obavijest.</h2>
        <p class="muted">
          Poruka se prikazuje svim prijavljenim igračima
          u sekciji Obavijesti.
        </p>
      </div>

    </div>

    <v-alert
      v-if="errorMessage"
      type="error"
      variant="tonal"
      density="compact"
      class="mb-4"
    >
      {{ errorMessage }}
    </v-alert>

    <v-text-field
      v-model="title"
      label="Naslov"
      variant="outlined"
      density="comfortable"
      maxlength="120"
      counter="120"
      :disabled="sending"
    />

    <v-textarea
      v-model="body"
      label="Tekst obavijesti"
      variant="outlined"
      density="comfortable"
      rows="5"
      auto-grow
      maxlength="4000"
      counter="4000"
      :disabled="sending"
    />

    <v-select
      v-model="level"
      label="Vrsta obavijesti"
      variant="outlined"
      density="comfortable"
      :items="levelOptions"
      item-title="label"
      item-value="value"
      :disabled="sending"
    />

    <!-- PREDPREGED -->

    <div
      v-if="title.trim() || body.trim()"
      class="preview"
    >

      <div class="preview-label">
        Predpregled
      </div>

      <article class="preview-card">

        <div class="preview-icon">
          <v-icon size="22">
            {{ currentLevel.icon }}
          </v-icon>
        </div>

        <div class="preview-content">

          <span class="preview-kind">
            {{ currentLevel.label }}
          </span>

          <h3>{{ title.trim() || 'Naslov obavijesti' }}</h3>

          <p>
            {{ body.trim() || 'Tekst obavijesti...' }}
          </p>

        </div>

      </article>

    </div>

    <div class="composer-actions">

      <v-btn
        variant="outlined"
        :disabled="sending || !hasContent"
        @click="reset"
      >
        Očisti
      </v-btn>

      <v-btn
        color="primary"
        elevation="0"
        prepend-icon="mdi-send"
        :loading="sending"
        :disabled="!hasContent"
        @click="send"
      >
        Pošalji obavijest
      </v-btn>

    </div>

    <v-snackbar
      v-model="snackbar"
      color="success"
      :timeout="3500"
    >
      {{ snackbarMessage }}
    </v-snackbar>

  </section>

</template>

<script setup>
import { ref, computed } from 'vue'

import { useAdminStore } from '@/stores/adminStore'
import { useNotificationStore }
  from '@/stores/notificationStore'

import { createNotification }
  from '@/services/notificationService'

const adminStore = useAdminStore()
const notificationsStore = useNotificationStore()

const title = ref('')
const body = ref('')
const level = ref('info')

const sending = ref(false)
const errorMessage = ref('')

const snackbar = ref(false)
const snackbarMessage = ref('')

const levelOptions = [
  { value: 'info', label: 'Obavijest', icon: 'mdi-information-outline' },
  { value: 'success', label: 'Dobra vijest', icon: 'mdi-check-circle-outline' },
  { value: 'warning', label: 'Važno', icon: 'mdi-alert-outline' },
]

const currentLevel = computed(() => {

  return levelOptions.find(
    option => option.value === level.value
  ) || levelOptions[0]
})

const hasContent = computed(() =>

  title.value.trim().length > 0 &&
  body.value.trim().length > 0
)

function reset() {

  title.value = ''
  body.value = ''
  level.value = 'info'
  errorMessage.value = ''
}

async function send() {

  if (
    !adminStore.isAdmin ||
    sending.value ||
    !hasContent.value
  ) {
    return
  }

  sending.value = true
  errorMessage.value = ''

  try {

    await createNotification({
      title: title.value,
      body: body.value,
      level: level.value,
    })

    reset()

    snackbarMessage.value =
      'Obavijest je poslana svim igračima.'

    snackbar.value = true

    // Admin također vidi novu obavijest.

    void notificationsStore.refresh()

  } catch (error) {

    errorMessage.value =
      error.message ||
      'Slanje obavijesti nije uspjelo.'

  } finally {

    sending.value = false
  }
}
</script>

<style scoped>
.composer-card {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 16px;
  padding: 24px;
  margin: 32px 0;
}

.composer-heading {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 20px;
}

.composer-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  background: #facc15;
  border: 1.5px solid #181818;
  border-radius: 10px;
  flex-shrink: 0;
}

.composer-heading h2 {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.composer-heading .muted {
  color: #66645d;
  font-size: 13px;
  line-height: 1.6;
  margin-top: 4px;
}

.preview {
  margin-top: 18px;
}

.preview-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #66645d;
  margin-bottom: 8px;
}

.preview-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  background: #f8f6ed;
  border: 1px solid #d8d5ca;
  border-left: 4px solid #94721c;
  border-radius: 12px;
  padding: 16px;
}

.preview-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  background: #f4f1e7;
  border-radius: 9px;
  flex-shrink: 0;
}

.preview-content {
  min-width: 0;
}

.preview-kind {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #66645d;
}

.preview-content h3 {
  font-size: 16px;
  font-weight: 700;
  margin: 4px 0 6px;
  overflow-wrap: anywhere;
}

.preview-content p {
  font-size: 13px;
  line-height: 1.7;
  color: #4b4a45;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.composer-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

@media (max-width: 600px) {

  .composer-card {
    padding: 16px;
  }

  .composer-actions {
    justify-content: stretch;
  }

  .composer-actions .v-btn {
    flex: 1;
  }
}
</style>
