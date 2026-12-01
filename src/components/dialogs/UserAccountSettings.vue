<script setup>
import { reactive, computed, onMounted, onBeforeUnmount, watch, ref, nextTick } from 'vue'
import { useI18n } from 'vue-i18n'

import { useGlobalStore } from '@/stores/useGlobalStore'
import { useUserStore } from '@/stores/useUserStore'
import { useSpaceStore } from '@/stores/useSpaceStore'
import { useApiStore } from '@/stores/useApiStore'

import utils from '@/utils.js'
import UpdatePassword from '@/components/UpdatePassword.vue'
import Loader from '@/components/Loader.vue'
import cache from '@/cache.js'

const globalStore = useGlobalStore()
const userStore = useUserStore()
const spaceStore = useSpaceStore()
const apiStore = useApiStore()
const { t } = useI18n()

const dialogElement = ref(null)

onMounted(() => {
  window.addEventListener('resize', updateDialogHeight)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateDialogHeight)
})

const props = defineProps({
  visible: Boolean
})
const state = reactive({
  dialogHeight: null,
  email: '',
  loading: false,
  success: false,
  error: {
    unknownServerError: false,
    accountAlreadyExists: false
  }
})

watch(() => props.visible, (value, prevValue) => {
  if (value) {
    updateDialogHeight()
    state.email = userStore.email
    clearStatus()
  }
})

const updateDialogHeight = async () => {
  if (!props.visible) { return }
  await nextTick()
  const element = dialogElement.value
  state.dialogHeight = utils.elementHeight(element)
}
const currentUserIsSignedIn = computed(() => userStore.getUserIsSignedIn)
const triggerSignUpOrInIsVisible = () => {
  globalStore.closeAllDialogs()
  globalStore.triggerSignUpOrInIsVisible()
}
const updateEmail = async () => {
  if (state.loading) { return }
  if (!state.email) { return }
  if (state.email === userStore.email) { return }
  clearStatus()
  state.loading = true
  const response = await apiStore.updateEmail(state.email)
  const result = await response.json()
  if (isSuccess(response)) {
    state.success = true
    userStore.email = state.email
  } else {
    await handleErrors(result)
  }
  state.loading = false
}
const isSuccess = (response) => {
  const success = [200, 201, 202, 204]
  return Boolean(success.includes(response.status))
}
const handleErrors = async (response) => {
  if (!response) {
    state.error.unknownServerError = true
    return
  }
  if (response.type === 'unique violation') {
    state.error.accountAlreadyExists = true
  } else {
    state.error.unknownServerError = true
  }
}
const clearStatus = () => {
  state.error.unknownServerError = false
  state.error.accountAlreadyExists = false
  state.success = false
}

// developer info

</script>

<template lang="pug">
dialog.narrow.update-email(v-if="props.visible" :open="props.visible" @click.left.stop ref="dialogElement" :style="{'max-height': state.dialogHeight + 'px'}")
  section.title-section
    p {{ t('account.title') }}
  template(v-if="!currentUserIsSignedIn")
    section
      p {{ t('account.signedOutDescription') }}
      button(@click.left="triggerSignUpOrInIsVisible") {{ t('auth.signUpOrIn') }}
  template(v-else)
    section
      form(@submit.prevent="updateEmail")
        input(type="text" :placeholder="t('auth.email')" required autocomplete="email" v-model="state.email")
        button(type="submit" :class="{active : state.loading}")
          span {{ t('account.updateEmail') }}
          Loader(:visible="state.loading")
      p.badge.success(v-if="state.success")
        span {{ t('account.emailUpdated') }}
      p.badge.danger(v-if="state.error.unknownServerError.email")
        span {{ t('errors.tryAgainOrSupport') }}
      p.badge.danger(v-else-if="state.error.accountAlreadyExists")
        span {{ t('errors.accountAlreadyExists') }}
    UpdatePassword
</template>

<style lang="stylus">
.update-email
  overflow auto
</style>
