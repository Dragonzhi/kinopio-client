<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'

const globalStore = useGlobalStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()
const { t } = useI18n()

// date cards

const dateImageUrl = computed(() => globalStore.getDateImageUrl)
const shouldHideDateCards = computed(() => { return userStore.shouldHideDateCards })
const toggleShouldHideDateCards = () => {
  const value = !shouldHideDateCards.value
  userStore.updateUser({ shouldHideDateCards: value })
}

// tutorial cards

const shouldHideTutorialCards = computed(() => { return userStore.shouldHideTutorialCards })
const toggleShouldHideTutorialCards = () => {
  const value = !shouldHideTutorialCards.value
  userStore.updateUser({ shouldHideTutorialCards: value })
}
</script>

<template lang="pug">
span.user-settings-new-spaces
  .row
    label(:class="{active: shouldHideDateCards}" @click.left.prevent="toggleShouldHideDateCards" @keydown.stop.enter="toggleShouldHideDateCards")
      input(type="checkbox" v-model="shouldHideDateCards")
      img.date-image(:src="dateImageUrl")
      span {{ t('settingsNewSpaceCards.hideDateCard') }}
  .row
    label(:class="{active: shouldHideTutorialCards}" @click.left.prevent="toggleShouldHideTutorialCards" @keydown.stop.enter="toggleShouldHideTutorialCards")
      input(type="checkbox" v-model="shouldHideTutorialCards")
      span {{ t('settingsNewSpaceCards.hideTutorialCards') }}
</template>

<style lang="stylus">
.user-settings-new-spaces
  .date-image
    display inline
    width 17px
    vertical-align -3px
    border-radius var(--small-entity-radius)
    margin-right 4px
</style>
