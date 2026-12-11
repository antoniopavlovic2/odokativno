<template>

  <v-container class="party-page">

    <!-- ZAGLAVLJE -->

    <header class="page-heading">

      <div class="eyebrow">
        ODOKATIVNO. / PARTY
      </div>

      <h1>Party kviz.</h1>

      <p>
        Okupi ekipu, podijeli kod i igrajte
        kviz s prijateljima u stvarnom vremenu.
      </p>

    </header>

    <!-- NEPRIJAVLJENI IGRAČ -->

    <section
      v-if="!canPlay && authStore.initialized"
      class="state-card"
    >

      <v-icon size="44">
        mdi-account-group-outline
      </v-icon>

      <h2>Party je dostupan prijavljenim igračima.</h2>

      <p>
        Prijavi se kako bi mogao kreirati sobu
        ili se pridružiti prijateljima.
      </p>

      <v-btn
        to="/prijava"
        color="primary"
        elevation="0"
      >
        Prijava
      </v-btn>

    </section>

    <section v-else-if="!authStore.initialized" class="state-card" aria-live="polite">
      <v-progress-circular indeterminate color="primary" size="32" />
      <p>Učitavanje računa…</p>
    </section>

    <template v-else>

      <div class="party-intro">
        <div>
          <span class="intro-kicker">MULTIPLAYER / PARTY</span>
          <strong>Okupi ekipu.</strong>
          <p>Četiri vrste pitanja. Jedan pobjednik.</p>
        </div>
        <div class="intro-icon" aria-hidden="true">
          <v-icon size="44">mdi-account-group-outline</v-icon>
        </div>
      </div>

      <div class="party-grid">

        <!-- KREIRANJE -->

        <section class="panel panel-dark">

          <div class="panel-heading">

            <v-icon size="22">
              mdi-plus-circle-outline
            </v-icon>

            <h2>Napravi party.</h2>

          </div>

          <p class="panel-text">
            Ti odabireš kategorije i broj pitanja.
            Ostali se pridružuju kodom.
          </p>

          <div class="field-block">

            <div class="field-row">
              <span class="field-label">01 / Kategorije</span>
              <span class="selection-count">{{ selectedCategories.length || 'Sve' }}</span>
            </div>

            <p v-if="categoriesLoading" class="field-hint" role="status">Učitavanje kategorija…</p>
            <div v-else-if="categoriesError" class="category-error" role="alert">
              <span>{{ categoriesError }}</span>
              <v-btn size="small" variant="text" color="#facc15" @click="loadCategories">Pokušaj ponovno</v-btn>
            </div>
            <div v-else class="chips">

              <button
                type="button"
                class="chip"
                :class="{ 'chip-active': !selectedCategories.length }"
                :aria-pressed="!selectedCategories.length"
                :disabled="creating"
                @click="selectedCategories = []"
              >
                <v-icon size="15">mdi-shuffle-variant</v-icon>
                Sve kategorije
              </button>

              <button
                v-for="category in categories"
                :key="category.category"
                type="button"
                class="chip"
                :class="{
                  'chip-active':
                    selectedCategories.includes(
                      category.category
                    )
                }"
                :aria-pressed="selectedCategories.includes(category.category)"
                :disabled="creating"
                @click="toggleCategory(category.category)"
              >
                {{ category.category }}

                <span class="chip-count">
                  {{ category.count }}
                </span>

              </button>

            </div>

            <p class="field-hint">
              Ne odabereš li ništa, pitanja se
              vuku iz svih kategorija.
            </p>

          </div>

          <div class="field-block">

            <div class="field-row">

              <span class="field-label">
                02 / Broj pitanja
              </span>

              <strong class="field-value">
                {{ questionCount }}
              </strong>

            </div>

            <div class="round-presets" aria-label="Brzi odabir broja pitanja">
              <button
                v-for="preset in roundPresets"
                :key="preset.count"
                type="button"
                :class="{ 'preset-active': questionCount === preset.count }"
                :aria-pressed="questionCount === preset.count"
                :disabled="creating"
                @click="questionCount = preset.count"
              >
                <strong>{{ preset.count }}</strong>
                <span>{{ preset.label }}</span>
              </button>
            </div>

            <v-slider
              v-model="questionCount"
              :disabled="creating"
              aria-label="Broj pitanja"
              :min="5"
              :max="15"
              :step="1"
              color="#facc15"
              track-color="#3d3d3d"
              thumb-color="#facc15"
              hide-details
            />

            <p class="field-hint">
              Više pitanja nosi više XP-a i coina
              na kraju partije.
            </p>

          </div>

          <div class="party-summary" aria-live="polite">
            <div><span>Pitanja</span><strong>{{ questionCount }}</strong></div>
            <div><span>Dostupno</span><strong>{{ categoriesLoading || categoriesError ? '–' : availableQuestions }}</strong></div>
            <div><span>Trajanje (oko)</span><strong>{{ estimatedMinutes }} min</strong></div>
          </div>
          <p v-if="insufficientQuestions" class="error-text" role="alert">
            Nema dovoljno pitanja u odabranim kategorijama. Dodaj kategorije ili smanji broj pitanja.
          </p>

          <v-btn
            block
            color="#facc15"
            elevation="0"
            height="50"
            class="main-button"
            :loading="creating"
            :disabled="!canCreate || joining"
            prepend-icon="mdi-arrow-right"
            @click="createRoom"
          >
            Napravi party
          </v-btn>

          <p
            v-if="errorMessage"
            class="error-text"
          >
            {{ errorMessage }}
          </p>

        </section>

        <!-- PRIDRUŽIVANJE -->

        <section class="panel">

          <div class="panel-heading">

            <v-icon size="22">
              mdi-login-variant
            </v-icon>

            <h2>Pridruži se.</h2>

          </div>

          <p class="panel-text">
            Upiši kod koji ti je poslao domaćin
            partyja.
          </p>

          <v-text-field
            v-model="joinCode"
            label="Kod partyja"
            placeholder="npr. K7M2QP"
            variant="outlined"
            density="comfortable"
            maxlength="6"
            class="code-field"
            hide-details
            @keyup.enter="joinRoom"
            @input="normalizeCode"
          />

          <v-btn
            block
            color="#181818"
            elevation="0"
            height="50"
            class="main-button join-button"
            :loading="joining"
            :disabled="joinCode.length < 4 || creating"
            @click="joinRoom"
          >
            Pridruži se partyju
          </v-btn>

          <p
            v-if="joinError"
            class="error-text"
          >
            {{ joinError }}
          </p>

          <!-- PRAVILA -->

          <div class="rules">

            <h3>Kako funkcionira?</h3>

            <ul>

              <li>
                Domaćin odabire <strong>5–15 pitanja</strong>
                i kategorije.
              </li>

              <li>
                Nakon klika na „Započni igru” svi
                vide <strong>odbrojavanje 5 sekundi</strong>.
              </li>

              <li>
                Svako pitanje: <strong>5 s pregled</strong>
                i <strong>20 s za odgovor</strong>.
              </li>

              <li>
                Tipovi: odaberi točan odgovor,
                izbaci uljeza, procijeni raspon
                i unesi točan odgovor.
              </li>

              <li>
                Brži točan odgovor nosi više bodova,
                a nakon svakog pitanja vidiš
                novi poredak.
              </li>

            </ul>

          </div>

        </section>

      </div>

    </template>

  </v-container>

