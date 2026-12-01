<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, onUnmounted, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'
import { useGlobalStore } from '@/stores/useGlobalStore'
import { useSpaceStore } from '@/stores/useSpaceStore'

import utils from '@/utils.js'
import consts from '@/consts.js'

const { t } = useI18n()
const globalStore = useGlobalStore()
const spaceStore = useSpaceStore()

const props = defineProps({
  visible: Boolean
})
watch(() => props.visible, (value, prevValue) => {
  globalStore.clearNotificationsWithPosition()
})

const state = reactive({
  urlIsCopied: false
})

const spaceIsPrivate = computed(() => spaceStore.privacy === 'private')

const spaceUrl = computed(() => {
  const spaceId = spaceStore.id
  return `${consts.apiHost()}/space/${spaceId}/feed.json`
})
const exploreUrl = computed(() => `${consts.apiHost()}/space/explore-spaces/feed.json`)
const everyoneUrl = computed(() => `${consts.apiHost()}/space/everyone-spaces/feed.json`)

const copyUrl = async (event, url) => {
  globalStore.clearNotificationsWithPosition()
  const position = utils.cursorPositionInPage(event)
  try {
    await navigator.clipboard.writeText(url)
    globalStore.addNotificationWithPosition({ message: 'notifications.copied', position, type: 'success', layer: 'app', icon: 'checkmark' })
    console.info('🍇 copy rss url', url)
  } catch (error) {
    console.warn('🚑 copyText', error)
    globalStore.addNotificationWithPosition({ message: 'notifications.copyError', position, type: 'danger', layer: 'app', icon: 'cancel' })
  }
}
</script>

<template lang="pug">
dialog.narrow.space-rss-feed(v-if="visible" :open="visible" @click.left.stop)
  section.title-section
    p {{ t('share.rssFeeds') }}
  section
    .row
      p {{ t('rssFeeds.description') }}
    .row(v-if="spaceIsPrivate")
      p.badge.danger
        img.icon(src="@/assets/lock.svg")
        span {{ t('rssFeeds.publicOnly') }}
    .row(v-if="!spaceIsPrivate")
      button(@click.left="copyUrl($event, spaceUrl)")
        img.icon.copy(src="@/assets/copy.svg")
        span {{ t('rssFeeds.copyFeed') }}
  section
    .row
      p
        img.icon.sunglasses(src="@/assets/sunglasses.svg")
        span {{ t('rssFeeds.communityDescription') }}
    .row
      button(@click.left="copyUrl($event, exploreUrl)")
        img.icon.copy(src="@/assets/copy.svg")
        span {{ t('rssFeeds.copyExplore') }}
    .row
      button(@click.left="copyUrl($event, everyoneUrl)")
        img.icon.copy(src="@/assets/copy.svg")
        span {{ t('rssFeeds.copyEveryone') }}

</template>

<style lang="stylus">
dialog.space-rss-feed
  left initial
  right 4px
  top 16px
  .badge
    margin-right 0
</style>
