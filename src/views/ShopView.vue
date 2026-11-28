<template>
  <div class="shop-page">

    <!-- HERO -->

    <section class="shop-hero">

      <div>

        <div class="hero-eyebrow">
          ODOKATIVNO. SHOP
        </div>

        <h1>TRGOVINA<span>.</span></h1>

        <p>
          Nemaš pojma? Barem izgledaš dobro.
        </p>

      </div>

      <router-link
        v-if="shopStore.canPurchase"
        :to="{ name: 'wallet' }"
        class="wallet-card"
      >

        <span class="wallet-label">
          TVOJI O-COINSI
        </span>

        <div class="wallet-amount">

          <span class="wallet-coin">
            O
          </span>

          {{
            walletReady
              ? formatCoins(shopStore.balance)
              : '—'
          }}

        </div>

        <span class="wallet-caption">
          Otvori novčanik
          <v-icon size="14">
            mdi-arrow-top-right
          </v-icon>
        </span>

      </router-link>

      <router-link
        v-else
        :to="{ name: 'login' }"
        class="guest-link"
      >
        Prijavi se
      </router-link>

    </section>


    <!-- SHOP / INVENTORY -->

    <div class="shop-tabs">

      <button
        type="button"
        :class="{ active: activeTab === 'shop' }"
        @click="activeTab = 'shop'"
      >

        <v-icon size="21">
          mdi-storefront-outline
        </v-icon>

        Trgovina

      </button>

      <button
        type="button"
        :class="{
          active: activeTab === 'inventory'
        }"
        @click="activeTab = 'inventory'"
      >

        <v-icon size="21">
          mdi-treasure-chest-outline
        </v-icon>

        Moj inventar

        <span
          v-if="shopStore.canPurchase"
          class="tab-count"
        >
          {{ shopStore.totalOwned }}
        </span>

      </button>

    </div>


    <!-- INVENTORY GUEST -->

    <section
      v-if="
        activeTab === 'inventory' &&
        !shopStore.canPurchase
      "
      class="empty-state"
    >

      <v-icon size="52">
        mdi-lock-outline
      </v-icon>

      <h2>Tvoj osobni inventar</h2>

      <p>
        Prijavi se kako bi pregledao kupljene predmete.
      </p>

      <v-btn
        :to="{ name: 'login' }"
        flat
        class="yellow-button mt-4"
      >
        Prijavi se
      </v-btn>

    </section>


    <template v-else>

      <!-- CATEGORIES -->

      <div class="type-grid">

        <button
          v-for="(type, key) in SHOP_ITEM_TYPES"
          :key="key"
          type="button"
          class="type-button"
          :class="{ active: itemType === key }"
          @click="itemType = key"
        >

          <v-icon
            :icon="type.icon"
            size="30"
          />

          <strong>
            {{ type.label }}
          </strong>

          <span>
            {{ typeCount(key) }} predmeta
          </span>

        </button>

      </div>


      <!-- COLLECTIONS -->

      <div
        v-if="collectionOptions.length"
        class="collections"
      >

        <button
          type="button"
          class="collection-button"
          :class="{
            active: collection === 'all'
          }"
          @click="collection = 'all'"
        >
          Sve kolekcije
        </button>

        <button
          v-for="option in collectionOptions"
          :key="option.key"
          type="button"
          class="collection-button"
          :class="{
            active: collection === option.key
          }"
          @click="collection = option.key"
        >
          {{ option.label }}
        </button>

      </div>


      <!-- FILTERS -->

      <section class="shop-filters">

        <div class="filter-search">

          <v-icon size="20">
            mdi-magnify
          </v-icon>

          <input
            v-model="search"
            placeholder="Pretraži predmete..."
            aria-label="Pretraži predmete"
          >

        </div>

        <select
          v-model="rarityFilter"
          aria-label="Filtriraj po rijetkosti"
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
          v-model="sortBy"
          aria-label="Sortiranje predmeta"
        >

          <option value="default">
            Preporučeno
          </option>

          <option value="price-asc">
            Najniža cijena
          </option>

          <option value="price-desc">
            Najviša cijena
          </option>

          <option value="rarity-desc">
            Najveća rijetkost
          </option>

          <option value="name">
            Naziv A–Z
          </option>

        </select>

      </section>


      <div class="results-bar">

        <span>

          {{ filteredItems.length }}

          od

          {{ typeCount(itemType) }}

          predmeta

        </span>

        <button
          type="button"
          class="reset-button"
          @click="resetFilters"
        >
          Poništi filtere
        </button>

      </div>


      <!-- WALLET ERROR -->

      <v-alert
        v-if="
          shopStore.canPurchase &&
          walletStore.errorMessage
        "
        type="warning"
        variant="tonal"
        class="mb-4"
      >

        Novčanik trenutačno nije dostupan.

        <v-btn
          variant="text"
          size="small"
          @click="refreshShop"
        >
          Osvježi
        </v-btn>

      </v-alert>

      <v-alert
  v-if="
    activeTab === 'inventory' &&

    equipmentStore.errorMessage
  "
  type="warning"
  variant="tonal"
  class="mb-4"
