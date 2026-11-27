<template>
  <div>
    <PageHeader :title="t('kbManage.title')" :subtitle="t('kbManage.subtitle')">
      <template #action>
        <button
          type="button"
          class="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="openNew"
        >
          <IconBase name="plus" :size="16" /> {{ t('kbManage.new') }}
        </button>
      </template>
    </PageHeader>

    <DataTable :columns="columns" :data="kb.articles" :page-size="8" />

    <ModalBase
      v-model="modalOpen"
      :title="editing ? t('kbManage.editTitle') : t('kbManage.newTitle')"
      size="lg"
    >
      <Form
        v-slot="{ values, setFieldValue }"
        :validation-schema="schema"
        :initial-values="initialValues"
        class="space-y-4"
        @submit="onSubmit"
      >
        <FormField name="title" :label="t('kbManage.fields.title')" />
        <FormField name="categoryId" as="select" :label="t('kbManage.fields.category')">
          <option value="">{{ t('newTicket.selectCategory') }}</option>
          <option v-for="c in CATEGORIES" :key="c.id" :value="c.id">{{ t(`categories.${c.nameKey}`) }}</option>
        </FormField>
        <FormField name="excerpt" :label="t('kbManage.fields.excerpt')" />
        <FormField name="body" as="textarea" :rows="6" :label="t('kbManage.fields.body')" />
        <label class="flex items-center justify-between rounded-lg border border-themed p-3">
          <span class="text-sm font-medium text-body">{{ t('kbManage.fields.published') }}</span>
          <SwitchToggle :model-value="values.published" @update:model-value="setFieldValue('published', $event)" />
        </label>
        <div class="flex justify-end gap-2 pt-2">
          <button
            type="button"
            class="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="modalOpen = false"
          >
            {{ t('common.cancel') }}
          </button>
          <button type="submit" class="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600">
            {{ t('common.save') }}
          </button>
        </div>
      </Form>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { h, ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Form } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as yup from 'yup'
import type { ColumnDef } from '@tanstack/vue-table'
import { usePageTitle } from '@/composables/usePageTitle'
import { useKbStore } from '@/stores/kb'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import { CATEGORIES, getCategory } from '@/data/catalog'
import { formatDate } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader.vue'
import DataTable from '@/components/ui/DataTable.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Badge from '@/components/ui/Badge.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'
import type { Article } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('kbManage.title'))

const kb = useKbStore()
const auth = useAuthStore()
const ui = useUiStore()

const modalOpen = ref(false)
const editing = ref<Article | null>(null)

const schema = computed(() =>
  toTypedSchema(
    yup.object({
      title: yup.string().required(t('kbManage.errors.title')),
      categoryId: yup.string().required(t('kbManage.errors.category')),
      excerpt: yup.string().required(t('kbManage.errors.excerpt')),
      body: yup.string().min(10, t('kbManage.errors.body')).required(t('kbManage.errors.body')),
    })
  )
)

const initialValues = computed(() => ({
  title: editing.value?.title ?? '',
  categoryId: editing.value?.categoryId ?? '',
  excerpt: editing.value?.excerpt ?? '',
  body: editing.value?.body ?? '',
  published: editing.value?.published ?? true,
}))

const columns = computed<ColumnDef<Article, any>[]>(() => [
  {
    accessorKey: 'title',
    header: t('kbManage.columns.title'),
    cell: ({ row }) =>
      h('div', [
        h('p', { class: 'font-medium text-heading' }, row.original.title),
        h('p', { class: 'text-xs text-muted' }, t('kbManage.updatedOn', { date: formatDate(row.original.updatedAt, locale.value) })),
      ]),
  },
  {
    accessorKey: 'categoryId',
    header: t('kbManage.columns.category'),
    cell: ({ row }) => t(`categories.${getCategory(row.original.categoryId).nameKey}`),
  },
  {
    accessorKey: 'views',
    header: t('kbManage.columns.views'),
    cell: ({ row }) => h('span', { class: 'text-muted' }, row.original.views.toLocaleString()),
  },
  {
    accessorKey: 'published',
    header: t('kbManage.columns.status'),
    cell: ({ row }) =>
      h(Badge, { color: row.original.published ? 'success' : 'gray' }, () =>
        row.original.published ? t('kbManage.published') : t('kbManage.draft')
      ),
  },
  {
    id: 'actions',
    header: '',
    cell: ({ row }) =>
      h('div', { class: 'flex justify-end gap-1' }, [
        h(
          'button',
          {
            type: 'button',
            class: 'rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800',
            'aria-label': t('kbManage.togglePublish'),
            onClick: () => kb.togglePublished(row.original.id),
          },
          [h(IconBase, { name: row.original.published ? 'eye-off' : 'eye', size: 16 })]
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'rounded-md p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800',
            'aria-label': t('common.edit'),
            onClick: () => openEdit(row.original),
          },
          [h(IconBase, { name: 'edit', size: 16 })]
        ),
        h(
          'button',
          {
            type: 'button',
            class: 'rounded-md p-1.5 text-muted hover:bg-error-50 hover:text-error-600 dark:hover:bg-error-500/10',
            'aria-label': t('common.delete'),
            onClick: () => {
              kb.removeArticle(row.original.id)
              ui.notifySuccess(t('kbManage.removed'))
            },
          },
          [h(IconBase, { name: 'trash', size: 16 })]
        ),
      ]),
  },
])

function openNew() {
  editing.value = null
  modalOpen.value = true
}
function openEdit(article: Article) {
  editing.value = article
  modalOpen.value = true
}

function onSubmit(values: Record<string, any>) {
  if (editing.value) {
    kb.updateArticle(editing.value.id, values)
    ui.notifySuccess(t('kbManage.updated'))
  } else {
    kb.addArticle({
      title: values.title,
      categoryId: values.categoryId,
      excerpt: values.excerpt,
      body: values.body,
      published: values.published,
      author: auth.user?.name ?? 'Agente',
    })
    ui.notifySuccess(t('kbManage.created'))
  }
  modalOpen.value = false
}
</script>
