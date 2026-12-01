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
        friendly kviz u stvarnom vremenu.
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

    <template v-else>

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

            <span class="field-label">
              Kategorije
            </span>

            <div class="chips">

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
                Broj pitanja
              </span>

              <strong class="field-value">
                {{ questionCount }}
              </strong>

            </div>

            <v-slider
              v-model="questionCount"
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

          <v-btn
            block
            color="#facc15"
            elevation="0"
            height="50"
            class="main-button"
            :loading="creating"
            :disabled="categoriesLoading"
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
            :disabled="joinCode.length < 4"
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
                vide <strong>odbijanje 5 sekundi</strong>.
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
import { ref, computed, onMounted } from 'vue'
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

const selectedCategories = ref([])
const questionCount = ref(7)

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

  if (creating.value || !canPlay.value) return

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

  if (joining.value || joinCode.value.length < 4) return

  if (!canPlay.value) {

    router.push({ name: 'login' })
    return
  }

  joining.value = true
  joinError.value = ''

  router.push({
    name: 'party-room',
    params: { code: joinCode.value },
  })
}

onMounted(async () => {

  if (!canPlay.value) return

  categoriesLoading.value = true

  try {

    categories.value = await getPartyCategories()

  } catch (error) {

    errorMessage.value =
      'Kategorije trenutno nisu dostupne.'

    console.warn('[Party]', error)

  } finally {

    categoriesLoading.value = false
  }
})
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
</style>
