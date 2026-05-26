import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './App.css'
import NewNote from './pages/NewNote'
import Home from './pages/Home'
import NoteDetail from './pages/NoteDetail'
import Layout from './components/Layout'
import { NotificationProvider } from './context/NotificationContext'

const App = () => {
  return (
    <>
      <NotificationProvider>
        {' '}
        <BrowserRouter>
          <Routes>
            <Route path='/' element={<Layout />}>
              <Route index element={<Home />} />
              <Route path='/new' element={<NewNote />} />
              <Route path='/notes/:id' element={<NoteDetail />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </>
  )
}

export default App
