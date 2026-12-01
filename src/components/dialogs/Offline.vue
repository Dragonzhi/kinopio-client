<script setup>
import { reactive, computed, onMounted, onUnmounted, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'

import cache from '@/cache.js'
import utils from '@/utils.js'

const { t } = useI18n()

const userStore = useUserStore()
const spaceStore = useSpaceStore()

const dialogElement = ref(null)

const props = defineProps({
  visible: Boolean
})

watch(() => props.visible, (value, prevValue) => {
  if (value) {
    updateQueue()
  }
})
const state = reactive({
  queue: []
})
const updateQueue = async () => {
  const queue = await cache.queue()
  state.queue = queue
}

const currentUserIsSignedIn = computed(() => {
  return Boolean(userStore.getUserIsSignedIn)
})
const pluralChanges = computed(() => {
  return t('offline.changesToSync', { count: state.queue.length })
})
const refreshBrowser = () => {
  window.location.reload()
}
</script>

<template lang="pug">
dialog.narrow.offline(v-if="visible" :open="visible" ref="dialogElement")
  section.title-section
    .row.title-row
      p {{ t('offline.title') }}
      span
        button.small-button(@click.left="refreshBrowser" :title="t('notifications.refresh')")
          img.refresh.icon(src="@/assets/refresh.svg")
  section
    .row
      p {{ t('offline.worksOffline') }}
    section.subsection(v-if="currentUserIsSignedIn")
      p {{ t('offline.changesSyncDescription') }}
      p
        span.badge.info
          img.icon.offline(src="@/assets/offline.svg")
          span {{state.queue.length}} {{pluralChanges}} to sync
    section.subsection(v-else)
      p {{ t('offline.changesSavedLocally') }}
</template>

<style lang="stylus" scoped>
dialog.offline
  width 200px
</style>
