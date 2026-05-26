import express, { Request, Response } from 'express'
import cors from 'cors'
import sqlite3 from 'sqlite3'
import { open, Database } from 'sqlite'

// 型定義
interface Note {
  id: number
  title: string
  content: string
  createdAt: string
  updatedAt: string
}

interface CreateNoteRequest {
  title: string
  content: string
}

interface UpdateNoteRequest {
  title?: string
  content?: string
}

interface PaginationInfo {
  currentPage: number
  totalPages: number
}

interface NotesResponse {
  notes: Note[]
  pagination: PaginationInfo
}

interface ErrorResponse {
  error: string
  details?: string
}

interface DeleteResponse {
  success: boolean
}

interface CountResult {
  total: number
}

// Express設定
const app = express()
const START_PORT = 3001
const MAX_PORT = 3011

app.use(cors())
app.use(express.json())

let db: Database

const initialNotes: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    title: 'コードの品質について',
    content:
      '「どんなバカでも、コンピューターが理解できるコードは書ける。優れたプログラマーは、人間が理解できるコードを書く。」',
  },
  {
    title: '完璧を求めることについて',
    content:
      '「完璧を達成するのは、付け加えるものが何もなくなった時ではなく、取り除くものが何もなくなった時である。」',
  },
  {
    title: 'デバッグの本質',
    content:
      '「デバッグは、最初にコードを書く時の2倍は難しい。だから、コードを書く時に賢さを限界まで使ったなら、デバッグする時には力不足だ。」',
  },
  {
    title: 'エラーハンドリングの重要性',
    content:
      '「エラーは何も言わずに過ぎ去ってはいけない。明示的に黙らされていない限りは。」',
  },
  {
    title: '単純さの価値',
    content: '「単純さは究極の洗練である。」 ',
  },
  {
    title: 'プログラマーの心得',
    content:
      '「優れたプログラマーになるための最も重要な特質は、自分のミスを認める能力である。」 - ブルックス',
  },
  {
    title: 'コードレビューについて',
    content:
      '「コードレビューは、バグを見つけるためだけでなく、知識を共有し、より良いコードを書く方法を学ぶためにある。」',
  },
  {
    title: '継続的改善',
    content:
      '「ソフトウェアは庭のようなものだ。継続的に手入れをしなければ、雑草が生い茂ってしまう。」',
  },
  {
    title: 'チームワークの重要性',
    content:
      '「一人では何もできない。しかし、みんなで力を合わせれば、驚くべきことができる。」',
  },
  {
    title: '学び続けることの大切さ',
    content:
      '「プログラミングの世界では、学習を止めた瞬間から、あなたは時代遅れになり始める。技術は常に進化している。」',
  },
]

