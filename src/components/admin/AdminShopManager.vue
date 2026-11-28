<template>
  <section class="shop-manager">

    <!-- HEADER -->

    <div class="manager-header">

      <div class="manager-icon">
        <v-icon size="28">
          mdi-storefront-outline
        </v-icon>
      </div>

      <div class="header-text">

        <h2>Shop Manager</h2>

        <p>
          Upravljanje predmetima, cijenama
          i kolekcijama.
        </p>

      </div>

      <v-btn
        icon="mdi-refresh"
        variant="text"
        :loading="loading"
        :disabled="saving"
        aria-label="Osvježi katalog"
        @click="loadCatalog"
      />

    </div>


    <!-- SUMMARY -->

    <div v-if="catalog" class="stats-grid">

      <div class="stat-card">
        <span>Ukupno predmeta</span>
        <strong>{{ catalog.totalItems }}</strong>
      </div>

      <div class="stat-card">
        <span>Aktivni</span>
        <strong class="green-text">
          {{ catalog.activeItems }}
        </strong>
      </div>

      <div class="stat-card">
        <span>Neaktivni</span>
        <strong>{{ catalog.inactiveItems }}</strong>
      </div>

      <div class="stat-card">
        <span>Istaknuti</span>
        <strong class="gold-text">
          {{ catalog.featuredItems }}
        </strong>
      </div>

      <div class="stat-card">
        <span>Kupljeni predmeti</span>
        <strong>
          {{ formatNumber(catalog.totalPurchases) }}
        </strong>
      </div>

      <div class="stat-card">
        <span>Potrošeni O-Coinsi</span>
        <strong>
          {{ formatNumber(catalog.totalCoinsSpent) }}
          O
        </strong>
      </div>

    </div>


    <!-- FEEDBACK -->

    <v-alert
      v-if="errorMessage"
      type="error"
      variant="tonal"
      class="mb-4"
    >
      {{ errorMessage }}

      <v-btn
        variant="text"
        size="small"
        @click="loadCatalog"
      >
        Pokušaj ponovno
      </v-btn>

    </v-alert>

    <v-alert
      v-if="successMessage"
      type="success"
      variant="tonal"
      closable
      class="mb-4"
      @click:close="successMessage = ''"
    >
      {{ successMessage }}
    </v-alert>


    <!-- FILTERS -->

    <div class="manager-filters">

      <div class="search-field">

        <v-icon size="20">
          mdi-magnify
        </v-icon>

        <input
          v-model="search"
          placeholder="Naziv ili code predmeta..."
          aria-label="Pretraži katalog"
        >

      </div>

      <select
        v-model="typeFilter"
        aria-label="Vrsta predmeta"
      >

        <option value="all">
          Sve vrste
        </option>

        <option
          v-for="(type, key) in SHOP_ITEM_TYPES"
          :key="key"
          :value="key"
        >
          {{ type.label }}
        </option>

      </select>

      <select
        v-model="collectionFilter"
        :disabled="!collectionOptions.length"
        aria-label="Kolekcija"
      >

        <option value="all">
          Sve kolekcije
        </option>

        <option
          v-for="option in collectionOptions"
          :key="option.key"
          :value="option.key"
        >
          {{ option.label }}
        </option>

      </select>

      <select
        v-model="rarityFilter"
        aria-label="Rijetkost"
      >

        <option value="all">
          Sve rijetkosti
        </option>

        <option
          v-for="(rarity, key) in SHOP_RARITIES"
          :key="key"
          :value="key"
        >
          {{ rarity.label || key }}
        </option>

      </select>

      <select
        v-model="statusFilter"
        aria-label="Status predmeta"
      >

        <option value="all">
          Svi statusi
        </option>

        <option value="active">
          Aktivni
        </option>

        <option value="inactive">
          Neaktivni
        </option>

        <option value="featured">
          Istaknuti
        </option>

      </select>

    </div>


    <!-- RESULTS -->

    <div class="results-bar">

      <span>
        {{ filteredItems.length }} predmeta
      </span>

      <button
        type="button"
        class="reset-button"
        @click="resetFilters"
      >
        Poništi filtere
      </button>

    </div>


    <!-- LOADING -->

    <div v-if="loading" class="loading-state">

      <v-progress-circular
        indeterminate
        color="#CA8A04"
      />

      <span>Učitavanje kataloga...</span>

    </div>


    <!-- EMPTY -->

    <div
      v-else-if="!filteredItems.length && !errorMessage"
      class="empty-state"
    >

      <v-icon size="42">
        mdi-package-variant-closed
      </v-icon>

      <strong>Nema rezultata</strong>

      <span>
        Promijeni kriterije pretraživanja.
      </span>

    </div>


    <!-- ITEM LIST -->

    <div v-else class="admin-item-list">

      <article
        v-for="item in visibleItems"
        :key="item.code"
        class="admin-item"
      >

        <!-- THUMBNAIL -->

        <div
          class="item-thumbnail"
          :style="{
            '--rarity-color':
              getShopRarity(item.rarity)?.color ||
              '#A1A1AA'
          }"
        >

          <v-icon size="27">
            {{ SHOP_ITEM_TYPES[item.itemType]?.icon }}
          </v-icon>

          <img
            v-if="getAssetUrl(item.imagePath)"
            :src="getAssetUrl(item.imagePath)"
            :alt="item.name"
            loading="lazy"
            @error="hideBrokenImage"
          >

        </div>


        <!-- ITEM INFO -->

        <div class="item-info">

          <div class="item-name">

            <strong>{{ item.name }}</strong>

            <v-icon
              v-if="item.isFeatured"
              color="#CA8A04"
              size="17"
            >
              mdi-star
            </v-icon>

          </div>

          <span class="item-code">
            {{ item.code }}
          </span>

          <div class="item-meta">

            <span
              class="rarity-tag"
              :style="{
                borderColor:
                  getShopRarity(item.rarity)?.color
              }"
            >
              {{ getShopRarity(item.rarity)?.label }}
            </span>

            <span>
              {{
                getCollectionLabel(
                  item.itemType,
                  item.collectionKey
                ) ||
                getShopTypeLabel(item.itemType)
              }}
            </span>

          </div>

        </div>


        <!-- OWNERS -->

        <div class="item-owners">

          <strong>{{ item.ownerCount }}</strong>

          <span>vlasnika</span>

        </div>


        <!-- PRICE -->

        <div class="item-price">

          {{ formatNumber(item.price) }} O

        </div>


        <!-- STATUS -->

        <div
          class="item-status"
          :class="{
            'item-status--active': item.isActive
          }"
        >
          {{ item.isActive ? 'Aktivan' : 'Draft' }}
        </div>


        <!-- EDIT -->

        <v-btn
          icon="mdi-pencil-outline"
          variant="text"
          size="small"
          :disabled="saving"
          :aria-label="`Uredi ${item.name}`"
          @click="editItem(item)"
        />

      </article>

    </div>


    <!-- PAGINATION -->

    <div
      v-if="!loading && totalPages > 1"
      class="pagination"
    >

      <v-btn
        icon="mdi-chevron-left"
        variant="outlined"
        size="small"
        :disabled="page <= 1"
        aria-label="Prethodna stranica"
        @click="page--"
      />

      <span>
        Stranica {{ page }} / {{ totalPages }}
      </span>

      <v-btn
        icon="mdi-chevron-right"
        variant="outlined"
        size="small"
        :disabled="page >= totalPages"
        aria-label="Sljedeća stranica"
        @click="page++"
      />

    </div>


    <!-- EDITOR -->

    <AdminShopItemEditor
      v-model="editorOpen"
      :item="selectedItem"
      :saving="saving"
      :error-message="saveError"
      @save="saveItem"
    />

  </section>
