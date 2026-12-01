<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'
import { useUserNotificationStore } from '@/stores/useUserNotificationStore'
import { useI18n } from 'vue-i18n'

const globalStore = useGlobalStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()
const userNotificationStore = useUserNotificationStore()
const { t } = useI18n()

const emit = defineEmits(['updateDialogHeight'])

let unsubscribes

onMounted(() => {
  const globalActionUnsubscribe = globalStore.$onAction(
    ({ name, args }) => {
      if (name === 'loadSpace') {
        state.isAsked = false
      }
    }
  )
  unsubscribes = () => {
    globalActionUnsubscribe()
  }
})
onBeforeUnmount(() => {
  unsubscribes()
})

const state = reactive({
  error: {
    userNeedsToSignUpOrIn: false
  },
  isAsked: false
})

const showInExplore = computed(() => userStore.showInExplore)
const currentUserIsSignedIn = computed(() => userStore.getUserIsSignedIn)
const isSpaceMember = computed(() => userStore.getUserIsSpaceMember)
const isVisible = computed(() => {
  return !isSpaceMember.value && !showInExplore.value
})

const askToAddToExplore = () => {
  if (state.isAsked) { return }
  if (!currentUserIsSignedIn.value) {
    state.error.userNeedsToSignUpOrIn = true
    return
  }
  userNotificationStore.addAskToAddToExplore()
  state.isAsked = true
  emit('updateDialogHeight')
}
const triggerSignUpOrInIsVisible = () => {
  globalStore.closeAllDialogs()
  globalStore.triggerSignUpOrInIsVisible()
}
</script>

<template lang="pug">
.button-wrap.ask-to-add-to-explore(v-if="isVisible")
  template(v-if="!state.isAsked")
    button(@click.left.prevent="askToAddToExplore" @keydown.stop.enter="askToAddToExplore")
      img.icon.sunglasses(src="@/assets/sunglasses.svg")
      span {{ t('askToAddToExplore.action') }}
    template(v-if="state.error.userNeedsToSignUpOrIn")
      p
        span.badge.info {{ t('auth.signUpOrIn') }}
        span {{ t('askToAddToExplore.prompt') }}
      button(@click.left="triggerSignUpOrInIsVisible") {{ t('auth.signUpOrIn') }}

  template(v-else)
    .badge.success {{ t('askToAddToExplore.success') }}
</template>

<style lang="stylus">
.ask-to-add-to-explore
  .icon.add
    margin-right 4px
  .badge
    display inline-block !important
</style>
