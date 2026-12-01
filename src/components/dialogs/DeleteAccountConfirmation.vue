<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useApiStore } from '@/stores/useApiStore'
import { useUserStore } from '@/stores/useUserStore'
import { useGlobalStore } from '@/stores/useGlobalStore'
import Loader from '@/components/Loader.vue'
import cache from '@/cache.js'
import utils from '@/utils.js'

const globalStore = useGlobalStore()
const apiStore = useApiStore()
const userStore = useUserStore()
const { t } = useI18n()

const dialogElement = ref(null)

onMounted(() => {
  window.addEventListener('resize', updateDialogHeight)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateDialogHeight)
})

const emit = defineEmits(['toggleUserBillingSettingsIsVisible'])

const props = defineProps({
  visible: Boolean
})
const state = reactive({
  dialogHeight: null,
  deleteUserConfirmation: '',
  loading: {
    deleteUserPermanent: false
  }
})

watch(() => props.visible, (value, prevValue) => {
  if (value) {
    updateDialogHeight()
  }
})

const isSignedIn = computed(() => userStore.getUserIsSignedIn)
const isUpgraded = computed(() => userStore.isUpgraded)

const updateDialogHeight = async () => {
  if (!props.visible) { return }
  await nextTick()
  const element = dialogElement.value
  state.dialogHeight = utils.elementHeight(element)
}

const toggleUserBillingSettingsIsVisible = () => {
  emit('toggleUserBillingSettingsIsVisible')
}

// delete user

const deleteUserPermanentIsConfirmed = computed(() => state.deleteUserConfirmation.toLowerCase() === 'permanently delete account')
const deleteUserPermanent = async () => {
  if (!deleteUserPermanentIsConfirmed.value) { return }
  try {
    state.loading.deleteUserPermanent = true
    await apiStore.deleteUserPermanent()
    await cache.removeAll()
    // clear history wipe state from vue-router
    window.history.replaceState({}, 'Kinopio', '/')
    location.reload()
  } catch (error) {
    console.error('🚒 deleteUserPermanent')
  } finally {
    state.loading.deleteUserPermanent = false
  }
}
const cancel = () => {
  globalStore.triggerCloseChildDialogs()
}
</script>

<template lang="pug">
dialog.delete-all-confirmation.narrow(v-if="props.visible" :open="props.visible" @click.left.stop ref="dialogElement" :style="{'max-height': state.dialogHeight + 'px'}")
  section.title-section
    p {{ t('deleteAccount.title') }}
  section
    section.subsection(v-if="isUpgraded")
      span {{ t('deleteAccount.cancelPaidSubscription') }}
      .row.billing-cancel
        button(@click.left.stop="toggleUserBillingSettingsIsVisible")
          span {{ t('deleteAccount.billing') }}
    section.subsection.danger
      p(v-if="isSignedIn") {{ t('deleteAccount.signedInConfirmation') }}
      p(v-else) {{ t('deleteAccount.signedOutConfirmation') }}
    section.subsection.danger
      p {{ t('deleteAccount.confirmationInstruction') }}
      p
        input(type="text" v-model="state.deleteUserConfirmation" :placeholder="t('deleteAccount.confirmationPlaceholder')")
    .row
      .segmented-buttons
        button(@click.left="cancel")
          img.icon.cancel(src="@/assets/add.svg")
          span {{ t('common.cancel') }}
        button.danger(@click.left="deleteUserPermanent" :disabled="!deleteUserPermanentIsConfirmed" class="{disabled: !deleteUserPermanentIsConfirmed}")
          img.icon(src="@/assets/remove.svg")
          span {{ t('deleteAccount.deleteAll') }}
          Loader(:visible="state.loading.deleteUserPermanent")
</template>

<style lang="stylus">
dialog.delete-all-confirmation
  overflow auto
  .billing-cancel
    margin-top 2px
    padding-bottom 2px
  .subsection.danger
    background-color var(--danger-background)
</style>