</template>


<script setup>

import {

  ref,
  computed,
  watch,
  onMounted,
  onBeforeUnmount,

} from 'vue'

import { useAuthStore }
  from '@/stores/authStore'

import {

  getAdminShopCatalog,
  updateAdminShopItem,
  getAdminShopError,

} from '@/services/adminShopService'

import { getAssetUrl }
  from '@/services/assetService'

import {

  SHOP_ITEM_TYPES,
  SHOP_COLLECTIONS,
  SHOP_RARITIES,
  getShopRarity,
  getCollectionLabel,
  getShopTypeLabel,

} from '@/utils/shopConfig'

import AdminShopItemEditor
  from '@/components/admin/AdminShopItemEditor.vue'


const authStore = useAuthStore()


// STATE

const catalog = ref(null)

const loading = ref(false)
const saving = ref(false)

const errorMessage = ref('')
const successMessage = ref('')
const saveError = ref('')

const editorOpen = ref(false)
const selectedItem = ref(null)

let requestVersion = 0
let disposed = false


// FILTERS

const search = ref('')
const typeFilter = ref('all')
const collectionFilter = ref('all')
const rarityFilter = ref('all')
const statusFilter = ref('all')

const PAGE_SIZE = 20
const page = ref(1)


const collectionOptions = computed(() =>

  Object.entries(

    SHOP_COLLECTIONS[typeFilter.value] || {}

  ).map(([key, label]) => ({
    key,
    label,
  }))

)


