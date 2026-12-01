<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

</script>

<template lang="pug">
section.about-groups
  p {{ t('aboutGroups.description') }}
  p
    a(href="https://kinopio.club/help/groups" target="_blank")
      button
        span {{ t('common.moreInfo') }}{{' '}}
        img.icon.visit(src="@/assets/visit.svg")
  img.placeholder(src="@/assets/collaborators.jpg")
</template>

<style lang="stylus">
section.about-groups
  .title-row
    align-items flex-start
  .small-button
    margin-top 0
  .placeholder
    border-radius var(--entity-radius)
    margin-top 10px
</style>
