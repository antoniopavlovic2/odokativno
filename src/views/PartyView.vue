<template>
  <div class="wrap">
    <div class="hero">
      <div>
        <div class="eyebrow">MULTIPLAYER / PARTY</div>
        <h1>Okupi ekipu.</h1>
        <p>
          Četiri vrste pitanja. Jedan pobjednik. Napravi svoju partiju ili
          upadni prijateljima.
        </p>
      </div>
      <div class="big" aria-hidden="true">?!</div>
    </div>
    <section v-if="!authStore.initialized" class="card center">
      Učitavanje…
    </section>
    <section v-else-if="!canPlay" class="card center">
      <h2>Party je dostupan prijavljenim igračima.</h2>
      <router-link class="btn" to="/prijava">Prijava</router-link>
    </section>
    <div v-else class="grid">
      <div class="card dark">
        <h2>Napravi party.</h2>
        <p class="muted">Odaberi što igrate i koliko dugo.</p>
        <div class="label">
          <span>01 / Kategorije</span>
          <span>{{ selectedCategories.length || 'Sve' }}</span>
        </div>
        <div class="chips">
          <button
            class="chip"
            :class="{ active: !selectedCategories.length }"
            :aria-pressed="!selectedCategories.length"
            @click="selectedCategories = []"
          >
            Sve kategorije
          </button>
          <button
            v-for="{ category, count } in categories"
            :key="category"
            class="chip"
            :class="{ active: selectedCategories.includes(category) }"
            :aria-pressed="selectedCategories.includes(category)"
            @click="toggleCategory(category)"
          >
            {{ category }} · {{ count }}
          </button>
        </div>
        <p class="muted">Prazan odabir uključuje sve kategorije.</p>
        <div class="label">
          <span>02 / Broj pitanja</span>
          <span>{{ questionCount }} pitanja</span>
        </div>
        <div class="presets">
          <button
            v-for="[n, label] in presets"
            :key="n"
            class="preset"
            :class="{ active: n === questionCount }"
            :aria-pressed="n === questionCount"
            @click="questionCount = n"
          >
            <strong>{{ n }}</strong>
            <span>{{ label }}</span>
          </button>
        </div>
        <input
          v-model.number="questionCount"
          type="range"
          min="5"
          max="15"
          aria-label="Broj pitanja"
        />
        <div class="summary">
          <div>
            <span>Pitanja</span>
            <strong>{{ questionCount }}</strong>
          </div>
          <div>
            <span>Dostupno</span>
            <strong>{{ categoriesLoading ? '…' : available }}</strong>
          </div>
          <div>
            <span>Trajanje (oko)</span>
            <strong>{{ Math.ceil((5 + questionCount * 30) / 60) }} min</strong>
          </div>
        </div>
        <p
          v-if="
            !categoriesLoading && !errorMessage && available < questionCount
          "
          class="error"
          role="alert"
        >
          Nema dovoljno pitanja u odabranim kategorijama.
        </p>
        <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
        <button
          :disabled="creating || categoriesLoading || available < questionCount"
          @click="createRoom"
          class="btn full"
        >
          Napravi party →
        </button>
      </div>
      <aside class="card">
        <h2>Već imaš kod?</h2>
        <p class="muted">Pridruži se prijateljima u njihovoj sobi.</p>
        <input
          class="codeinput"
          :value="joinCode"
          @input="normalizeCode"
          @keyup.enter="joinRoom"
          maxlength="6"
          placeholder="K7M2QP"
          aria-label="Kod sobe"
          autocomplete="off"
        />
        <button
          :disabled="joinCode.length < 4 || creating"
          @click="joinRoom"
          class="btn black full"
        >
          Pridruži se partyju →
        </button>
        <div class="spacer"></div>
        <h3>Kako funkcionira?</h3>
        <div class="rule">
          <b>01</b>
          <p>Domaćin odabire kategorije i 5–15 pitanja.</p>
        </div>
        <div class="rule">
          <b>02</b>
          <p>5 s za pregled, 20 s za odgovor.</p>
        </div>
        <div class="rule">
          <b>03</b>
          <p>
            Brži točan odgovor nosi više bodova. Nakon svakog pitanja vidiš
            poredak.
          </p>
        </div>
        <div class="rule">
          <b>04</b>
          <p>Osvoji XP i O-Coinse, bez utjecaja na dnevnu rang-listu.</p>
        </div>
      </aside>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/authStore'

import { getPartyCategories, createParty } from '@/services/partyService'

const router = useRouter()

const authStore = useAuthStore()
const presets = [
  [5, 'Brza'],
  [7, 'Klasična'],
  [10, 'Dulja'],
  [15, 'Maraton'],
]
const available = computed(() =>
  categories.value
    .filter(
      (row) =>
        !selectedCategories.value.length ||
        selectedCategories.value.includes(row.category)
    )
    .reduce((sum, row) => sum + row.count, 0)
)

const categories = ref([])
const categoriesLoading = ref(false)

const selectedCategories = ref([])
const questionCount = ref(7)

const joinCode = ref('')

const creating = ref(false)

const errorMessage = ref('')

const canPlay = computed(
  () =>
    authStore.initialized &&
    authStore.isAuthenticated &&
    !authStore.isRecovery &&
    !authStore.user?.is_anonymous
)

function toggleCategory(category) {
  selectedCategories.value = selectedCategories.value.includes(category)
    ? selectedCategories.value.filter((item) => item !== category)
    : [...selectedCategories.value, category]
}

function normalizeCode(event) {
  joinCode.value = event.target.value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6)
  event.target.value = joinCode.value
}

async function createRoom() {
  if (creating.value || !canPlay.value || available.value < questionCount.value)
    return

  const playerId = authStore.userId
  creating.value = true
  errorMessage.value = ''

  try {
    const created = await createParty(
      selectedCategories.value,
      questionCount.value
    )

    if (!canPlay.value || playerId !== authStore.userId) return
    router.push({
      name: 'party-room',
      params: { code: created.code },
    })
  } catch (error) {
    errorMessage.value = error.message || 'Party nije moguće kreirati.'
  } finally {
    creating.value = false
  }
}

function joinRoom() {
  if (!creating.value && joinCode.value.length >= 4) {
    router.push({ name: 'party-room', params: { code: joinCode.value } })
  }
}
watch(
  canPlay,
  async (allowed, _, cleanup) => {
    if (!allowed) return
    let active = true
    cleanup(() => {
      active = false
    })
    categoriesLoading.value = true
    errorMessage.value = ''
    try {
      const rows = await getPartyCategories()
      if (active) categories.value = rows
    } catch {
      if (active)
        errorMessage.value =
          'Kategorije trenutno nisu dostupne. Osvježi stranicu za novi pokušaj.'
    } finally {
      if (active) categoriesLoading.value = false
    }
  },
  { immediate: true }
)
</script>
<style scoped src="@/styles/party.css"></style>