>

  {{ equipmentStore.errorMessage }}

  <v-btn
    variant="text"
    size="small"
    :disabled="equipmentStore.saving"
    @click="equipmentStore.loadEquipment()"
  >
    Pokušaj ponovno
  </v-btn>

</v-alert>

      <!-- LOADING -->

      <div
        v-if="shopStore.loading"
        class="item-grid"
      >

        <v-skeleton-loader
          v-for="n in 6"
          :key="n"
          type="image, heading, text, button"
          class="loading-card"
        />

      </div>


      <!-- ERROR -->

      <div
        v-else-if="shopStore.errorMessage"
        class="empty-state"
      >

        <v-icon size="48" color="error">
          mdi-alert-circle-outline
        </v-icon>

        <h2>Nešto je pošlo po zlu</h2>

        <p>
          {{ shopStore.errorMessage }}
        </p>

        <v-btn
          flat
          class="yellow-button mt-4"
          @click="refreshShop"
        >
          Pokušaj ponovno
        </v-btn>

      </div>


      <!-- EMPTY -->

      <div
        v-else-if="!filteredItems.length"
        class="empty-state"
      >

        <v-icon size="52" color="#71717A">
          {{
            activeTab === 'inventory'

              ? 'mdi-treasure-chest-outline'

              : 'mdi-package-variant-closed'
          }}
        </v-icon>

        <h2>
          {{
            hasFilters

              ? 'Nema rezultata'

              : activeTab === 'inventory'

                ? 'Ovdje još nema predmeta'

                : 'Uskoro stižu novi predmeti!'
          }}
        </h2>

        <p>
          {{
            hasFilters

              ? 'Pokušaj promijeniti filtere.'

              : activeTab === 'inventory'

                ? 'Kupljeni predmeti čekat će te ovdje.'

                : 'Pripremamo nove kolekcije za tebe.'
          }}
        </p>

        <v-btn
          v-if="hasFilters"
          variant="outlined"
          class="mt-4"
          @click="resetFilters"
        >
          Poništi filtere
        </v-btn>

        <v-btn
          v-else-if="activeTab === 'inventory'"
          flat
          class="yellow-button mt-4"
          @click="activeTab = 'shop'"
        >
          Otvori trgovinu
        </v-btn>

      </div>


      <!-- SHOP ITEMS -->

      <div
        v-else
        class="item-grid"
      >

        <ShopItemCard
  v-for="item in filteredItems"
  :key="item.code"
  :item="item"
  :inventory="activeTab === 'inventory'"

  :equipped="
    equipmentStore.isEquipped(item)
  "

  :disabled="
    shopStore.purchasing ||

    !authStore.initialized ||

    (
      activeTab === 'inventory' &&

      (
        equipmentStore.saving ||

        equipmentStore.loading ||

        !equipmentStore.ready
      )
    )
  "

  @purchase="openPurchase"
  @equip="equipItem"
  @unequip="unequipItem"
