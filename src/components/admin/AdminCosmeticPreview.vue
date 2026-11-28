<template>
  <section class="cosmetic-preview">

    <!-- ZAGLAVLJE -->

    <div class="preview-header">

      <div>
        <h2>Cosmetic Preview</h2>
        <p>Pregled okvira i titula bez kupovine.</p>
      </div>

      <v-btn
        icon="mdi-refresh"
        variant="text"
        :loading="loading"
        aria-label="Osvježi predmete"
        @click="loadItems"
      />

    </div>

    <!-- GREŠKA -->

    <v-alert
      v-if="errorMessage"
      type="error"
      variant="tonal"
      class="mb-4"
    >
      {{ errorMessage }}
    </v-alert>

    <!-- KOLEKCIJE -->

    <div class="preview-tabs">

      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        :class="{ active: activeTab === tab.key }"
        :aria-pressed="activeTab === tab.key"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </button>

    </div>

    <!-- UČITAVANJE -->

    <div v-if="loading" class="loading-state">

      <v-progress-circular
        indeterminate
        color="#ca8a04"
      />

    </div>

    <!-- PREDMETI -->

    <template v-else-if="!errorMessage">

      <div class="preview-summary">

        <span>
          {{ filteredItems.length }} predmeta
        </span>

        <span class="supported-count">
          {{ supportedCount }}/{{ filteredItems.length }}
          stilova spremno
        </span>

      </div>

      <v-alert
        v-if="filteredItems.length !== 18 || supportedCount !== 18"
        type="warning"
        variant="tonal"
        density="compact"
        class="mb-4"
      >
        Kolekcija nema svih 18 predmeta ili neki
        predmeti nemaju definiran vizualni stil.
      </v-alert>

      <!-- RIJETKOST -->

      <div
        v-for="rarity in rarityOrder"
        :key="rarity"
        class="rarity-section"
      >

        <div class="rarity-heading">

          <span
            class="rarity-dot"
            :style="{
              background: getShopRarity(rarity)?.color
            }"
          />

          <h3>
            {{ getShopRarity(rarity)?.label || rarity }}
          </h3>

        </div>

        <div class="preview-grid">

          <article
            v-for="item in itemsByRarity(rarity)"
            :key="item.code"
            class="preview-item"
            :style="{
              '--rarity-color':
                getShopRarity(item.rarity)?.color || '#a1a1aa'
            }"
          >

            <!-- VIZUAL -->

            <div class="preview-stage">

              <PlayerAvatar
                v-if="item.itemType === 'frame'"
                username="OD"
                :avatar="equipmentStore.avatar"
                :frame="item"
                :size="78"
              />

              <PlayerCosmeticTitle
                v-else
                :title="item"
              />

            </div>

            <!-- PODACI -->

            <strong class="item-name">
              {{ item.name }}
            </strong>

            <span class="item-price">
              {{ formatNumber(item.price) }} O
            </span>

            <span
              class="style-status"
              :class="{ missing: !hasDesign(item) }"
            >
              <v-icon size="13">
                {{
                  hasDesign(item)
                    ? 'mdi-check-circle'
                    : 'mdi-alert-circle-outline'
                }}
              </v-icon>

              {{
                hasDesign(item)
                  ? 'Stil spreman'
                  : 'Nedostaje stil'
              }}

            </span>

            <span
              class="availability"
              :class="{ 'is-active': item.isActive }"
            >
              {{ item.isActive ? 'Aktivan' : 'Draft' }}
            </span>

          </article>

        </div>

      </div>

    </template>

  </section>
</template>


<script setup>

import {
  ref,
  computed,
  onMounted,
  onBeforeUnmount,
} from 'vue'

import {
  getAdminShopCatalog,
  getAdminShopError,
} from '@/services/adminShopService'

import {
  getFrameDesign,
  getTitleDesign,
} from '@/utils/cosmeticStyles'

import { getShopRarity }
  from '@/utils/shopConfig'

import { useEquipmentStore }
  from '@/stores/equipmentStore'

import PlayerAvatar
  from '@/components/players/PlayerAvatar.vue'

import PlayerCosmeticTitle
  from '@/components/players/PlayerCosmeticTitle.vue'


// =========================================
// STANJE
// =========================================

const equipmentStore = useEquipmentStore()

const items = ref([])

const loading = ref(false)

const errorMessage = ref('')

const activeTab = ref('classic')

let requestId = 0


// =========================================
// KOLEKCIJE
// =========================================

const tabs = [
  {
    key: 'classic',
    label: 'Classic',
  },
  {
    key: 'effects',
    label: 'Effects',
  },
  {
    key: 'title',
    label: 'Titule',
  },
]


const rarityOrder = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
  'mythic',
]


// =========================================
// FILTRIRANJE
// =========================================

const filteredItems = computed(() => {

  if (activeTab.value === 'title') {

    return items.value.filter(
      item => item.itemType === 'title'
    )

  }

  return items.value.filter(item =>

    item.itemType === 'frame' &&

    item.collectionKey === activeTab.value

  )

})


