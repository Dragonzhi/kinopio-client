<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'
import { useApiStore } from '@/stores/useApiStore'

import Loader from '@/components/Loader.vue'
import utils from '@/utils.js'
import consts from '@/consts.js'

import dayjs from 'dayjs'
import { useI18n } from 'vue-i18n'

const globalStore = useGlobalStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()
const apiStore = useApiStore()
const { t } = useI18n()

const dialog = ref(null)

onMounted(() => {
  window.addEventListener('resize', updateDialogHeight)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateDialogHeight)
})

const props = defineProps({
  visible: Boolean
})

watch(() => props.visible, (value, prevValue) => {
  if (value) {
    updateDialogHeight()
    state.billingFAQIsVisible = false
  }
})

const state = reactive({
  dialogHeight: null,
  loading: false,
  error: {
    unknownServerError: false
  },
  billingFAQIsVisible: false
})

const triggerUpgradeUserIsVisible = () => {
  globalStore.closeAllDialogs()
  globalStore.triggerUpgradeUserIsVisible()
}

const subscriptionIsApple = computed(() => userStore.appleSubscriptionIsActive)
const subscriptionIsStripe = computed(() => subscriptionIsFree.value || userStore.stripeSubscriptionId)
const stripePlanIsPurchased = computed(() => userStore.stripePlanIsPurchased)
const subscriptionIsFree = computed(() => {
  const strings = ['🌷free', '🌷 free', '🫧free']
  return strings.includes(userStore.stripeSubscriptionId)
})
const isSecureAppContextIOS = computed(() => consts.isSecureAppContextIOS)

const updateDialogHeight = async () => {
  if (!props.visible) { return }
  await nextTick()
  const element = dialog.value
  state.dialogHeight = utils.elementHeight(element)
}

const clearState = () => {
  state.loading = false
  state.error.unknownServerError = false
}

const customerPortal = async () => {
  if (state.loading) { return }
  try {
    clearState()
    state.loading = true
    const result = await apiStore.customerPortalUrl({
      userId: userStore.id
    })
    window.location = result.url
  } catch (error) {
    console.error('🚒', error)
    clearState()
    state.error.unknownServerError = true
  }
}

const toggleBillingFAQIsVisible = () => {
  state.billingFAQIsVisible = !state.billingFAQIsVisible
}
</script>

<template lang="pug">
dialog.narrow.user-billing(v-if="visible" :open="visible" @click.left.stop ref="dialog" :style="{'max-height': state.dialogHeight + 'px'}")
  section.title-section
    .row.title-row
      span {{ t('settingsGeneral.billing') }}
  //- free
  section(v-if="subscriptionIsFree")
    p {{ t('billing.subscriptionSetFree') }}

  //- stripe
  section(v-else-if="subscriptionIsStripe")
    p {{ t('billing.stripeDescription') }}
    button(@click="customerPortal" :class="{ active: state.loading }")
      span {{ t('billing.customerPortal') }}
      Loader(:visible="state.loading")
    p.badge.danger(v-if="state.error.unknownServerError")
      span {{ t('errors.somethingWentWrong') }}
    //- faq
    button(@click="toggleBillingFAQIsVisible" :class="{ active: state.billingFAQIsVisible }")
        span {{ t('billing.faq') }}
    section.subsection.section-faq(v-if="state.billingFAQIsVisible")
      details
        summary(@click="closeOtherDetails") {{ t('billing.changeToLifetimeQuestion') }}
        section.subsection
          p {{ t('billing.changeToLifetimeDescription') }}

  //- stripe lifetime
  section(v-else-if="stripePlanIsPurchased")
    p {{ t('billing.lifetimePurchased') }}
    p
      a(href="mailto:support@kinopio.club") support@kinopio.club

  //- apple
  section(v-else-if="subscriptionIsApple")
    div
      .badge.success {{ t('billing.thanksForSupporting') }}
    div
      img.icon(src="@/assets/apple.svg")
      span {{ t('billing.appleSubscriptionDescription') }}
    div
      a(href="https://support.apple.com/billing")
        span {{ t('billing.appleInfo') }}

  //- not signed in
  section(v-else)
    p {{ t('billing.signedOutDescription') }}
    button(@click.left="triggerUpgradeUserIsVisible") {{ t('common.upgrade') }}
</template>

<style lang="stylus">
dialog.user-billing
  left initial
  right 6px
  overflow auto
  .section-faq
    margin-top 10px
</style>
