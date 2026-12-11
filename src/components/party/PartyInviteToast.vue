<template>

  <Transition name="invite-drop">

    <div
      v-if="invite"
      class="invite-toast"
      role="alertdialog"
      aria-live="assertive"
      :aria-label="'Poziv u party od ' + invite.hostUsername"
    >

      <div class="invite-icon">

        <v-icon size="20">
          mdi-account-group-outline
        </v-icon>

      </div>

      <div class="invite-body">

        <strong class="invite-title">
          {{ invite.hostUsername }} te poziva u party
        </strong>

        <span class="invite-meta">
          Kod sobe
          <b>{{ invite.code }}</b>
          · {{ invite.questionCount }} pitanja
        </span>

        <p
          v-if="errorMessage"
          class="invite-error"
        >
          {{ errorMessage }}
        </p>

      </div>

      <div class="invite-actions">

        <v-btn
          size="small"
          color="#facc15"
          elevation="0"
          class="invite-button accept"
          :loading="busy === 'accept'"
          :disabled="Boolean(busy)"
          @click="accept"
        >
          Prihvati
        </v-btn>

        <v-btn
          size="small"
          variant="text"
          class="invite-button decline"
          :disabled="Boolean(busy)"
          @click="decline"
        >
          Odbij
        </v-btn>

      </div>

      <span
        v-if="partyInviteStore.invites.length > 1"
        class="invite-more"
      >
        +{{ partyInviteStore.invites.length - 1 }}
      </span>

    </div>

  </Transition>

</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

import { usePartyInviteStore }
  from '@/stores/partyInviteStore'

const router = useRouter()

const partyInviteStore = usePartyInviteStore()

const busy = ref('')
const errorMessage = ref('')

const invite = computed(() =>
  partyInviteStore.current
)

// =====================================
// ODGOVOR NA POZIV
// =====================================

async function accept() {

  if (!invite.value || busy.value) return

  busy.value = 'accept'
  errorMessage.value = ''

  try {

    const result = await partyInviteStore.respond(
      invite.value.id,
      true
    )

    if (result?.status === 'accepted') {

      await router.push({
        name: 'party-room',
        params: { code: result.code },
      })
    }

  } catch (error) {

    errorMessage.value =
      error.message || 'Poziv nije moguće prihvatiti.'

  } finally {

    busy.value = ''
  }
}

async function decline() {

  if (!invite.value || busy.value) return

  busy.value = 'decline'
  errorMessage.value = ''

  try {

    await partyInviteStore.respond(
      invite.value.id,
      false
    )

  } catch (error) {

    errorMessage.value =
      error.message || 'Poziv nije moguće odbiti.'

  } finally {

    busy.value = ''
  }
}
</script>

<style scoped>
.invite-toast {
  position: fixed;

  top: 16px;
  left: 50%;
  transform: translateX(-50%);

  z-index: 2600;

  display: flex;
  align-items: center;
  gap: 12px;

  width: min(560px, calc(100vw - 24px));

  background: #181818;
  color: #fffdf6;

  border: 1px solid #3a3a3a;
  border-radius: 14px;

  padding: 14px 16px;

  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.35);
}

.invite-icon {
  display: inline-grid;
  place-items: center;

  width: 40px;
  height: 40px;
  flex-shrink: 0;

  background: #facc15;
  color: #181818;
  border-radius: 12px;
}

.invite-body {
  flex: 1;
  min-width: 0;

  display: flex;
  flex-direction: column;
  gap: 3px;
}

.invite-title {
  font-size: 14px;
  overflow-wrap: anywhere;
}

.invite-meta {
  color: #b9b6ac;
  font-size: 12px;
}

.invite-meta b {
  color: #facc15;
  letter-spacing: 1px;
}

.invite-error {
  margin: 2px 0 0;
  color: #f87171;
  font-size: 11px;
}

.invite-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.invite-button {
  text-transform: none;
  letter-spacing: 0;
  font-size: 12px;
  font-weight: 700;
  border-radius: 8px;
}

.invite-button.accept {
  color: #181818 !important;
}

.invite-button.decline {
  color: #d4d4d4 !important;
}

.invite-more {
  position: absolute;
  top: -6px;
  right: -6px;

  display: inline-grid;
  place-items: center;

  min-width: 22px;
  height: 22px;

  background: #facc15;
  color: #181818;

  border-radius: 20px;

  font-size: 11px;
  font-weight: 700;
}

/* ANIMACIJA */

.invite-drop-enter-active,
.invite-drop-leave-active {
  transition:
    opacity 220ms ease,
    transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
}

.invite-drop-enter-from,
.invite-drop-leave-to {
  opacity: 0;
  transform: translate(-50%, -18px);
}

@media (max-width: 599px) {
  .invite-toast {
    top: 10px;
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px;
  }

  .invite-actions {
    width: 100%;
    justify-content: flex-end;
  }
}

@media (prefers-reduced-motion: reduce) {
  .invite-drop-enter-active,
  .invite-drop-leave-active {
    transition: none;
  }
}

/* PARTY 2.0 */
.invite-toast { border: 2px solid #facc15; box-shadow: 0 4px 0 #d4a72c, 0 18px 48px rgba(0, 0, 0, .35); }
.invite-icon { border: 1px solid #facc15; }
@media (max-width: 599px) { .invite-actions { justify-content: stretch; } .invite-actions .invite-button { flex: 1; min-height: 38px; } }
</style>
