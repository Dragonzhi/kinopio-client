<script setup>
import { reactive, computed, onMounted, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'

import User from '@/components/User.vue'
import Loader from '@/components/Loader.vue'
import postMessage from '@/postMessage.js'
import consts from '@/consts.js'
import utils from '@/utils.js'

const { t } = useI18n()
const globalStore = useGlobalStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()

onMounted(() => {
  window.addEventListener('message', handleSubscriptionSuccess) // iOS IAP subscription sheet transaction completes
})

const props = defineProps({
  visible: Boolean,
  price: Object // amount, applePriceId
})

const state = reactive({
  loading: {
    subscriptionIsBeingCreated: false
  },
  error: {
    unknownServerError: false
  }
})

const user = computed(() => userStore.getUserAllState)
const isUpgraded = computed(() => userStore.isUpgraded)
const appleAppAccountToken = computed(() => userStore.appleAppAccountToken)

const clearErrors = () => {
  state.error.unknownServerError = false
  state.error.subscriptionError = false
}

const subscribe = async () => {
  console.info('💰 appleAppAccountToken', appleAppAccountToken.value)
  clearErrors()
  if (state.loading.subscriptionIsBeingCreated) { return }
  state.loading.subscriptionIsBeingCreated = true
  try {
    if (!appleAppAccountToken.value) {
      throw { message: 'no user.appleAppAccountToken' }
    }
    const body = {
      name: 'createSubscription',
      value: {
        appleAppAccountToken: appleAppAccountToken.value,
        appleSubscriptionId: props.price.applePriceId
      }
    }
    console.info('🎡', body)
    postMessage.send(body)
  } catch (error) {
    console.error('🚒', error)
    state.error.unknownServerError = true
  }
}

const handleSubscriptionSuccess = (event) => {
  if (!consts.isSecureAppContext) { return }
  const data = event.data
  state.loading.subscriptionIsBeingCreated = false
  console.info('🎡 handleSubscriptionSuccess', data)
  if (data.name !== 'upgradedUser') { return }
  if (!data.isSuccess) {
    state.error.subscriptionError = true
    state.loading.subscriptionIsBeingCreated = false
    return
  }
  userStore.isUpgraded = true
  userStore.appleSubscriptionIsActive = true
  globalStore.updateNotifyCardsCreatedIsOverLimit(false)
  if (!utils.dialogIsVisible()) {
    globalStore.addNotification({
      message: 'notifications.accountUpgradedThanks',
      type: 'success',
      isPersistentItem: true
    })
  }
}

</script>

<template lang="pug">
.upgrade-user-apple(v-if="visible")
  .row(v-if='!isUpgraded')
    button(@click.left="subscribe" :class="{active : state.loading.subscriptionIsBeingCreated}")
      User(:user="user" :isClickable="false" :hideYouLabel="true" :key="user.id" :isSmall="true")
      span {{ t('upgradeUserApple.upgradeFor', { amount: price.amount, period: price.period }) }}
      Loader(:visible="state.loading.subscriptionIsBeingCreated")
  .badge.danger(v-if="state.error.unknownServerError")
    span {{ t('upgradeUserApple.transactionError') }}
  .badge.danger(v-if='state.error.subscriptionError')
    span {{ t('upgradeUserApple.subscriptionError') }}
  .badge.success(v-if="isUpgraded")
    span {{ t('notifications.accountUpgradedThanks') }}

</template>

<style lang="stylus">
.upgrade-user-apple
  a
    color var(--primary)
</style>
