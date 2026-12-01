<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useUserStore } from '@/stores/useUserStore'
import { useConnectionStore } from '@/stores/useConnectionStore'

import UserSettingsConnections from '@/components/dialogs/UserSettingsConnections.vue'

const userStore = useUserStore()
const connectionStore = useConnectionStore()
const { t } = useI18n()

const customInputElement = ref(null)

const props = defineProps({
  visible: Boolean
})

const lastColor = computed(() => {
  return connectionStore.getLastConnectionColor
})
const shouldUseLastConnectionColor = computed(() => userStore.shouldUseLastConnectionColor)
const toggleShouldUseLastConnectionColor = () => {
  const value = !shouldUseLastConnectionColor.value
  userStore.updateUser({ shouldUseLastConnectionColor: value })
}
</script>

<template lang="pug">
.connections-settings(v-if="visible")
  //- use last color
  section
    .row
      span {{ t('settingsConnections.newConnectionColors') }}
    .row
      label(:class="{active: shouldUseLastConnectionColor}" @click.left.prevent="toggleShouldUseLastConnectionColor" @keydown.stop.enter="toggleShouldUseLastConnectionColor")
        input(type="checkbox" v-model="shouldUseLastConnectionColor")
        .badge.badge-in-button(v-if="lastColor" :style="{backgroundColor: lastColor}")
        span {{ t('settingsConnections.useLastColor') }}
    section.subsection
      p(v-if="shouldUseLastConnectionColor")
       span {{ t('settingsConnections.newConnectionColorDescription') }}
      p(v-else) {{ t('settingsConnections.randomConnectionColorDescription') }}
      p
        img.icon.connector-icon(src="@/assets/connector-open.svg")
        span {{ t('settingsConnections.shiftDragToUseColor', { color: shouldUseLastConnectionColor ? t('settingsConnections.randomColor') : t('settingsConnections.lastColor') }) }}
</template>

<style lang="stylus">
.connections-settings
  overflow auto
  .badge-in-button
    margin 0
    padding initial
    vertical-align -2px
    margin-right 5px
    height 14px
    display inline-block
    width 14px
    min-width initial
    min-height initial
    border-radius var(--small-entity-radius)
  section.subsection
    p:first-child
      margin-top 0
</style>
