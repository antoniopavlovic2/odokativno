import {

  ref,
  computed,
  watch,
  provide,
  inject,
  onMounted,
  onBeforeUnmount,

} from 'vue'

import { getPublicPlayerAppearances }

  from '@/services/equipmentService'


const APPEARANCE_KEY = Symbol(
  'player-appearances'
)


export function normalizeUsername(username) {

  return typeof username === 'string'

    ? username.trim().toLowerCase()

    : ''

}


export function usePlayerAppearances(getPlayers) {

  const appearances = ref({})

  const loading = ref(false)

  const errorMessage = ref('')

  let version = 0

  let timer = null


  const usernames = computed(() => {

    return [...new Set(

      (getPlayers() || [])

        .map(player =>

          normalizeUsername(

            typeof player === 'string'

              ? player

              : player?.username

          )

        )

        .filter(Boolean)

    )].sort()

  })


  const requestKey = computed(() =>

    JSON.stringify(usernames.value)

  )


  function appearanceFor(username) {

    const key = normalizeUsername(username)

    return Object.prototype.hasOwnProperty.call(

      appearances.value,

      key

    )

      ? appearances.value[key]

      : null

  }


  async function refresh() {

    const request = ++version

    const names = [...usernames.value]

    errorMessage.value = ''


    if (!names.length) {

      appearances.value = {}

      loading.value = false

      return

    }


    loading.value = true

    try {

      const data =

        await getPublicPlayerAppearances(names)


      if (request !== version) return


      appearances.value = data

    } catch (error) {

      if (request !== version) return

      console.warn(

        '[PLAYER APPEARANCES]',

        error

      )

      errorMessage.value =

        'Izgled igrača nije moguće osvježiti.'

    } finally {

      if (request === version) {

        loading.value = false

      }

    }

  }


  watch(

    requestKey,

    () => {

      appearances.value = {}

      refresh()

    },

    { immediate: true }

  )


  onMounted(() => {

    timer = window.setInterval(() => {

      if (

        document.visibilityState === 'visible' &&

        !loading.value

      ) {

        refresh()

      }

    }, 30000)

  })


  onBeforeUnmount(() => {

    version++

    if (timer !== null) {

      window.clearInterval(timer)

    }

  })


  return {

    appearances,

    appearanceFor,

    loading,

    errorMessage,

    refresh,

  }

}


// PROVIDE APPEARANCES TO CHILDREN

export function providePlayerAppearances(
  getPlayers
) {

  const state = usePlayerAppearances(
    getPlayers
  )

  provide(APPEARANCE_KEY, state)

  return state

}


// READ APPEARANCES WITHOUT EXTRA RPC CALLS

export function injectPlayerAppearances() {

  return inject(APPEARANCE_KEY, {

    appearanceFor: () => null,

  })

}