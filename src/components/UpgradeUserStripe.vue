<script setup>
import { reactive, computed, onMounted, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'
import { useApiStore } from '@/stores/useApiStore'

import User from '@/components/User.vue'
import Loader from '@/components/Loader.vue'
import utils from '@/utils.js'

const { t } = useI18n()
const userStore = useUserStore()
const spaceStore = useSpaceStore()
const apiStore = useApiStore()

const props = defineProps({
  visible: Boolean,
  price: Object // { amount, period, stripePriceId }
})

const state = reactive({
  loading: {
    subscribe: false
  },
  error: {
    unknownServerError: false
  }
})

const currentUser = computed(() => userStore.getUserAllState)

const clearState = () => {
  state.loading.subscribe = false
  state.error.unknownServerError = false
}
const isLifetimePlan = computed(() => props.price.period === 'life')
const affiliateDiscountIsAvailable = computed(() => userStore.affiliatePromoCode && !userStore.studentDiscountIsAvailable)

// subscribe

const subscribeUrl = async () => {
  const result = await apiStore.subscriptionUrl({
    priceId: props.price.stripePriceId,
    userId: userStore.id,
    period: props.price.period
  })
  return result
}
const checkoutUrl = async () => {
  const result = await apiStore.checkoutUrl({
    priceId: props.price.stripePriceId,
    userId: userStore.id,
    period: props.price.period
  })
  return result
}
const subscribe = async () => {
  if (state.loading.subscribe) { return }
  try {
    let result
    clearState()
    state.loading.subscribe = true
    if (isLifetimePlan.value) {
      result = await checkoutUrl()
    } else {
      result = await subscribeUrl()
    }
    window.location = result.url
  } catch (error) {
    console.error('🚒 subscribe', error)
    clearState()
    state.error.unknownServerError = true
  }
}
</script>

<template lang="pug">
.upgrade-user-stripe(v-if="visible")
  p {{ t('upgradeUserStripe.taxIncluded') }}
    span {{' '}}
    template(v-if="isLifetimePlan")
      span {{ t('upgradeUserStripe.lifetimeDescription') }}
    template(v-else)
      span {{ t('upgradeUserStripe.cancelAnytime') }}

  //- button
  .row
    button(@click.left="subscribe" :class="{active : state.loading.subscribe}")
      User(:user="currentUser" :isClickable="false" :hideYouLabel="true" :key="currentUser.id" :isSmall="true")
      span {{ t('upgradeUserStripe.upgradeFor', { amount: price.amount, period: price.period }) }}
      Loader(:visible="state.loading.subscribe")
  .row(v-if="affiliateDiscountIsAvailable && !isLifetimePlan")
    .badge.success {{ t('upgradeUserStripe.affiliateDiscount') }}
  .badge.danger(v-if="state.error.unknownServerError")
    span {{ t('upgradeUserApple.transactionError') }}

</template>

<style lang="stylus">
</style>
