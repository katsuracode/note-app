import { Search } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import NoteCard from '../../components/NoteCard/index'
import Pagination from '../../components/Pagination/index'
import Spinner from '../../components/Spinner'
import { useNotification } from '../../context/NotificationContext'
import notesAPI from '../../lib/api'
import type { Note } from '../../types/note'
import './index.css'

const Home = () => {
  const [notes, setNotes] = useState<Array<Note>>([])
  const [loading, setLoading] = useState(true)

  const { showNotification } = useNotification()

  const [searchParams, setSearchParams] = useSearchParams()
  const currentPage = parseInt(searchParams.get('page') || '1', 10)

  const [totalPages, setTotalPages] = useState(1)

  const keyword = searchParams.get('search') || ''
  const [inputValue, setInputValue] = useState(keyword)

  const fetchNotes = useCallback(async () => {
    setLoading(true)

    try {
      const data = await notesAPI.getAll({ page: currentPage, search: keyword })
      setNotes(data.notes)
      setTotalPages(data.pagination.totalPages)
    } catch (error) {
      console.error('メモの取得に失敗しました：', error)
      showNotification('error', 'メモの取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }, [currentPage, keyword, showNotification])

  useEffect(() => {
    fetchNotes()
  }, [fetchNotes])

  const deleteNote = async (id: number) => {
    if (window.confirm('このメモを削除してもよろしいでしょうか？')) {
      setLoading(true)
      try {
        await notesAPI.delete(id)
        await fetchNotes()
        showNotification('success', 'メモを削除しました')
      } catch (error) {
        console.error('メモの削除に失敗しました：', error)
        showNotification('error', 'メモの削除に失敗しました')
      } finally {
        setLoading(false)
      }
    }
  }

  const moveToPage = (page: number) => {
    setSearchParams({
      page: page.toString(),
      ...(keyword && { search: keyword }),
    })
  }

  const handleSearch = () => {
    const trimmed = inputValue.trim()
    const params: { page: string; search?: string } = { page: '1' }
    if (trimmed) params.search = trimmed
    setSearchParams(params)
  }

  const getContents = () => {
    if (loading) {
      return (
        <div className='home__notes home__notes--loading'>
          <Spinner />
        </div>
      )
    }

    if (notes.length === 0) {
      return (
        <div className='home__notes home__notes--loading'>
          <p>メモがありません。新しいメモを作成してみましょう。</p>
        </div>
      )
    }

    return (
      <div className='home__notes'>
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} onDelete={deleteNote} />
        ))}
      </div>
    )
  }

  return (
    <div className='home'>
      <div className='home__search'>
        <div className='home__search-input'>
          <Search className='home__search-icon' />
          <input
            type='text'
            placeholder='メモを検索...'
            className='home__search-field'
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button className='home__search-btn' onClick={handleSearch}>
            検索
          </button>
        </div>
      </div>
      {getContents()}
      <Pagination
        currentPage={currentPage}
        onPageChange={moveToPage}
        totalPages={totalPages}
      />
    </div>
  )
}

export default Home
