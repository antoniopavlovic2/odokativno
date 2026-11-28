import { defineStore } from 'pinia'

import {
  ref,
  computed,
  watch,
} from 'vue'

import { useAuthStore }
  from '@/stores/authStore'

import {

  getMyEquipment,
  setMyEquipment,

} from '@/services/equipmentService'


function emptyEquipment() {

  return {

    avatar: null,

    banner: null,

    frame: null,

    title: null,

  }

}


export const useEquipmentStore = defineStore(
  'equipment',

  () => {

    const authStore = useAuthStore()


    // STATE

    const equipment = ref(emptyEquipment())

    const loading = ref(false)

    const saving = ref(false)

    const ready = ref(false)

    const errorMessage = ref('')

    let requestVersion = 0


    // AUTH

    const canLoad = computed(() =>

      Boolean(

        authStore.initialized &&

        authStore.isAuthenticated &&

        authStore.user &&

        authStore.user.is_anonymous !== true &&

        !authStore.isRecovery

      )

    )


    const identity = computed(() => [

      authStore.userId || '',

      canLoad.value,

    ].join('|'))


    // GETTERS

    const avatar = computed(
      () => equipment.value.avatar
    )

    const banner = computed(
      () => equipment.value.banner
    )

    const frame = computed(
      () => equipment.value.frame
    )

    const title = computed(
      () => equipment.value.title
    )


    function isEquipped(item) {

      if (!item) return false

      return (

        equipment.value[item.itemType]?.code

        === item.code

      )

    }


    // LOAD EQUIPMENT

    async function loadEquipment() {

      if (!canLoad.value) return false

      const version = ++requestVersion

      const currentIdentity = identity.value

      loading.value = true

      errorMessage.value = ''

      try {

        const data = await getMyEquipment()

        if (

          version !== requestVersion ||

          currentIdentity !== identity.value

        ) return false


        equipment.value = {

          ...emptyEquipment(),

          ...(data || {}),

        }

        ready.value = !!data


        if (!data) {

          errorMessage.value =
            'Prvo dovrši svoj korisnički profil.'

        }

        return ready.value

      } catch (error) {

        if (

          version !== requestVersion ||

          currentIdentity !== identity.value

        ) return false

        console.error(
          '[EQUIPMENT]',
          error
        )

        ready.value = false

        errorMessage.value =
          'Izgled profila nije moguće učitati.'

        return false

      } finally {

        if (version === requestVersion) {

          loading.value = false

        }

      }

    }


    // CHANGE EQUIPMENT

    async function changeEquipment(
      itemType,
      itemCode = null
    ) {

      if (!canLoad.value) {

        throw new Error(
          'authentication_required'
        )

      }

      if (saving.value) {

        throw new Error('busy')

      }


      const currentIdentity = identity.value

      saving.value = true

      errorMessage.value = ''

      try {

        const data = await setMyEquipment(

          itemType,

          itemCode

        )


        if (currentIdentity !== identity.value) {

          return false

        }


        if (!data) {

          throw new Error(
            'invalid_response'
          )

        }


        // Invalidate older load requests.

        requestVersion++

        loading.value = false


        equipment.value = {

          ...emptyEquipment(),

          ...data,

        }

        ready.value = true

        return true

      } catch (error) {

        if (currentIdentity !== identity.value) {

          return false

        }

        await loadEquipment()

        throw error

      } finally {

        saving.value = false

      }

    }


    // EQUIP

    function equipItem(item) {

      return changeEquipment(

        item.itemType,

        item.code

      )

    }


    // UNEQUIP

    function unequipItem(itemType) {

      return changeEquipment(

        itemType,

        null

      )

    }


    // AUTH RESET

    watch(

      identity,

      () => {

        requestVersion++

        equipment.value = emptyEquipment()

        ready.value = false

        loading.value = false

        errorMessage.value = ''


        if (canLoad.value) {

          loadEquipment()

        }

      },

      {

        immediate: true,

        flush: 'sync',

      }

    )


    return {

      equipment,

      avatar,
      banner,
      frame,
      title,

      ready,
      loading,
      saving,
      errorMessage,

      canLoad,

      isEquipped,
      loadEquipment,

      equipItem,
      unequipItem,

    }

  }

)