</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/authStore'
import { usePartyStore } from '@/stores/partyStore'

import {
  getPartyCategories,
} from '@/services/partyService'

const router = useRouter()

const authStore = useAuthStore()
const partyStore = usePartyStore()

const categories = ref([])
const categoriesLoading = ref(false)
const categoriesError = ref('')
let categoryRequest = 0

const selectedCategories = ref([])
const questionCount = ref(7)

const roundPresets = [
  { count: 5, label: 'Brza' },
  { count: 7, label: 'Klasična' },
  { count: 10, label: 'Dulja' },
  { count: 15, label: 'Maraton' },
]

const availableQuestions = computed(() =>
  categories.value
    .filter(category => !selectedCategories.value.length ||
      selectedCategories.value.includes(category.category))
    .reduce((sum, category) => sum + (Number(category.count) || 0), 0)
)

const estimatedMinutes = computed(() =>
  Math.ceil((5 + questionCount.value * 30) / 60)
)

const insufficientQuestions = computed(() =>
  !categoriesLoading.value && !categoriesError.value &&
  availableQuestions.value < questionCount.value
)

const joinCode = ref('')

const creating = ref(false)
const joining = ref(false)

const errorMessage = ref('')
const joinError = ref('')

const canPlay = computed(() =>

  authStore.initialized &&
  authStore.isAuthenticated &&
  !authStore.isRecovery &&
  !authStore.user?.is_anonymous

)

