<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useCardStore } from '@/stores/useCardStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'

import utils from '@/utils.js'

const { t } = useI18n()

const globalStore = useGlobalStore()
const cardStore = useCardStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()

const dialogElement = ref(null)

const props = defineProps({
  visible: Boolean,
  tool: String // line, box, list, drawing
})

const state = reactive({
  dialogHeight: null
})

const data = {
  line: {
    title: 'toolbar.addLineDivider',
    keyboardShortcut: '–',
    helpUrl: 'https://kinopio.club/help/lines/',
    description: 'toolbar.lineDividerDescription',
    videoUrl: 'https://files.kinopio.club/tooltips/tooltip-line.gif'
  },
  box: {
    title: 'toolbar.drawBox',
    keyboardShortcut: 'B',
    helpUrl: 'https://kinopio.club/help/boxes/',
    description: 'toolbar.boxDescription',
    videoUrl: 'https://files.kinopio.club/tooltips/tooltip-box.gif'
  },
  list: {
    title: 'toolbar.drawList',
    keyboardShortcut: 'L',
    helpUrl: 'https://kinopio.club/help/lists/',
    description: 'toolbar.listDescription',
    videoUrl: 'https://files.kinopio.club/tooltips/tooltip-list.gif'
  },
  drawing: {
    title: 'toolbar.drawing',
    keyboardShortcut: 'D',
    helpUrl: 'https://kinopio.club/help/drawing/',
    description: 'toolbar.drawingDescription',
    videoUrl: 'https://files.kinopio.club/tooltips/tooltip-drawing.gif'
  }
}

watch(() => props.visible, (value, prevValue) => {
  if (value) {
    updateDialogHeight()
  }
})

const updateDialogHeight = async () => {
  if (!props.visible) { return }
  await nextTick()
  const element = dialogElement.value
  state.dialogHeight = utils.elementHeight(element)
}

const tooltip = computed(() => {
  const tooltip = data[props.tool]
  return {
    ...tooltip,
    title: t(tooltip.title),
    description: t(tooltip.description)
  }
})
</script>

<template lang="pug">
dialog.narrow.toolbar-tooltip#toolbar-tooltip(
  v-if="props.visible"
  :open="props.visible"
  @click.left.stop
  ref="dialogElement"
  :style="{'max-height': state.dialogHeight + 'px'}"
)
  section.title-section
    .row.title-row
      div {{ tooltip.title }}
      div
        .badge.keyboard-shortcut(:title="t('toolbar.keyboardShortcut')") {{ tooltip.keyboardShortcut }}
  section
    img(:src="tooltip.videoUrl" :aria-label="tooltip.title")
    p {{ tooltip.description }}
    //- p
    //-   a(:href="tooltip.helpUrl" target="_blank")
    //-     button
    //-       span Help{{' '}}
    //-       img.icon.visit(src="@/assets/visit.svg")
</template>

<style lang="stylus">
dialog.toolbar-tooltip
  left 29px
  top 0px
  width 180px
  .keyboard-shortcut
    vertical-align 0
    margin 0
    margin-left 5px
    padding 0 5px
  img:not(.icon),
  video
    margin-bottom -4px
    border-radius var(--entity-radius)
</style>