/>

      </div>

    </template>


    <!-- INFO -->

    <div class="shop-notice">

      <v-icon size="21">
        mdi-information-outline
      </v-icon>

      <p>
        Svi predmeti su kozmetički i ne utječu
        na rezultat igre, vrijeme odgovaranja
        ili poziciju na rang-listi.
      </p>

    </div>


    <!-- PURCHASE DIALOG -->

    <ShopPurchaseDialog
      v-model="purchaseDialog"
      :item="selectedItem"
      :balance="shopStore.balance"
      :wallet-ready="walletReady"
      :loading="shopStore.purchasing"
      :owned="
        !!selectedItem &&
        shopStore.isOwned(selectedItem.code)
      "
      :error-message="shopStore.purchaseError"
      @confirm="confirmPurchase"
    />

    <ShopUnlockDialog
        v-model="unlockDialog"
        :reward="unlockedReward"
        @inventory="openUnlockedInventory"
    />


    <!-- NOTIFICATION -->

    <v-snackbar
      v-model="notification"
      :color="notificationColor"
      :timeout="4500"
      location="bottom"
    >

      {{ notificationMessage }}

      <template #actions>

        <v-btn
          variant="text"
          @click="notification = false"
        >
          Zatvori
        </v-btn>

      </template>

    </v-snackbar>

  </div>
</template>


<script setup>

import {

  ref,
  computed,
  watch,
  onMounted,

} from 'vue'

import {
  useRouter,
  useRoute,
} from 'vue-router'

import { useAuthStore } from '@/stores/authStore'
import { useWalletStore } from '@/stores/walletStore'
import { useShopStore } from '@/stores/shopStore'

import ShopItemCard
  from '@/components/shop/ShopItemCard.vue'

import ShopPurchaseDialog
  from '@/components/shop/ShopPurchaseDialog.vue'

  import ShopUnlockDialog
  from '@/components/shop/ShopUnlockDialog.vue'

import { unlockRewardSound }
  from '@/services/rewardSoundService'

  import { useEquipmentStore }
  from '@/stores/equipmentStore'

import { getEquipmentError }
  from '@/services/equipmentService'

import {

  SHOP_ITEM_TYPES,
  SHOP_COLLECTIONS,
  SHOP_RARITIES,
  getShopRarity,

} from '@/utils/shopConfig'


const router = useRouter()
const route = useRoute()

const authStore = useAuthStore()
const walletStore = useWalletStore()
const shopStore = useShopStore()
const equipmentStore = useEquipmentStore()


// FILTER STATE

const activeTab = ref(

  route.query.tab === 'inventory'

    ? 'inventory'

    : 'shop'

)

const itemType = ref('avatar')
const collection = ref('all')
const rarityFilter = ref('all')

const search = ref('')
const sortBy = ref('default')


// PURCHASE STATE

const purchaseDialog = ref(false)
const selectedItem = ref(null)
const unlockDialog = ref(false)
const unlockedReward = ref(null)

const notification = ref(false)
const notificationMessage = ref('')
const notificationColor = ref('success')


// WALLET

const walletReady = computed(() =>

  shopStore.canPurchase &&
  walletStore.isReady &&
  !walletStore.errorMessage

)


// ITEMS

const currentItems = computed(() =>

  activeTab.value === 'inventory'

    ? shopStore.inventory

    : shopStore.catalog

)


const collectionOptions = computed(() =>

  Object.entries(

    SHOP_COLLECTIONS[itemType.value] || {}

  ).map(([key, label]) => ({
    key,
    label,
  }))

)


const hasFilters = computed(() =>

  collection.value !== 'all' ||

  rarityFilter.value !== 'all' ||

  !!search.value.trim()

)


