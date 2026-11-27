import { defineStore } from 'pinia'
import { ref } from 'vue'
import { ARTICLES } from '@/data/mock'
import type { Article } from '@/data/types'

let articleSeq = 1000

const nowDate = () => new Date().toISOString()

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export const useKbStore = defineStore(
  'hd-kb',
  () => {
    const articles = ref<Article[]>([...ARTICLES])
    /** ids the current visitor already voted on, so they can't double-vote */
    const voted = ref<Record<number, 'up' | 'down'>>({})

    function getBySlug(slug: string): Article | undefined {
      return articles.value.find((a) => a.slug === slug)
    }

    function addArticle(
      a: Pick<Article, 'title' | 'excerpt' | 'body' | 'categoryId' | 'author'> & { published?: boolean }
    ): Article {
      const id = ++articleSeq
      const article: Article = {
        id,
        slug: slugify(a.title) || `artigo-${id}`,
        title: a.title,
        excerpt: a.excerpt,
        body: a.body,
        categoryId: a.categoryId,
        author: a.author,
        updatedAt: nowDate(),
        views: 0,
        helpful: 0,
        notHelpful: 0,
        published: a.published ?? true,
      }
      articles.value = [article, ...articles.value]
      return article
    }

    function updateArticle(id: number, patch: Partial<Article>) {
      articles.value = articles.value.map((a) =>
        a.id === id
          ? { ...a, ...patch, slug: patch.title ? slugify(patch.title) : a.slug, updatedAt: nowDate() }
          : a
      )
    }

    function removeArticle(id: number) {
      articles.value = articles.value.filter((a) => a.id !== id)
    }

    function togglePublished(id: number) {
      articles.value = articles.value.map((a) => (a.id === id ? { ...a, published: !a.published } : a))
    }

    /** Record a helpful / not-helpful vote (once per visitor per article). */
    function vote(id: number, kind: 'up' | 'down') {
      if (voted.value[id]) return
      voted.value = { ...voted.value, [id]: kind }
      articles.value = articles.value.map((a) =>
        a.id === id
          ? {
              ...a,
              helpful: a.helpful + (kind === 'up' ? 1 : 0),
              notHelpful: a.notHelpful + (kind === 'down' ? 1 : 0),
            }
          : a
      )
    }

    /** Increment view count (called when an article page mounts). */
    function registerView(id: number) {
      articles.value = articles.value.map((a) => (a.id === id ? { ...a, views: a.views + 1 } : a))
    }

    function reset() {
      articles.value = [...ARTICLES]
      voted.value = {}
    }

    return {
      articles,
      voted,
      getBySlug,
      addArticle,
      updateArticle,
      removeArticle,
      togglePublished,
      vote,
      registerView,
      reset,
    }
  },
  {
    persist: { key: 'hd-kb' },
  }
)
