import type { Note, NotesResponse } from '../types/note'
import type { SearchQuery } from '../types/search'

const baseUrl = 'http://localhost:3001'

const defaultOptions = {
  headers: {
    'Content-Type': 'application/json',
  },
}

const apiFetch = async (url: string, options: RequestInit) => {
  return await fetch(`${baseUrl}${url}`, {
    ...defaultOptions,
    ...options,
  })
}

const notesAPI = {
  async create(data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) {
    const result = await apiFetch('/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    })

    if (!result.ok) {
      throw new Error(`メモの作成に失敗しました：${result.status}`)
    }

    return result.json()
  },

  async getAll(params: SearchQuery): Promise<NotesResponse> {
    const searchParams = new URLSearchParams()
    if (params.search) searchParams.append('search', params.search)

    searchParams.append('page', params.page.toString())
    if (params.limit) searchParams.append('limit', params.limit.toString())

    let url = '/notes'

    if (params && Object.keys(params).length > 0) {
      const searchParams = new URLSearchParams(params)
      url = url + `?${searchParams.toString()}`
    }
    const result = await apiFetch(url, { method: 'GET' })

    if (!result.ok) {
      throw new Error(`メモ一覧の取得に失敗しました：${result.status}`)
    }

    return result.json()
  },

  async getById(id: number) {
    const result = await apiFetch(`/notes/${id}`, { method: 'GET' })

    if (!result.ok) {
      throw new Error(`メモの取得に失敗しました：${result.status}`)
    }

    return result.json()
  },

  async update(id: number, data: Omit<Note, 'createdAt' | 'updatedAt'>) {
    const result = await apiFetch(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })

    if (!result.ok) {
      throw new Error(`メモの更新に失敗しました：${result.status}`)
    }

    return result.json()
  },

  async delete(id: number) {
    const result = await apiFetch(`/notes/${id}`, { method: 'DELETE' })

    if (!result.ok) {
      throw new Error(`メモの削除に失敗しました：${result.status}`)
    }

    return result.json()
  },
}

export default notesAPI
