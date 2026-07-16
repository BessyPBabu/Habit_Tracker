import { BrowserRouter, Routes, Route } from 'react-router-dom'
import useHabitNotifications from './hooks/useHabitNotifications'
import Landing     from './pages/Landing'
import Today       from './pages/Today'
import HabitDetail from './pages/HabitDetail'
import Focus       from './pages/Focus'
import Habits      from './pages/Habits'

export default function App() {
  useHabitNotifications()
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={<Landing />} />
        <Route path="/today"     element={<Today />} />
        <Route path="/habits"    element={<Habits />} />
        <Route path="/habit/:id" element={<HabitDetail />} />
        <Route path="/focus"     element={<Focus />} />
      </Routes>
    </BrowserRouter>
  )
}