const filteredItems = computed(() => {

  const items = catalog.value?.items || []

  const query = search.value
    .trim()
    .toLocaleLowerCase('hr-HR')


  return items.filter(item => {

    if (

      typeFilter.value !== 'all' &&

      item.itemType !== typeFilter.value

    ) return false


    if (

      collectionFilter.value !== 'all' &&

      item.collectionKey !== collectionFilter.value

    ) return false


    if (

      rarityFilter.value !== 'all' &&

      item.rarity !== rarityFilter.value

    ) return false


    if (

      statusFilter.value === 'active' &&

      !item.isActive

    ) return false


    if (

      statusFilter.value === 'inactive' &&

      item.isActive

    ) return false


    if (

      statusFilter.value === 'featured' &&

      !item.isFeatured

    ) return false


    if (query) {

      const text = [

        item.name,
        item.code,
        item.description,

      ].filter(Boolean)
        .join(' ')
        .toLocaleLowerCase('hr-HR')

      if (!text.includes(query)) return false

    }

    return true

  })

})


const totalPages = computed(() =>

  Math.max(

    1,

    Math.ceil(
      filteredItems.value.length / PAGE_SIZE
    )

  )

)


const visibleItems = computed(() => {

  const start = (page.value - 1) * PAGE_SIZE

  return filteredItems.value.slice(

    start,

    start + PAGE_SIZE

  )

})


// HELPERS

function formatNumber(value) {

  return Number(value || 0)
    .toLocaleString('hr-HR')

}


function hideBrokenImage(event) {

  event.target.style.display = 'none'

}


function resetFilters() {

  search.value = ''

  typeFilter.value = 'all'
  collectionFilter.value = 'all'
  rarityFilter.value = 'all'
  statusFilter.value = 'all'

  page.value = 1

}


// LOAD CATALOG

async function loadCatalog() {

  if (disposed) return

  const version = ++requestVersion

  const userId = authStore.userId

  loading.value = true
  errorMessage.value = ''

  try {

    const data = await getAdminShopCatalog()

    if (

      disposed ||

      version !== requestVersion ||

      userId !== authStore.userId

    ) return

    catalog.value = data

    page.value = Math.min(

      page.value,

      totalPages.value

    )

  } catch (error) {

    if (

      disposed ||

      version !== requestVersion ||

      userId !== authStore.userId

    ) return

    console.error('[ADMIN SHOP]', error)

    catalog.value = null

    errorMessage.value =
      getAdminShopError(error)

  } finally {

    if (

      !disposed &&

      version === requestVersion

    ) {

      loading.value = false

    }

  }

}


// EDIT

function editItem(item) {

  if (saving.value || disposed) return

  saveError.value = ''

  selectedItem.value = { ...item }

  editorOpen.value = true

}


// SAVE

async function saveItem(item) {

  if (saving.value || disposed) return

  const userId = authStore.userId

  saving.value = true

  saveError.value = ''
  successMessage.value = ''

  try {

    const updated = await updateAdminShopItem(item)

    if (

      disposed ||

      userId !== authStore.userId

    ) return

    if (!updated?.code) {

      throw new Error('invalid_response')

    }

    editorOpen.value = false

    selectedItem.value = null

    successMessage.value =

      `${updated.name} — promjene su spremljene.`

    await loadCatalog()

  } catch (error) {

    if (

      disposed ||

      userId !== authStore.userId

    ) return

    console.error('[ADMIN SHOP SAVE]', error)

    saveError.value = getAdminShopError(error)

  } finally {

    saving.value = false

  }

}


// WATCHERS