const filteredItems = computed(() => {

  const query = search.value
    .trim()
    .toLocaleLowerCase('hr-HR')

  const items = currentItems.value.filter(item => {

    if (item.itemType !== itemType.value) {
      return false
    }

    if (

      collection.value !== 'all' &&

      item.collectionKey !== collection.value

    ) {
      return false
    }

    if (

      rarityFilter.value !== 'all' &&

      item.rarity !== rarityFilter.value

    ) {
      return false
    }

    if (query) {

      const text = [

        item.name,
        item.description,
        item.collectionKey,
        item.rarity,

      ].filter(Boolean)
        .join(' ')
        .toLocaleLowerCase('hr-HR')

      if (!text.includes(query)) {

        return false

      }

    }

    return true

  })


  const rank = item =>

    getShopRarity(item.rarity)?.rank || 0


  return [...items].sort((a, b) => {

    switch (sortBy.value) {

      case 'price-asc':

        return a.price - b.price

      case 'price-desc':

        return b.price - a.price

      case 'rarity-desc':

        return rank(b) - rank(a)

      case 'name':

        return a.name.localeCompare(
          b.name,
          'hr-HR'
        )

      default:

        return (

          Number(!!b.isFeatured) -
          Number(!!a.isFeatured)

        ) || (

          (a.sortOrder || 0) -
          (b.sortOrder || 0)

        )

    }

  })

})


// HELPERS

function typeCount(type) {

  return currentItems.value.filter(

    item => item.itemType === type

  ).length

}


function formatCoins(value) {

  return Number(value || 0)
    .toLocaleString('hr-HR')

}


function resetFilters() {

  collection.value = 'all'
  rarityFilter.value = 'all'

  search.value = ''
  sortBy.value = 'default'

}


function notify(message, color = 'success') {

  notificationMessage.value = message
  notificationColor.value = color
  notification.value = true

}


// REFRESH

async function refreshShop() {

  await Promise.allSettled([

    shopStore.loadShop(),

    shopStore.canPurchase

      ? walletStore.refresh()

      : Promise.resolve(null),

    shopStore.canPurchase

      ? equipmentStore.loadEquipment()

      : Promise.resolve(null),

  ])

}


// PURCHASE

function openPurchase(item) {

  if (!authStore.initialized) return

  if (!shopStore.canPurchase) {

    router.push({
      name: 'login',
    })

    return

  }

  if (

    shopStore.purchasing ||
    shopStore.isOwned(item.code)

  ) return

  shopStore.clearPurchaseError()

  selectedItem.value = { ...item }

  purchaseDialog.value = true

}


async function confirmPurchase() {

  const item = selectedItem.value

  if (

    !item ||
    shopStore.purchasing ||
    !shopStore.canPurchase ||
    !walletReady.value ||
    shopStore.isOwned(item.code) ||
    shopStore.balance < item.price

  ) return


  // Aktiviramo audio tijekom korisnikova klika.
  // Ne čekamo završetak audija prije kupovine.

  unlockRewardSound().catch(error => {

    console.warn('[SHOP AUDIO]', error)

  })


  const currentUser = authStore.userId


  // SERVER PURCHASE

  const result = await shopStore.purchase(item)


  if (

    currentUser !== authStore.userId ||

    !shopStore.canPurchase

  ) return


  // SUCCESS

  if (result.success) {

    unlockedReward.value = {

      ...item,

      ...result,

      owned: true,

    }

    purchaseDialog.value = false

    selectedItem.value = null

    unlockDialog.value = true

    return

  }


  // PURCHASE ERRORS

  if (

    result.status === 'price_changed' ||

    result.status === 'item_unavailable' ||

    result.status === 'already_owned'

  ) {

    purchaseDialog.value = false

    selectedItem.value = null

    notify(

      shopStore.purchaseError,

      'warning'

    )

  }

}

function openUnlockedInventory() {

  const purchasedType =
    unlockedReward.value?.itemType

  unlockDialog.value = false

  activeTab.value = 'inventory'

  resetFilters()

  if (purchasedType) {

    itemType.value = purchasedType

  }

}