const canCreate = computed(() =>
  canPlay.value && !categoriesLoading.value &&
  !categoriesError.value && !insufficientQuestions.value &&
  Number.isInteger(questionCount.value) &&
  questionCount.value >= 5 && questionCount.value <= 15
)

function toggleCategory(category) {

  selectedCategories.value = selectedCategories
    .value.includes(category)
    ? selectedCategories.value.filter(
        item => item !== category
      )
    : [...selectedCategories.value, category]
}

function normalizeCode() {

  joinCode.value = joinCode.value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6)
}

async function createRoom() {

  if (creating.value || joining.value || !canCreate.value) return

  creating.value = true
  errorMessage.value = ''

  try {

    const created = await partyStore.create(
      selectedCategories.value,
      questionCount.value
    )

    router.push({
      name: 'party-room',
      params: { code: created.code },
    })

  } catch (error) {

    errorMessage.value =
      error.message ||
      'Party nije moguće kreirati.'

  } finally {

    creating.value = false
  }
}

async function joinRoom() {

  normalizeCode()

  if (joining.value || creating.value || joinCode.value.length < 4) return

  if (!canPlay.value) {

    router.push({ name: 'login' })
    return
  }

  joining.value = true
  joinError.value = ''

  try {
    await router.push({
      name: 'party-room',
      params: { code: joinCode.value },
    })
  } catch (error) {
    joinError.value = error.message || 'Sobu nije moguće otvoriti.'
  } finally {
    joining.value = false
  }
}

async function loadCategories() {

  if (!canPlay.value) return

  const request = ++categoryRequest
  categoriesLoading.value = true
  categoriesError.value = ''

  try {

    const data = await getPartyCategories()
    if (request !== categoryRequest) return
    categories.value = data
    selectedCategories.value = selectedCategories.value.filter(name =>
      data.some(category => category.category === name)
    )

  } catch (error) {

    if (request !== categoryRequest) return
    categoriesError.value = 'Kategorije trenutno nisu dostupne.'
    console.warn('[Party]', error)

  } finally {

    if (request === categoryRequest) categoriesLoading.value = false
  }
}

watch([canPlay, () => authStore.userId], ([allowed]) => {
  categoryRequest++
  categories.value = []
  selectedCategories.value = []
  categoriesLoading.value = false
  categoriesError.value = ''
  if (allowed) void loadCategories()
}, { immediate: true })
</script>

<style scoped>
.party-page {
  max-width: 980px;
  margin: 0 auto;
  padding-top: 40px;
  padding-bottom: 64px;
}

.page-heading {
  margin-bottom: 26px;
}

.eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #66645d;
  margin-bottom: 8px;
}

.page-heading h1 {
  font-size: clamp(34px, 6vw, 52px);
  font-weight: 700;
  letter-spacing: -2px;
  line-height: 1.1;
}

.page-heading p {
  margin-top: 10px;
  color: #66645d;
  font-size: 14px;
  max-width: 560px;
}

.state-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  text-align: center;
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 14px;
  padding: 40px 24px;
}

.state-card h2 {
  font-size: 19px;
  font-weight: 700;
}

.state-card p {
  color: #66645d;
  font-size: 14px;
  max-width: 420px;
}

.party-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}

.panel {
  background: #fffdf6;
  border: 1px solid #d8d5ca;
  border-radius: 16px;
  padding: 24px;
  min-width: 0;
}

.panel-dark {
  background: #181818;
  color: #fffdf6;
  border-color: #181818;
}

.panel-heading {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  color: #facc15;
}

.panel-dark .panel-heading {
  color: #facc15;
}

.panel-heading h2 {
  font-size: 20px;
  font-weight: 700;
  color: inherit;
}

.panel-dark .panel-heading h2 {
  color: #fffdf6;
}

