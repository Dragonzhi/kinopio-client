<script setup>
import { reactive, computed, onMounted, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useSpaceStore } from '@/stores/useSpaceStore'

import utils from '@/utils.js'
import consts from '@/consts.js'

const { t } = useI18n()

const globalStore = useGlobalStore()
const spaceStore = useSpaceStore()

const dialog = ref(null)

const props = defineProps({
  visible: Boolean,
  item: Object,
  isReadOnly: Boolean,
  // isCard: Boolean,
  type: String
})

const spaceIsPrivate = computed(() => spaceStore.privacy === 'private')
const capitalType = computed(() => utils.capitalizeFirstLetter(props.type))

// anon user

const canShare = computed(() => spaceStore.getSpaceIsRemote)
const triggerSignUpOrInIsVisible = () => {
  globalStore.closeAllDialogs()
  globalStore.triggerSignUpOrInIsVisible()
}

// scroll into view

watch(() => props.visible, (value, prevValue) => {
  if (value) {
    scrollIntoView()
  }
})
const scrollIntoView = async () => {
  await nextTick()
  globalStore.scrollElementIntoView({ element: dialog.value })
}

// copy url

const itemUrl = () => {
  const domain = consts.kinopioDomain()
  const url = `${domain}/${props.item.spaceId}/${props.item.id}`
  console.info('🍇 item url', url)
  return url
}
const copyUrl = async (event) => {
  globalStore.clearNotificationsWithPosition()
  const position = utils.cursorPositionInPage(event)
  const url = itemUrl()
  try {
    await navigator.clipboard.writeText(url)
    globalStore.addNotificationWithPosition({ message: 'notifications.copied', position, type: 'success', layer: 'app', icon: 'checkmark' })
  } catch (error) {
    console.warn('🚑 copyText', error)
    globalStore.addNotificationWithPosition({ message: 'notifications.copyError', position, type: 'danger', layer: 'app', icon: 'cancel' })
  }
}
</script>

<template lang="pug">
dialog.narrow.share-item(v-if="visible" :open="visible" @click.left.stop ref="dialog" :class="{ 'read-only': props.isReadOnly }")
  template(v-if="canShare")
    section.title-section
      p {{ t('shareItem.shareType', { type: capitalType }) }}
    section
      .row
        .segmented-buttons
          button(@click.left="copyUrl")
            img.icon.copy(src="@/assets/copy.svg")
            span {{ t('shareItem.copyTypeLink', { type: capitalType }) }}
      p(v-if="props.type === 'card'")
        span {{ t('shareItem.shareCardDescription') }}
      p(v-else)
        span {{ t('shareItem.shareTypeDescription', { type: capitalType }) }}
      .row(v-if="spaceIsPrivate")
        .badge.danger
          img.icon.lock-icon(src="@/assets/lock.svg")
          span {{ t('shareItem.privateSpaceWarning', { type: capitalType }) }}

  template(v-if="!canShare")
    section
      p {{ t('shareItem.signUpPrompt') }}
      .button-wrap
        button(@click.left="triggerSignUpOrInIsVisible")
          span {{ t('auth.signUpOrIn') }}

</template>

<style lang="stylus">
.share-item
  left -100px
  &.read-only
    left 8px
</style>