async function equipItem(item) {

  if (

    !equipmentStore.ready ||

    equipmentStore.saving ||

    equipmentStore.loading

  ) return


  const userId = authStore.userId

  try {

    const success =
      await equipmentStore.equipItem(item)

    if (

      !success ||

      userId !== authStore.userId ||

      !shopStore.canPurchase

    ) return


    notify(

      `${item.name} je opremljen!`

    )

  } catch (error) {

    if (userId !== authStore.userId) return

    notify(

      getEquipmentError(error),

      'error'

    )

  }

}


async function unequipItem(item) {

  if (

    !equipmentStore.ready ||

    equipmentStore.saving ||

    equipmentStore.loading ||

    !equipmentStore.isEquipped(item)

  ) return


  const userId = authStore.userId

  try {

    const success =

      await equipmentStore.unequipItem(
        item.itemType
      )


    if (

      !success ||

      userId !== authStore.userId ||

      !shopStore.canPurchase

    ) return


    notify(

      `${item.name} više nije opremljen.`

    )

  } catch (error) {

    if (userId !== authStore.userId) return

    notify(

      getEquipmentError(error),

      'error'

    )

  }

}

// WATCHERS

watch(itemType, () => {

  collection.value = 'all'

})

watch(

  () => route.query.tab,

  tab => {

    if (tab === 'inventory') {

      activeTab.value = 'inventory'

    } else {

      activeTab.value = 'shop'

    }

  }

)


watch(activeTab, () => {

  resetFilters()

})


watch(

  () => [

    authStore.userId,
    shopStore.canPurchase,

  ].join('|'),

  () => {

    purchaseDialog.value = false
    selectedItem.value = null

    notification.value = false

    unlockDialog.value = false
    unlockedReward.value = null

    if (shopStore.canPurchase) {

      walletStore.refresh()

    }

  }

)


// INITIAL LOAD

onMounted(() => {

  refreshShop()

})

</script>


<style scoped>

.shop-page {
  max-width: 1180px;
  margin: 0 auto;
  padding: 28px 20px 48px;
  color: #181818;
}


/* HERO */

.shop-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;

  background: #181818;
  color: #fffdf6;

  padding: 30px;

  border-radius: 22px;
  margin-bottom: 26px;
}


.hero-eyebrow {
  color: #facc15;

  font-size: 11px;
  font-weight: 700;
  letter-spacing: 2px;
}


.shop-hero h1 {
  font-size: clamp(34px, 6vw, 58px);
  font-weight: 700;
  letter-spacing: -2px;
  line-height: 1.1;
  margin: 9px 0;
}


.shop-hero h1 span {
  color: #facc15;
}


.shop-hero p {
  color: #d4d4d8;
  font-size: 14px;
}


.wallet-card {
  display: flex;
  flex-direction: column;
  gap: 6px;

  min-width: 190px;
  padding: 18px;

  background: #facc15;
  color: #181818;

  border: 2px solid #facc15;
  border-radius: 14px;

  text-decoration: none;
}


.wallet-label {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.1px;
}


.wallet-amount {
  display: flex;
  align-items: center;
  gap: 10px;

  font-size: 32px;
  font-weight: 700;
  line-height: 1.2;
}


.wallet-coin {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  width: 30px;
  height: 30px;

  border-radius: 50%;
  border: 3px solid #181818;

  font-size: 18px;
}


.wallet-caption {
  font-size: 11px;
  font-weight: 500;
}


.guest-link {
  background: #facc15;
  color: #181818;

  padding: 10px 20px;

  font-weight: 700;
  text-decoration: none;
  border-radius: 9px;
}


/* MAIN TABS */

.shop-tabs {
  display: flex;
  gap: 8px;

  padding: 5px;

  border: 2px solid #181818;
  border-radius: 14px;

  background: #fffdf6;

  margin-bottom: 24px;
}


