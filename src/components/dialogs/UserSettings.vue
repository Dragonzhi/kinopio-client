<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'
import { useLocaleStore } from '@/stores/useLocaleStore'
import { useI18n } from 'vue-i18n'

import UserSettingsGeneral from '@/components/subsections/UserSettingsGeneral.vue'
import UserSettingsControls from '@/components/subsections/UserSettingsControls.vue'
import UserSettingsCards from '@/components/subsections/UserSettingsCards.vue'
import UserSettingsConnections from '@/components/subsections/UserSettingsConnections.vue'
import utils from '@/utils.js'

const globalStore = useGlobalStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()
const localeStore = useLocaleStore()
const { t } = useI18n()

const dialogElement = ref(null)

onMounted(() => {
  window.addEventListener('resize', updateDialogHeight)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateDialogHeight)
})

const visible = computed(() => globalStore.userSettingsIsVisible)
watch(() => visible.value, (value, prevValue) => {
  if (value) {
    closeChildDialogs()
    updateDialogHeight()
    restoreUserPrevSettingsSection()
    globalStore.shouldExplicitlyHideFooter = true
  } else {
    globalStore.shouldExplicitlyHideFooter = false
  }
})
const closeChildDialogs = () => {
  globalStore.triggerCloseChildDialogs()
}

const state = reactive({
  currentSettings: 'general' // general, controls
})

const updateDialogHeight = async () => {
  if (!visible.value) { return }
  await nextTick()
  const element = dialogElement.value
  state.dialogHeight = utils.elementHeight(element)
}

// current

const currentSettingsIsGeneral = computed(() => state.currentSettings === 'general')
const currentSettingsIsControls = computed(() => state.currentSettings === 'controls')
const currentSettingsIsCards = computed(() => state.currentSettings === 'cards')
const currentSettingsIsConnections = computed(() => state.currentSettings === 'connections')
const updateCurrentSettings = async (value) => {
  state.currentSettings = value
  await nextTick()
  updateDialogHeight()
  userStore.updateUser({ prevSettingsSection: value })
}
const restoreUserPrevSettingsSection = () => {
  const section = userStore.prevSettingsSection
  const values = ['general', 'controls', 'cards', 'connections'] // listed in api docs
  const isValid = values.includes(section)
  if (section && isValid) {
    state.currentSettings = section
  } else {
    state.currentSettings = 'general'
  }
}

// pin

const userSettingsIsPinned = computed(() => { return globalStore.userSettingsIsPinned })
const toggleUserSettingsIsPinned = () => {
  closeChildDialogs()
  const value = !userSettingsIsPinned.value
  globalStore.userSettingsIsPinned = value
}

</script>

<template lang="pug">
dialog.user-settings.narrow.is-pinnable(v-if="visible" :open="visible" ref="dialogElement" @click.left.stop="closeChildDialogs" :style="{'max-height': state.dialogHeight + 'px'}" :data-is-pinned="userSettingsIsPinned" :class="{ 'is-pinned': userSettingsIsPinned, 'is-settings-overflow-auto': currentSettingsIsControls || currentSettingsIsCards }")
  section.title-section
    .row.title-row
      p
        //- img.icon.settings(src="@/assets/settings.svg")
        span {{ t('settings.title') }}
      button.pin-button.small-button(:class="{active: userSettingsIsPinned}" @click.left="toggleUserSettingsIsPinned" :title="t('settings.pinDialog')")
        img.icon.pin(src="@/assets/pin.svg")

    .segmented-buttons.settings-type-buttons
      button(@click="updateCurrentSettings('general')" :class="{ active: currentSettingsIsGeneral }")
        span {{ t('settings.general') }}
      button(@click="updateCurrentSettings('controls')" :class="{ active: currentSettingsIsControls }")
        span {{ t('settings.controls') }}
      button(@click="updateCurrentSettings('cards')" :class="{ active: currentSettingsIsCards }")
        span {{ t('settings.cards') }}
    .segmented-buttons.settings-type-buttons
      button(@click="updateCurrentSettings('connections')" :class="{ active: currentSettingsIsConnections }")
        span {{ t('settings.connections') }}
    .row
      label(for="locale-select") {{ t('settings.language') }}
      select#locale-select(v-model="localeStore.currentLocale" @change="localeStore.updateLocale(localeStore.currentLocale)")
        option(value="en") {{ t('language.en') }}
        option(value="zh-CN") {{ t('language.zhCN') }}
  .child-dialogs#settings-child-dialogs

  UserSettingsGeneral(:visible="currentSettingsIsGeneral")
  UserSettingsControls(:visible="currentSettingsIsControls")
  UserSettingsCards(:visible="currentSettingsIsCards" :parentIsUserSettings="true")
  UserSettingsConnections(:visible="currentSettingsIsConnections")
</template>

<style lang="stylus">
dialog.user-settings
  left initial
  right 16px
  &.is-settings-overflow-auto
    overflow auto
  &.is-pinned
    left initial
    right 8px
  .pin-button
    margin 0
  #locale-select
    min-width 110px
    padding-right 24px
  .cards-settings,
  .connections-settings
    section:not(.subsection)
      border-top 1px solid var(--primary-border)
      border-radius 0 !important

  .segmented-buttons.settings-type-buttons
    &:nth-child(even)
      button
        border-bottom-left-radius 0
    &:nth-child(odd)
      margin-left 0
      margin-top -1px
      button
        border-top-left-radius 0
        border-top-right-radius 0
  .child-dialogs
    > dialog
      top 30px
      left 8px
      right initial
    > dialog.user-api-info
      left initial
      right 8px
    > dialog.date-and-time-settings
      left -8px

</style>
