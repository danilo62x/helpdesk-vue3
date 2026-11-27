<template>
  <div class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
    <div class="text-center">
      <h1 class="text-title-sm font-bold text-heading">{{ t('contact.title') }}</h1>
      <p class="mt-2 text-sm text-muted">{{ t('contact.subtitle') }}</p>
    </div>

    <div class="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-3">
      <div class="space-y-4">
        <div v-for="i in INFO" :key="i.key" class="surface-card flex items-center gap-4 rounded-2xl border p-5">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
            <IconBase :name="i.icon" :size="20" />
          </span>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t(`contact.info.${i.key}`) }}</p>
            <p class="text-sm font-medium text-heading">{{ i.value }}</p>
          </div>
        </div>
        <div class="surface-card flex items-center gap-4 rounded-2xl border p-5">
          <span class="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
            <IconBase name="clock" :size="20" />
          </span>
          <div>
            <p class="text-xs font-medium uppercase tracking-wide text-muted">{{ t('contact.info.hours') }}</p>
            <p class="text-sm font-medium text-heading">{{ t('contact.info.hoursValue') }}</p>
          </div>
        </div>
      </div>

      <div class="lg:col-span-2">
        <Form :validation-schema="schema" class="surface-card space-y-5 rounded-2xl border p-6 md:p-8" @submit="onSubmit">
          <div class="grid gap-5 sm:grid-cols-2">
            <FormField name="name" :label="t('contact.form.name')" />
            <FormField name="email" :label="t('contact.form.email')" type="email" />
          </div>
          <FormField name="subject" :label="t('contact.form.subject')" />
          <FormField name="message" as="textarea" :rows="5" :label="t('contact.form.message')" />
          <button type="submit" class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600">
            <IconBase name="arrow-right" :size="16" /> {{ t('contact.form.send') }}
          </button>
        </Form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('contact.title'))
const ui = useUiStore()

const INFO = [
  { icon: 'mail', key: 'email', value: 'suporte@helpdesk.com' },
  { icon: 'phone', key: 'phone', value: '+55 11 4000-1234' },
  { icon: 'message-circle', key: 'chat', value: 'helpdesk.com/chat' },
]

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('contact.form.errors.name')),
      email: yup.string().email(t('contact.form.errors.email')).required(t('contact.form.errors.email')),
      subject: yup.string().required(t('contact.form.errors.subject')),
      message: yup.string().min(10, t('contact.form.errors.message')).required(t('contact.form.errors.message')),
    })
  )
)

function onSubmit(_values: Record<string, any>, { resetForm }: { resetForm: () => void }) {
  ui.notifySuccess(t('contact.form.success'))
  resetForm()
}
</script>