async function insertInitialData(db: Database): Promise<void> {
  await db.exec(`
    CREATE TABLE notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  console.log('初期データを挿入しています...')

  for (const note of initialNotes) {
    await db.run('INSERT INTO notes (title, content) VALUES (?, ?)', [
      note.title,
      note.content,
    ])
  }

  console.log(`初期データ ${initialNotes.length} 件を挿入しました`)
}

async function initializeDb(): Promise<void> {
  try {
    console.log('データベースに接続しています...')
    db = await open({
      filename: './database.sqlite',
      driver: sqlite3.Database,
    })
    console.log('データベース接続が確立されました')

    const tableExists = await db.get<{ name: string }>(`
      SELECT name FROM sqlite_master
      WHERE type='table' AND name='notes'
    `)

    if (!tableExists) {
      console.log('データベースを初期化しています...')
      await insertInitialData(db)
      console.log('データベースが初期化されました')
    } else {
      console.log('既存のデータベースを使用します')
    }
  } catch (error) {
    console.error('データベースの初期化に失敗しました:', error)
    throw error
  }
}

// ルート定義
app.get(
  '/notes',
  async (req: Request, res: Response<NotesResponse | ErrorResponse>) => {
    try {
      const page = parseInt(req.query.page as string) || 1
      const limit = parseInt(req.query.limit as string) || 9
      const search = (req.query.search as string) || ''
      const offset = (page - 1) * limit

      let notesQuery = 'SELECT * FROM notes'
      let countQuery = 'SELECT COUNT(*) as total FROM notes'
      let queryParams: (string | number)[] = []

      if (search) {
        const searchCondition = ' WHERE title LIKE ? OR content LIKE ?'
        notesQuery += searchCondition
        countQuery += searchCondition
        const searchParam = `%${search}%`
        queryParams = [searchParam, searchParam]
      }

      notesQuery += ' ORDER BY updatedAt DESC LIMIT ? OFFSET ?'
      queryParams.push(limit, offset)

      const notes = await db.all<Note[]>(notesQuery, queryParams)
      const countResult = await db.get<CountResult>(
        countQuery,
        search ? [`%${search}%`, `%${search}%`] : [],
      )

      if (!countResult) {
        throw new Error('Failed to get count')
      }

      const totalItems = countResult.total
      const totalPages = Math.ceil(totalItems / limit)

      res.json({
        notes,
        pagination: {
          currentPage: page,
          totalPages: totalPages,
        },
      })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Internal Server Error' })
    }
  },
)

app.get(
  '/notes/:id',
  async (req: Request, res: Response<Note | ErrorResponse>) => {
    try {
      const { id } = req.params
      const note = await db.get<Note>('SELECT * FROM notes WHERE id = ?', id)

      if (!note) {
        return res.status(404).json({ error: 'Note not found' })
      }

      res.json(note)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Internal Server Error' })
    }
  },
)

app.post(
  '/notes',
  async (
    req: Request<{}, {}, CreateNoteRequest>,
    res: Response<Note | ErrorResponse>,
  ) => {
    try {
      console.log('POST /notes - リクエストボディ:', req.body)
      const { title, content } = req.body

      if (!title || !content) {
        console.log('タイトルまたは内容が不足しています')
        return res.status(400).json({ error: 'Title and content are required' })
      }

      if (!db) {
        console.error('データベースが初期化されていません')
        return res.status(500).json({ error: 'Database not available' })
      }

      console.log('ノートを作成しています:', { title, content })
      const result = await db.run(
        'INSERT INTO notes (title, content) VALUES (?, ?)',
        [title, content],
      )
      console.log('作成結果:', result)

      if (result.lastID === undefined) {
        throw new Error('Failed to get lastID')
      }

      const newNote = await db.get<Note>(
        'SELECT * FROM notes WHERE id = ?',
        result.lastID,
      )
      console.log('作成されたノート:', newNote)
      res.status(201).json(newNote!)
    } catch (error) {
      console.error('ノート作成エラー:', error)
      res.status(500).json({
        error: 'Internal Server Error',
        details: error instanceof Error ? error.message : 'Unknown error',
      })
    }
  },
)

app.put(
  '/notes/:id',
  async (
    req: Request<{ id: string }, {}, UpdateNoteRequest>,
    res: Response<Note | ErrorResponse>,
  ) => {
    try {
      const { id } = req.params
      const { title, content } = req.body

      const existingNote = await db.get<Note>(
        'SELECT * FROM notes WHERE id = ?',
        id,
      )
      if (!existingNote) {
        return res.status(404).json({ error: 'Note not found' })
      }

      const updatedTitle = title || existingNote.title
      const updatedContent = content || existingNote.content

      await db.run(
        'UPDATE notes SET title = ?, content = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
        [updatedTitle, updatedContent, id],
      )

      const updatedNote = await db.get<Note>(
        'SELECT * FROM notes WHERE id = ?',
        id,
      )
      res.json(updatedNote!)
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Internal Server Error' })
    }
  },
)

app.delete(
  '/notes/:id',
  async (
    req: Request<{ id: string }>,
    res: Response<DeleteResponse | ErrorResponse>,
  ) => {
    try {
      const { id } = req.params
      const result = await db.run('DELETE FROM notes WHERE id = ?', id)

      if (result.changes === 0) {
        return res.status(404).json({ error: 'Note not found' })
      }

      res.json({ success: true })
    } catch (error) {
      console.error(error)
      res.status(500).json({ error: 'Internal Server Error' })
    }
  },
)

// サーバー起動関数
function tryPort(port: number): Promise<ReturnType<typeof app.listen>> {
  return new Promise((resolve, reject) => {
    const server = app
      .listen(port)
      .on('listening', () => {
        console.log(`サーバーが http://localhost:${port} で起動しています`)
        resolve(server)
      })
      .on('error', (error: NodeJS.ErrnoException) => {
        if (error.code === 'EADDRINUSE') {
          reject(error)
        } else {
          console.error(`ポート ${port} でエラーが発生しました:`, error)
          reject(error)
        }
      })
  })
}

async function startServer(): Promise<void> {
  for (let port = START_PORT; port <= MAX_PORT; port++) {
    try {
      console.log(`ポート ${port} で起動を試みています...`)
      await tryPort(port)
      return
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'EADDRINUSE'
      ) {
        console.log(`ポート ${port} は既に使用されています`)
        if (port === MAX_PORT) {
          console.error(
            `\nエラー: ポート ${START_PORT} から ${MAX_PORT} まですべて使用中です`,
          )
          console.error('他のアプリケーションを停止してから再度お試しください')
          process.exit(1)
        }
        continue
      } else {
        console.error('予期しないエラーが発生しました:', error)
        process.exit(1)
      }
    }
  }
}

// アプリケーション起動
initializeDb()
  .then(() => {
    startServer()
  })
  .catch((error) => {
    console.error('データベースの初期化に失敗しました:', error)
    process.exit(1)
  })
