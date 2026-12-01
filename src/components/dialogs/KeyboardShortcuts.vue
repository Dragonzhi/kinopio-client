<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'

import UserLabelInline from '@/components/UserLabelInline.vue'
import keyboardShortcutsCategories from '@/data/keyboardShortcutsCategories.js'
import postMessage from '@/postMessage.js'
import utils from '@/utils.js'

const globalStore = useGlobalStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()
const { t } = useI18n()

const dialogElement = ref(null)

const props = defineProps({
  visible: Boolean
})
const state = reactive({
  selectedCategory: 'All'
})

watch(() => props.visible, (value, prevValue) => {
  if (value) {
    state.selectedCategory = 'All'
    globalStore.shouldExplicitlyHideFooter = true
  } else {
    globalStore.shouldExplicitlyHideFooter = false
  }
})

const updateDialogHeight = async () => {
  if (!props.visible) { return }
  await nextTick()
  const element = dialogElement.value
  state.dialogHeight = utils.elementHeight(element)
}

const categories = computed(() => keyboardShortcutsCategories)
const meta = computed(() => utils.metaKey())
const option = computed(() => utils.optionKey())
const currentUser = computed(() => userStore.getUserAllState)
const isMobile = computed(() => utils.isMobile())
const shouldUseLastConnectionColor = computed(() => userStore.shouldUseLastConnectionColor)
const lastOrNewConnectionColorControlSetting = computed(() => {
  if (shouldUseLastConnectionColor.value) {
    return t('shortcuts.new')
  } else {
    return t('shortcuts.last')
  }
})

const updateSelectedCategory = (name) => {
  state.selectedCategory = name
}
const categoryButtonIsVisible = (name) => {
  return state.selectedCategory === name
}
const categoryIsVisible = (name) => {
  return state.selectedCategory === 'All' || state.selectedCategory === name
}
const categoryByName = (name) => {
  return categories.value.find(category => category.name === name)
}
const categoryColor = (name) => {
  const color = categoryByName(name).color
  return color
}
const closeDialogs = () => {
  // this.keyboardShortcutsCategoriesIsVisible = false
}

// [.] disable checkboxes

const checkboxStateNewSpace = computed({
  get () {
    return isChecked('newSpace')
  },
  set () {
    toggleChecked('newSpace')
  }
})
const isChecked = (value) => {
  const disabledKeyboardShortcuts = userStore.disabledKeyboardShortcuts
  const isEnabled = !disabledKeyboardShortcuts.includes(value)
  return isEnabled
}
const toggleChecked = (name) => {
  const prevValue = isChecked(name)
  if (prevValue) {
    userStore.addToDisabledKeyboardShortcuts(name)
  } else {
    userStore.removeFromDisabledKeyboardShortcuts(name)
  }
  postMessage.sendHaptics({ name: 'heavyImpact' })
  event.stopPropagation()
}
</script>