.shop-tabs button {
  flex: 1;

  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  border-radius: 9px;
  padding: 13px 10px;

  font-size: 15px;
  font-weight: 700;
}


.shop-tabs button.active {
  background: #181818;
  color: #facc15;
}


.tab-count {
  background: #facc15;
  color: #181818;
  border-radius: 20px;

  padding: 2px 7px;
  font-size: 11px;
}


/* ITEM TYPES */

.type-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;

  margin-bottom: 20px;
}


.type-button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;

  background: #fffdf6;
  color: #181818;

  border: 2px solid #181818;
  border-radius: 14px;

  padding: 18px 10px;

  transition: background 150ms ease;
}


.type-button.active {
  background: #facc15;
  box-shadow: 0 3px 0 #181818;
}


.type-button strong {
  font-size: 16px;
}


.type-button span {
  font-size: 11px;
  color: #52525b;
}


/* COLLECTIONS */

.collections {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  margin-bottom: 20px;
}


.collection-button {
  padding: 8px 14px;

  background: #fffdf6;
  color: #181818;

  border: 1px solid #181818;
  border-radius: 50px;

  font-size: 12px;
  font-weight: 600;
}


.collection-button.active {
  background: #181818;
  color: #facc15;
}


/* FILTERS */

.shop-filters {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 12px;

  margin-bottom: 16px;
}


.filter-search {
  display: flex;
  align-items: center;
  gap: 10px;

  background: #fffdf6;

  border: 1px solid #a1a1aa;
  border-radius: 10px;

  padding: 11px 13px;
}


.filter-search input {
  min-width: 0;
  width: 100%;

  color: #181818;
  font-size: 14px;

  outline: none;
}


.filter-search:focus-within {
  border-color: #181818;
  box-shadow: 0 0 0 1px #181818;
}


.shop-filters select {
  width: 100%;
  min-width: 0;

  padding: 10px 12px;

  background: #fffdf6;
  color: #181818;

  border: 1px solid #a1a1aa;
  border-radius: 10px;

  font-size: 13px;

  appearance: auto;
}


.results-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  color: #71717a;
  font-size: 12px;

  margin-bottom: 16px;
}


.reset-button {
  text-decoration: underline;
  font-weight: 600;
}


/* ITEM GRID */

.item-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}


.loading-card {
  border-radius: 16px;
  background: #fffdf6;
}


/* EMPTY AND ERROR */

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;

  text-align: center;
  padding: 46px 20px;

  background: #fffdf6;

  border: 2px dashed #d4d4d8;
  border-radius: 18px;
}


.empty-state h2 {
  margin-top: 16px;
  font-size: 22px;
}


.empty-state p {
  margin-top: 8px;

  max-width: 340px;

  font-size: 14px;
  color: #71717a;
}


.yellow-button {
  background: #facc15 !important;
  color: #181818 !important;

  border: 2px solid #181818;
  border-radius: 9px;

  font-weight: 700;
  letter-spacing: 0;
}


/* FOOTNOTE */

.shop-notice {
  display: flex;
  align-items: flex-start;
  gap: 12px;

  margin-top: 30px;
  padding: 16px;

  color: #52525b;
  background: #eeece3;

  border-radius: 12px;
}


.shop-notice p {
  font-size: 12px;
  line-height: 1.6;
}


/* RESPONSIVE */

@media (max-width: 1000px) {

  .item-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

}


@media (max-width: 700px) {

  .shop-page {
    padding: 16px 14px 30px;
  }

  .shop-hero {
    flex-direction: column;
    align-items: flex-start;
    padding: 22px;
    gap: 18px;
  }

  .wallet-card {
    width: 100%;
  }

  .type-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .type-button {
    padding: 13px 8px;
  }

  .shop-filters {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }

  .filter-search {
    grid-column: 1 / -1;
  }

  .item-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .shop-tabs button {
    font-size: 13px;
    gap: 5px;
  }

}


@media (prefers-reduced-motion: reduce) {

  .type-button {
    transition: none;
  }

}

</style>