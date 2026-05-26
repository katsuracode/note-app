import { ChevronLeft, ChevronRight } from 'lucide-react'
import './index.css'

type PaginationProps = {
  currentPage: number
  onPageChange: (currentPage: number) => void
  totalPages: number
}

const Pagination = ({
  currentPage,
  onPageChange,
  totalPages,
}: PaginationProps) => {
  if (totalPages <= 1) return null

  return (
    <div className='pagination'>
      <button
        className='pagination__nav'
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <ChevronLeft className='pagination__nav-icon' />
        前へ
      </button>

      <div className='pagination__info'>
        {currentPage} / {totalPages}
      </div>

      <button
        className='pagination__nav'
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        次へ
        <ChevronRight className='pagination__nav-icon' />
      </button>
    </div>
  )
}

export default Pagination