<template lang="pug">
dialog.keyboard-shortcuts.wide(v-if="visible" :open="visible" @click.left.stop ref="dialogElement" @click="closeDialogs" :style="{'max-height': state.dialogHeight + 'px'}")
  section.title-section
    .row
      p {{ t('shortcuts.title') }}
      .badge.keyboard-shortcut ?
    .categories
      template(v-for="category in categories" :key="category.name")
        .badge.secondary.button-badge(:class="{ active: categoryButtonIsVisible(category.name) }" :style="{ 'background-color': category.color }" @click="updateSelectedCategory(category.name)") {{ t(`shortcuts.categories.${category.name.toLowerCase()}`) }}
  section
    //- General
    template(v-if="categoryIsVisible('General')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('General') }") {{ t('shortcuts.categories.general') }}
      article
        .row
          .badge.title
            //- [.]
            .checkbox-wrap(:title="t('shortcuts.uncheckToDisableNewSpaceShortcut')")
              label(:class="{active: checkboxStateNewSpace }")
                input(name="checkbox" type="checkbox" v-model="checkboxStateNewSpace")
            img.icon(src="@/assets/add.svg" :class="{'is-disabled': !isChecked('newSpace')}")
            span(:class="{'is-disabled': !isChecked('newSpace')}") {{ t('shortcuts.newSpace') }}
          .badge.keyboard-shortcut(:class="{'is-disabled': !isChecked('newSpace')}") N
      article
        .row
          .badge.title
            img.icon.dark(src="@/assets/dark.svg")
            span {{ t('shortcuts.toggleDarkTheme') }}
          .badge.keyboard-shortcut T
      article
        .row
          .badge.title
            img.icon.cancel(src="@/assets/add.svg")
            span {{ t('shortcuts.closeDialogs') }}
          .badge.keyboard-shortcut Escape

    //- General
    template(v-if="categoryIsVisible('Toolbar')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('Toolbar') }") {{ t('shortcuts.categories.toolbar') }}
      article
        .row
          .badge.title
            img.icon.box-icon(src="@/assets/line.svg")
            span {{ t('shortcuts.insertLineDivider') }}
          .badge.keyboard-shortcut –
      article
        .row
          .badge.title
            img.icon.box-icon(src="@/assets/box.svg")
            span {{ t('shortcuts.drawBox') }}
          .badge.keyboard-shortcut B
      article
        .row
          .badge.title
            img.icon.list-icon(src="@/assets/list.svg")
            span {{ t('shortcuts.drawList') }}
          .badge.keyboard-shortcut L
      article
        .row
          .badge.title
            img.icon.pencil(src="@/assets/pencil.svg")
            span {{ t('shortcuts.drawingMode') }}
          .badge.keyboard-shortcut D

    //- Drawing
    template(v-if="categoryIsVisible('Drawing')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('Drawing') }") {{ t('shortcuts.categories.drawing') }}
      article
        .row
          .badge.title
            img.icon.brush-size(src="@/assets/brush-size-l.svg")
            span {{ t('shortcuts.cycleBrushSize') }}
          .badge.keyboard-shortcut S
      article
        .row
          .badge.title
            img.icon.eraser(src="@/assets/eraser.svg")
            span {{ t('shortcuts.toggleEraser') }}
          .badge.keyboard-shortcut E
      article
        .row
          .badge.title
            img.icon(src="@/assets/constrain-axis.svg")
            span {{ t('shortcuts.straightLines') }}
          .badge.keyboard-shortcut Shift-Drag

    //- Navigate
    template(v-if="categoryIsVisible('Navigate')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('Navigate') }") {{ t('shortcuts.categories.navigate') }}
      article
        .row
          .badge.title
            img.icon.toc(src="@/assets/toc.svg")
            span {{ t('shortcuts.toggleToc') }}
          .badge.keyboard-shortcut C
      article
        .row
          .badge.title
            img.icon.toc(src="@/assets/minimap.svg")
            span {{ t('shortcuts.toggleMinimap') }}
          .badge.keyboard-shortcut M
      article
        .row
          .badge.title
            img.icon.presentation(src="@/assets/presentation.svg")
            span {{ t('shortcuts.presentationMode') }}
          .badge.keyboard-shortcut P
      article
        .row
          .badge.title
            img.icon.hand(src="@/assets/hand.svg")
            span {{ t('shortcuts.dragToPan') }}
          .badge.keyboard-shortcut {{ t('shortcuts.spaceOrRightClickDrag') }}
      article
        .row
          .badge.title
            img.icon.magnifying-glass(src="@/assets/magnifying-glass.svg")
            span {{ t('shortcuts.zoomInOrOut') }}
          .badge.keyboard-shortcut {{ t('shortcuts.metaZoom', { meta }) }}
      article
        .row
          .badge.title
            img.icon.magnifying-glass(src="@/assets/magnifying-glass-negative.svg")
            span {{ t('shortcuts.toggleMaxZoomOut') }}
          .badge.keyboard-shortcut Z

    //- Edit
    template(v-if="categoryIsVisible('Edit')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('Edit') }") {{ t('shortcuts.categories.edit') }}
      article
        .row.multiple-items
          .badge.title
            img.icon(src="@/assets/add.svg")
            span {{ t('shortcuts.addCard') }}
          .badge.keyboard-shortcut Enter
      article
        .row
          .badge.title
            img.icon(src="@/assets/add.svg")
            span {{ t('shortcuts.addChildCard') }}
          .badge.keyboard-shortcut Shift-Enter
        i18n-t(keypath="shortcuts.subsequentEnterAddsSiblings" tag="p")
          template(#enter)
            span.badge.keyboard-shortcut Enter
      article
        .row
          .badge.title
            img.icon(src="@/assets/line-break.svg")
            span {{ t('shortcuts.lineBreakInCard') }}
          .badge.keyboard-shortcut Ctrl-Enter
      article
        .row
          .badge.title
            img.icon(src="@/assets/constrain-axis.svg")
            span {{ t('shortcuts.snapAlignToNearbyItems') }}
          .badge.keyboard-shortcut {{ t('shortcuts.shiftDragItem') }}

      //- article
      //-   .row
      //-     .badge.title Focus Nearest Card
      //-     .badge.keyboard-shortcut Arrow(→↑←↓)
      article
        .row
          .badge.title
            img.icon(src="@/assets/lock.svg")
            span {{ t('shortcuts.toggleLockCards') }}
          .badge.keyboard-shortcut {{meta}}-Shift-L
      article
        .row
          .badge.title
            img.icon(src="@/assets/box.svg")
            span {{ t('shortcuts.surroundSelectedCardsWithBox') }}
          .badge.keyboard-shortcut B
      article
        .row
          .badge.title
            img.icon.box-icon(src="@/assets/autoplay.svg")
            span {{ t('shortcuts.duplicateSelectedBoxesAndCards') }}
          .badge.keyboard-shortcut {{ t('shortcuts.optionDrag', { option }) }}
      article
        .row
          .badge.title
            img.icon(src="@/assets/undo.svg")
            span {{ t('shortcuts.undoRedo') }}
          .badge.keyboard-shortcut {{meta}}-Z/{{meta}}-Shift-Z

    //- Select
    template(v-if="categoryIsVisible('Select')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('Select') }") {{ t('shortcuts.categories.select') }}
      article
        .row
          .badge.title
            img.icon(src="@/assets/box-select.svg")
            span {{ t('shortcuts.boxSelect') }}
          .badge.keyboard-shortcut Shift-Drag
      article
        .row
          .badge.title
            img.icon(src="@/assets/brush.svg")
            span {{ t('shortcuts.selectAllCards') }}
          .badge.keyboard-shortcut {{meta}}-A
      article
        .row
          .badge.title
            img.icon(src="@/assets/brush-y.svg")
            span {{ t('shortcuts.selectAllCardsBelowCursor') }}
          .badge.keyboard-shortcut {{meta}}-Shift-A
      article
        .row
          .badge.title
            img.icon(src="@/assets/brush.svg")
            span {{ t('shortcuts.selectAllConnectedCards') }}
          .badge.keyboard-shortcut {{ t('shortcuts.metaClickCard', { meta }) }}
      article
        .row
          .badge.title
            img.icon(src="@/assets/brush.svg")
            span {{ t('shortcuts.selectAllCardsInsideBox') }}
          .badge.keyboard-shortcut {{ t('shortcuts.metaClickBox', { meta }) }}
      article
        .row
          .badge.title
            img.icon.box-icon(src="@/assets/box.svg")
            span {{ t('shortcuts.moveBoxWithoutMovingCards') }}
          .badge.keyboard-shortcut {{ t('shortcuts.metaDragOnBox', { meta }) }}
      article
        .row
          .badge.title
            img.icon.cut(src="@/assets/cut.svg")
            span {{ t('shortcuts.copyCutPasteSelectedCards') }}
          .badge.keyboard-shortcut {{meta}}-C/{{meta}}-X/{{meta}}-V
        p {{ t('shortcuts.copyPasteBetweenSpaces') }}
      article
        .row
          .badge.title
            img.icon(src="@/assets/remove.svg")
            span {{ t('shortcuts.removeSelected') }}
          .badge.keyboard-shortcut Delete

    //- Filter
    template(v-if="categoryIsVisible('Filter')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('Filter') }") {{ t('shortcuts.categories.filter') }}
      article
        .row
          .badge.title
            UserLabelInline(:user="currentUser" :shouldHideName="true")
            span {{ t('shortcuts.toggleCardUserFilter') }}
          .badge.keyboard-shortcut 1
      article
        .row
          .badge.title
            img.icon.time(src="@/assets/time.svg")
            span {{ t('shortcuts.toggleCardDateFilter') }}
          .badge.keyboard-shortcut 2
      article
        .row
          .badge.title
            img.icon.time(src="@/assets/unchecked.svg")
            span {{ t('shortcuts.toggleCardsUncheckedFilter') }}
          .badge.keyboard-shortcut 3
      article
        .row
          .badge.title
            img.icon.time(src="@/assets/comment.svg")
            span {{ t('shortcuts.toggleHideCommentCards') }}
          .badge.keyboard-shortcut 4

    //- Connect
    template(v-if="categoryIsVisible('Connect')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('Connect') }") {{ t('shortcuts.categories.connect') }}
      article
        .row
          .badge.title
            img.icon.connector-icon(src="@/assets/connector-open.svg")
            span {{ t('shortcuts.useConnectionColor', { color: lastOrNewConnectionColorControlSetting }) }}
          .badge.keyboard-shortcut {{ t('shortcuts.shiftClickOn') }}
            img.icon.connector-icon(src="@/assets/connector-open.svg")
        i18n-t(keypath="shortcuts.connectWithColorDescription" tag="p")
          template(#shiftDrag)
            span.badge.keyboard-shortcut Shift-Drag
          template(#shiftClick)
            span.badge.keyboard-shortcut Shift-Click
          template(#color)
            | {{ lastOrNewConnectionColorControlSetting }}

    //- Search
    template(v-if="categoryIsVisible('Search')")
      .section-title
        .badge.info(:style="{ 'background-color': categoryColor('Search') }") {{ t('shortcuts.categories.search') }}
      article
        .row
          .badge.title
            img.icon(src="@/assets/search.svg")
            span {{ t('shortcuts.searchSpaces') }}
          .badge.keyboard-shortcut {{meta}}–K
      article
        .row
          .badge.title
            img.icon(src="@/assets/search.svg")
            span {{ t('shortcuts.searchCardsInCurrentSpace') }}
          .badge.keyboard-shortcut {{meta}}–F
      article
        .row
          .badge.title
            img.icon(src="@/assets/search.svg")
            span {{ t('shortcuts.searchCardsInAllSpaces') }}
          .badge.keyboard-shortcut {{meta}}–Shift–F

</template>

<style lang="stylus">
dialog.keyboard-shortcuts
  user-select text
  overflow auto
  max-height calc(100vh - 60px)
  span
    color var(--primary)
  .title
    padding-left 0
  .badge
    display inline-block
    color var(--primary)

  .badge.info
    img
      margin-left 6px

  article
    position static
    margin-bottom 10px
    padding-bottom 10px
    border-bottom 1px solid var(--primary-border)
    &:last-child
      margin-bottom 0
      padding-bottom 0
      border-bottom 0
  .row
    display flex
    justify-content space-between
  .multiple-items
    .badge
      margin-right 0
    .divider
      padding-left 0
      margin-right 6px
  .badge.title + .badge.info
    margin-right 0
  .connector-icon
    width 11px
  video
    margin-top 10px
  .user
    margin-right 5px !important
  .magnifying-glass
    vertical-align -2px
  .keyboard-shortcut
    margin 0
    .icon
      margin-left 3px
  .keyboard-shortcut + span
    margin-left 6px
  .section-title
    margin-bottom 10px
    .badge
      color var(--primary-on-light-background)

  .hand
    vertical-align middle
  .pencil
    vertical-align -2px
  .brush-size,
  .eraser
    vertical-align -1px
  .categories
    margin-top -6px
    .button-badge
      color var(--primary)
    .button-badge + .button-badge
      margin-top 6px
      color var(--primary-on-light-background)

  .inbox-icon
    margin 0

  .icon.presentation
    width 12px
    vertical-align -1px

  .checkbox-wrap
    display inline-block
    margin-right 6px
    label
      padding 0
      padding-left 5px
      padding-right 5px

  .is-disabled
    opacity 0.5
</style>
