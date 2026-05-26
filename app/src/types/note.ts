export type Note = {
  id: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface NotesResponse {
  notes: Note[]
  pagination: PageNationResponse
}

export interface PageNationResponse {
  currentPage: number
  totalPages: number
}
