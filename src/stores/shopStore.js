import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

import { useAuthStore } from '@/stores/authStore'
import { useWalletStore } from '@/stores/walletStore'

import {
  getShopCatalog,
  getMyInventory,
  purchaseShopItem,
} from '@/services/shopService'

import {
  getPurchaseMessage,
} from '@/utils/shopConfig'


export const useShopStore = defineStore('shop', () => {

  const authStore = useAuthStore()
  const walletStore = useWalletStore()


  // STATE

  const catalog = ref([])
  const inventory = ref([])

  const loading = ref(false)
  const purchasing = ref(false)

  const errorMessage = ref('')
  const purchaseError = ref('')

  const lastPurchase = ref(null)

  let requestVersion = 0


  // AUTH

const canPurchase = computed(() => {

  return Boolean(

    authStore.initialized &&

    authStore.isAuthenticated &&

    authStore.user &&

    authStore.user.is_anonymous !== true &&

    !authStore.isRecovery

  )

})


  const identity = computed(() => [

    authStore.initialized,
    authStore.userId || '',
    canPurchase.value,

  ].join('|'))


  // GETTERS

  const totalItems = computed(
    () => catalog.value.length
  )

  const totalOwned = computed(
    () => inventory.value.length
  )

  const balance = computed(
    () => walletStore.balance || 0
  )

  const ownedCodes = computed(() =>

    new Set(
      inventory.value.map(item => item.code)
    )

  )


  function isOwned(itemCode) {

    return (

      ownedCodes.value.has(itemCode) ||

      catalog.value.some(item =>

        item.code === itemCode &&
        item.owned === true

      )

    )

  }


  // LOAD SHOP

  async function loadShop() {

    const version = ++requestVersion
    const currentIdentity = identity.value

    loading.value = true
    errorMessage.value = ''

    try {

      const [catalogData, inventoryData] =
        await Promise.all([

          getShopCatalog(),

          canPurchase.value
            ? getMyInventory()
            : Promise.resolve(null),

        ])

      if (

        version !== requestVersion ||
        currentIdentity !== identity.value

      ) return false


      catalog.value = catalogData.items

      inventory.value =
        inventoryData?.items || []

      return true

    } catch (error) {

      if (version !== requestVersion) {
        return false
      }

      console.error('[SHOP]', error)

      errorMessage.value =
        'Trgovinu trenutačno nije moguće učitati.'

      return false

    } finally {

      if (version === requestVersion) {

        loading.value = false

      }

    }

  }


  // PURCHASE

  async function purchase(item) {

    if (purchasing.value) {

      return {
        success: false,
        status: 'busy',
      }

    }

    purchaseError.value = ''
    lastPurchase.value = null

    if (!canPurchase.value) {

      purchaseError.value =
        getPurchaseMessage('authentication_required')

      return {
        success: false,
        status: 'authentication_required',
      }

    }

    if (!item || !item.code) {

      purchaseError.value =
        getPurchaseMessage('item_not_found')

      return {
        success: false,
        status: 'item_not_found',
      }

    }

    if (isOwned(item.code)) {

      purchaseError.value =
        getPurchaseMessage('already_owned')

      return {
        success: false,
        status: 'already_owned',
      }

    }


    const currentIdentity = identity.value

    purchasing.value = true

    try {

      const result = await purchaseShopItem(

        item.code,
        item.price

      )

      if (currentIdentity !== identity.value) {

        return {
          success: false,
          status: 'session_changed',
        }

      }

      if (!result.success) {

        purchaseError.value =
          getPurchaseMessage(result.status)

        await Promise.allSettled([

          loadShop(),
          walletStore.refresh(),

        ])

        return result

      }


      // Kupovina je potvrđena na serveru.
      // Nikada ručno ne oduzimamo coinse.

      lastPurchase.value = result

      catalog.value = catalog.value.map(entry =>

        entry.code === item.code

          ? {
              ...entry,
              owned: true,
            }

          : entry

      )

      await Promise.allSettled([

        loadShop(),
        walletStore.refresh(),

      ])

      return result

    } catch (error) {

      console.error('[SHOP PURCHASE]', error)

      if (currentIdentity === identity.value) {

        purchaseError.value =

          'Rezultat kupovine nije potvrđen. ' +
          'Provjeri inventar i stanje novčanika ' +
          'prije ponovnog pokušaja.'

        await Promise.allSettled([

          loadShop(),
          walletStore.refresh(),

        ])

      }

      return {
        success: false,
        status: 'request_failed',
      }

    } finally {

      purchasing.value = false

    }

  }


  function clearPurchaseError() {

    purchaseError.value = ''

  }


  // RESET AFTER AUTH CHANGE

  watch(identity, () => {

    requestVersion++

    catalog.value = []
    inventory.value = []

    lastPurchase.value = null

    errorMessage.value = ''
    purchaseError.value = ''

    loading.value = false

    loadShop()

  }, {
    flush: 'sync',
  })


  return {

    catalog,
    inventory,

    loading,
    purchasing,

    errorMessage,
    purchaseError,
    lastPurchase,

    canPurchase,
    balance,

    totalItems,
    totalOwned,

    isOwned,
    loadShop,
    purchase,
    clearPurchaseError,

  }

})