function itemsByRarity(rarity) {

  return filteredItems.value.filter(
    item => item.rarity === rarity
  )

}


// =========================================
// PROVJERA STILOVA
// =========================================

function hasDesign(item) {

  return Boolean(

    item.itemType === 'frame'

      ? getFrameDesign(item)

      : getTitleDesign(item)

  )

}


const supportedCount = computed(() =>

  filteredItems.value.filter(hasDesign).length

)


// =========================================
// FORMATIRANJE
// =========================================

const numberFormatter =
  new Intl.NumberFormat('hr-HR')


function formatNumber(value) {

  return numberFormatter.format(
    Number(value) || 0
  )

}


// =========================================
// DOHVAT KATALOGA
// =========================================

async function loadItems() {

  const currentRequest = ++requestId

  loading.value = true

  errorMessage.value = ''

  try {

    const catalog = await getAdminShopCatalog()

    if (currentRequest !== requestId) return

    items.value = catalog.items.filter(item =>

      ['frame', 'title'].includes(item.itemType)

    )

  } catch (error) {

    if (currentRequest !== requestId) return

    console.error(
      '[COSMETIC PREVIEW]',
      error
    )

    errorMessage.value = getAdminShopError(error)

  } finally {

    if (currentRequest === requestId) {

      loading.value = false

    }

  }

}


// =========================================
// LIFECYCLE
// =========================================

onMounted(loadItems)


onBeforeUnmount(() => {

  requestId++

})

</script>


<style scoped>

.cosmetic-preview {
  padding: 22px;

  background: #fffdf6;
  color: #181818;

  border: 2px solid #181818;
  border-radius: 18px;
}


/* ZAGLAVLJE */

.preview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 12px;

  margin-bottom: 22px;
}

.preview-header h2 {
  font-size: 22px;
  font-weight: 700;
}

.preview-header p {
  color: #71717a;
  font-size: 12px;
}


/* KOLEKCIJE */

.preview-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));

  gap: 8px;
  margin-bottom: 18px;
}

.preview-tabs button {
  padding: 12px 5px;

  background: #f8f6ed;

  border: 1px solid #d8d5ca;
  border-radius: 8px;

  font-size: 13px;
  font-weight: 600;

  transition: background 150ms ease;
}

.preview-tabs button.active {
  background: #facc15;
  border-color: #181818;
}

.preview-tabs button:focus-visible {
  outline: 2px solid #a16207;
  outline-offset: 2px;
}


/* SAŽETAK */

.preview-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;

  gap: 8px;

  margin-bottom: 20px;

  font-size: 12px;
  color: #71717a;
}

.supported-count {
  color: #15803d;
  font-weight: 600;
}


/* RIJETKOST */

.rarity-section {
  margin-bottom: 24px;
}

.rarity-heading {
  display: flex;
  align-items: center;

  gap: 8px;
  margin-bottom: 12px;
}

.rarity-heading h3 {
  font-size: 14px;
  font-weight: 700;
}

.rarity-dot {
  width: 9px;
  height: 9px;

  border-radius: 50%;
}


/* GALERIJA */

.preview-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));

  gap: 12px;
}

.preview-item {
  display: flex;
  flex-direction: column;
  align-items: center;

  gap: 8px;
  padding: 12px;

  min-width: 0;

  background: #f8f6ed;

  border: 1px solid var(--rarity-color);
  border-radius: 12px;

  text-align: center;
}


/* VIZUALNI PRIKAZ */

.preview-stage {
  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;
  min-width: 0;
  min-height: 120px;

  padding: 20px 8px;

  background: #181818;
  color: #fffdf6;

  border-radius: 9px;
}


/* PODACI O PREDMETU */

.item-name {
  font-size: 13px;
  font-weight: 700;

  overflow-wrap: anywhere;
}

.item-price {
  font-size: 13px;
  font-weight: 700;
}

.style-status {
  display: flex;
  align-items: center;
  justify-content: center;

  gap: 4px;

  color: #15803d;

  font-size: 10px;
  font-weight: 600;
}

.style-status.missing {
  color: #dc2626;
}

.availability {
  padding: 3px 8px;

  background: #e4e4e7;
  color: #52525b;

  border-radius: 5px;

  font-size: 10px;
  font-weight: 700;
}

.availability.is-active {
  background: #dcfce7;
  color: #166534;
}


/* UČITAVANJE */

.loading-state {
  display: flex;
  justify-content: center;

  padding: 30px;
}


/* MOBITELI */

@media (max-width: 600px) {

  .cosmetic-preview {
    padding: 14px;
  }

  .preview-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));

    gap: 8px;
  }

  .preview-item {
    padding: 8px;
  }

  .preview-stage {
    min-height: 110px;
  }

}


/* SMANJENE ANIMACIJE */

@media (prefers-reduced-motion: reduce) {

  .preview-tabs button {
    transition: none;
  }

}

</style>