watch(typeFilter, () => {

  collectionFilter.value = 'all'

})


watch(

  [

    search,
    typeFilter,
    collectionFilter,
    rarityFilter,
    statusFilter,

  ],

  () => {

    page.value = 1

  }

)


watch(

  () => authStore.userId,

  () => {

    requestVersion++

    catalog.value = null

    editorOpen.value = false
    selectedItem.value = null

    errorMessage.value = ''
    successMessage.value = ''
    saveError.value = ''

    loading.value = false

  },

  { flush: 'sync' }

)


onMounted(loadCatalog)


onBeforeUnmount(() => {

  disposed = true

  requestVersion++

})

</script>


<style scoped>

.shop-manager {
  padding: 22px;
  background: #fffdf6;
  color: #181818;
  border: 2px solid #181818;
  border-radius: 18px;
}


/* HEADER */

.manager-header {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 22px;
}

.manager-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  background: #181818;
  color: #facc15;
  border-radius: 11px;
}

.header-text {
  flex: 1;
  min-width: 0;
}

.header-text h2 {
  font-size: 22px;
  font-weight: 700;
}

.header-text p {
  font-size: 12px;
  color: #71717a;
}


/* STATISTICS */

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 22px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  padding: 13px;
  background: #f8f6ed;
  border: 1px solid #d4d4d4;
  border-radius: 11px;
}

.stat-card span {
  font-size: 11px;
  color: #71717a;
}

.stat-card strong {
  font-size: 24px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.green-text {
  color: #16a34a;
}

.gold-text {
  color: #a16207;
}


/* FILTERS */

.manager-filters {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
  margin-bottom: 15px;
}

.search-field {
  display: flex;
  align-items: center;
  gap: 8px;
  grid-column: 1 / -1;
  padding: 11px;
  background: #fff;
  border: 1px solid #a1a1aa;
  border-radius: 8px;
}

.search-field input {
  width: 100%;
  min-width: 0;
  outline: none;
  font-size: 13px;
}

.search-field:focus-within {
  outline: 2px solid #facc15;
}

.manager-filters select {
  width: 100%;
  min-width: 0;
  padding: 10px;
  background: #fff;
  border: 1px solid #a1a1aa;
  border-radius: 8px;
  color: #181818;
  font-size: 12px;
  appearance: auto;
}

.manager-filters select:disabled {
  opacity: 0.5;
}

.results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: #71717a;
  margin-bottom: 12px;
}

.reset-button {
  text-decoration: underline;
}


/* ITEM LIST */

.admin-item-list {
  display: flex;
  flex-direction: column;
}

.admin-item {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  padding: 13px 0;
  border-bottom: 1px solid #e4e4e7;
}

.item-thumbnail {
  display: grid;
  place-items: center;
  position: relative;
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  background: #181818;
  color: var(--rarity-color);
  border: 2px solid var(--rarity-color);
  border-radius: 10px;
  overflow: hidden;
}

.item-thumbnail img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.item-code {
  display: block;
  font-size: 10px;
  color: #71717a;
  overflow-wrap: anywhere;
}

.item-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 5px;
  font-size: 10px;
  color: #71717a;
}

.rarity-tag {
  border-left: 3px solid;
  padding-left: 5px;
  font-weight: 700;
  text-transform: uppercase;
}

.item-owners {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 42px;
}

.item-owners span {
  font-size: 10px;
  color: #71717a;
}

.item-price {
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.item-status {
  padding: 5px 8px;
  background: #e4e4e7;
  color: #52525b;
  border-radius: 6px;
  font-size: 10px;
  font-weight: 700;
}

.item-status--active {
  background: #dcfce7;
  color: #166534;
}


/* PAGINATION */

.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-top: 18px;
  font-size: 12px;
  font-weight: 600;
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 30px 10px;
  color: #71717a;
  font-size: 13px;
}


/* MOBILE */

@media (max-width: 650px) {

  .shop-manager {
    padding: 14px;
  }

  .stats-grid {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .admin-item {
    flex-wrap: wrap;
    gap: 8px;
  }

  .item-info {
    flex-basis: calc(100% - 64px);
  }

  .item-owners {
    flex-direction: row;
    gap: 5px;
    margin-left: 56px;
  }

  .item-price {
    margin-left: auto;
  }

}

</style>