.panel-text {
  font-size: 13px;
  line-height: 1.7;
  color: #66645d;
  margin-bottom: 18px;
}

.panel-dark .panel-text {
  color: #b9b6ac;
}

.field-block {
  margin-bottom: 20px;
}

.field-label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: #8a8778;
  margin-bottom: 10px;
}

.panel-dark .field-label {
  color: #b9b6ac;
}

.field-hint {
  font-size: 11px;
  line-height: 1.6;
  color: #8a8778;
  margin-top: 10px;
}

.panel-dark .field-hint {
  color: #9a978c;
}

.field-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.field-value {
  color: #facc15;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  padding: 7px 11px;
  border-radius: 20px;

  background: #242424;
  color: #e6e3d8;
  border: 1px solid #3d3d3d;

  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.chip-active {
  background: #facc15;
  color: #181818;
  border-color: #facc15;
}

.chip-count {
  font-size: 10px;
  opacity: 0.7;
}

.main-button {
  letter-spacing: 0;
  text-transform: none;
  font-weight: 700;
  border-radius: 10px;
  color: #181818 !important;
}

.join-button {
  color: #fffdf6 !important;
  margin-top: 16px;
}

.code-field {
  margin-top: 4px;
}

.code-field :deep(input) {
  letter-spacing: 4px;
  font-weight: 700;
  text-transform: uppercase;
}

.error-text {
  color: #f87171;
  font-size: 12px;
  margin-top: 12px;
}

.rules {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid #e3e0d4;
}

.rules h3 {
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 10px;
}

.rules ul {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-left: 18px;
  color: #66645d;
  font-size: 12px;
  line-height: 1.65;
}

.rules strong {
  color: #181818;
}

@media (max-width: 900px) {
  .party-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 599px) {
  .party-page {
    padding-top: 24px;
  }

  .panel {
    padding: 18px;
  }
}

/* PARTY 2.0 */
.party-page { max-width: 1120px; }
.party-intro { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 24px; margin-bottom: 20px; border: 2px solid #181818; border-radius: 18px; background: #facc15; color: #181818; box-shadow: 0 4px 0 #181818; }
.intro-kicker { display: block; font-size: 10px; font-weight: 700; letter-spacing: 1.6px; }
.party-intro strong { display: block; font-size: clamp(24px, 4vw, 36px); line-height: 1.2; margin: 6px 0; }
.party-intro p { font-size: 14px; max-width: 450px; }
.intro-icon { display: grid; place-items: center; width: 72px; height: 72px; flex-shrink: 0; border: 2px solid #181818; border-radius: 16px; }
.party-grid { grid-template-columns: minmax(0, 1.25fr) minmax(0, .85fr); }
.panel { border: 2px solid #181818; box-shadow: 0 3px 0 #181818; }
.panel-heading { color: #181818; }
.selection-count { font-size: 12px; color: #facc15; font-weight: 700; }
.chip { min-height: 36px; }
.chip:focus-visible, .round-presets button:focus-visible { outline: 2px solid #facc15; outline-offset: 3px; }
.chip:disabled, .round-presets button:disabled { opacity: .6; cursor: not-allowed; }
.round-presets { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin: 8px 0 12px; }
.round-presets button { min-width: 0; padding: 12px 4px; background: #242424; color: #fffdf6; border: 1px solid #555; border-radius: 10px; cursor: pointer; }
.round-presets strong, .round-presets span { display: block; }
.round-presets strong { font-size: 24px; font-weight: 700; }
.round-presets span { font-size: 10px; }
.round-presets .preset-active { color: #181818; background: #facc15; border-color: #facc15; }
.party-summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; background: #242424; border-radius: 12px; padding: 12px; margin-bottom: 16px; }
.party-summary div { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.party-summary span { color: #b9b6ac; font-size: 10px; }
.party-summary strong { color: #facc15; font-size: 17px; }
.category-error { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 12px; color: #fda4af; }
.panel:not(.panel-dark) .error-text { color: #b91c1c; }
@media (max-width: 900px) { .party-grid { grid-template-columns: minmax(0, 1fr); } }
@media (max-width: 599px) { .party-intro { padding: 18px; } .intro-icon { width: 52px; height: 52px; } }
</style>
