<template>
  <div v-if="created" class="mx-auto max-w-xl px-4 py-20 text-center">
    <span class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-50 text-success-600 dark:bg-success-500/15">
      <IconBase name="check-circle" :size="32" />
    </span>
    <h1 class="mt-6 text-2xl font-bold text-heading">{{ t('newTicket.successTitle') }}</h1>
    <p class="mt-2 text-sm text-muted">{{ t('newTicket.successDesc') }}</p>
    <div class="surface-card mx-auto mt-6 inline-flex items-center gap-3 rounded-xl border px-5 py-3">
      <span class="text-sm text-muted">{{ t('newTicket.yourRef') }}</span>
      <span class="font-mono text-lg font-bold text-brand-600">{{ created.ref }}</span>
    </div>
    <div class="mt-8 flex justify-center gap-3">
      <RouterLink
        :to="`/acompanhar?ref=${created.ref.replace('#', '')}`"
        class="inline-flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white hover:bg-brand-600"
      >
        <IconBase name="search" :size="16" /> {{ t('newTicket.track') }}
      </RouterLink>
      <button
        type="button"
        class="inline-flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="created = null"
      >
        {{ t('newTicket.another') }}
      </button>
    </div>
  </div>

  <div v-else class="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
    <h1 class="text-title-sm font-bold text-heading">{{ t('newTicket.title') }}</h1>
    <p class="mt-2 text-sm text-muted">{{ t('newTicket.subtitle') }}</p>

    <Form
      v-slot="{ values }"
      :validation-schema="schema"
      :initial-values="initialValues"
      class="surface-card mt-8 space-y-5 rounded-2xl border p-6 md:p-8"
      @submit="onSubmit"
    >
      <FormSync :values="values" />
      <div class="grid gap-5 sm:grid-cols-2">
        <FormField name="name" :label="t('newTicket.name')" placeholder="Maria Silva" />
        <FormField name="email" :label="t('newTicket.email')" type="email" placeholder="maria@empresa.com" />
      </div>
      <FormField name="subject" :label="t('newTicket.subjectLabel')" :placeholder="t('newTicket.subjectPlaceholder')" />
      <div class="grid gap-5 sm:grid-cols-2">
        <FormField name="categoryId" as="select" :label="t('newTicket.category')">
          <option value="">{{ t('newTicket.selectCategory') }}</option>
          <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ t(`categories.${c.nameKey}`) }}</option>
        </FormField>
        <FormField name="priority" as="select" :label="t('newTicket.priority')">
          <option v-for="p in PRIORITIES" :key="p" :value="p">{{ t(`priorities.${p}`) }}</option>
        </FormField>
      </div>
      <FormField name="description" as="textarea" :rows="6" :label="t('newTicket.description')" :placeholder="t('newTicket.descriptionPlaceholder')" />

      <label class="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-themed px-4 py-3 text-sm text-muted">
        <IconBase name="package" :size="18" />
        {{ t('newTicket.attach') }}
        <input type="file" class="hidden" />
      </label>

      <button
        type="submit"
        class="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
      >
        <IconBase name="arrow-right" :size="16" /> {{ t('newTicket.submit') }}
      </button>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, defineComponent, watch, h } from 'vue'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useTicketStore } from '@/stores/tickets'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES, PRIORITIES } from '@/data/catalog'
import FormField from '@/components/ui/FormField.vue'
import IconBase from '@/components/ui/IconBase.vue'
import type { Ticket, TicketPriority } from '@/data/types'

const { t } = useI18n()
usePageTitle(() => t('newTicket.title'))

const store = useTicketStore()
const ui = useUiStore()
const created = ref<Ticket | null>(null)

const initialValues = {
  name: '',
  email: store.draft.email || '',
  subject: store.draft.subject || '',
  categoryId: store.draft.categoryId || '',
  priority: (store.draft.priority || 'medium') as TicketPriority,
  description: store.draft.description || '',
}

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      name: yup.string().required(t('newTicket.errors.name')),
      email: yup.string().email(t('newTicket.errors.email')).required(t('newTicket.errors.email')),
      subject: yup.string().min(4, t('newTicket.errors.subject')).required(t('newTicket.errors.subject')),
      categoryId: yup.string().required(t('newTicket.errors.category')),
      priority: yup.string().required(),
      description: yup.string().min(10, t('newTicket.errors.description')).required(t('newTicket.errors.description')),
    })
  )
)

// Persists the draft whenever the form values change (mirrors React onChange persistence).
const FormSync = defineComponent({
  props: { values: { type: Object, required: true } },
  setup(props) {
    watch(
      () => ({ ...props.values }),
      (v) => {
        store.setDraft({
          subject: v.subject,
          categoryId: v.categoryId,
          priority: v.priority,
          description: v.description,
          email: v.email,
        })
      },
      { deep: true }
    )
    return () => h('div', { style: 'display:none' })
  },
})

function onSubmit(values: Record<string, any>) {
  const ticket = store.createTicket({
    subject: values.subject,
    description: values.description,
    categoryId: values.categoryId,
    priority: values.priority,
    requesterName: values.name,
    requesterEmail: values.email,
  })
  store.clearDraft()
  ui.notifySuccess(t('newTicket.created', { ref: ticket.ref }))
  created.value = ticket
}
</script>
