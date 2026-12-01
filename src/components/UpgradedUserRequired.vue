<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'
import { useI18n } from 'vue-i18n'

const globalStore = useGlobalStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()
const { t } = useI18n()

const props = defineProps({
  message: String
})

const currentUserIsSignedIn = computed(() => userStore.getUserIsSignedIn)
const currentUserIsUpgraded = computed(() => userStore.isUpgraded)
const visible = computed(() => {
  return !currentUserIsSignedIn.value || !currentUserIsUpgraded.value
})

const triggerSignUpOrInIsVisible = () => {
  globalStore.closeAllDialogs()
  globalStore.triggerSignUpOrInIsVisible()
}
const triggerUpgradeUserIsVisible = () => {
  globalStore.closeAllDialogs()
  globalStore.triggerUpgradeUserIsVisible()
}

</script>

<template lang="pug">
section.upgraded-user-required(v-if="visible")
  //- sign up or in
  template(v-if="!currentUserIsSignedIn")
    p
      span.badge.info {{ t('auth.signUpOrIn') }}
      span {{props.message}}
    button(@click.left="triggerSignUpOrInIsVisible") {{ t('auth.signUpOrIn') }}
  //- upgrade
  template(v-else-if="!currentUserIsUpgraded")
    p
      span.badge.info {{ t('common.upgrade') }}
      span {{props.message}}
    button(@click.left="triggerUpgradeUserIsVisible") {{ t('upgradeUserRequired.upgradeForGroups') }}

</template>

<style lang="stylus">
// .upgraded-user-required
</style>
