import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import HomePage from "./pages/HomePage";
import WallPage from "./pages/WallPage";
import NoteDetailPage from "./pages/NoteDetailPage";
import AdminPage from "./pages/AdminPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/wall" element={<Navigate to="/wall/ibadah-1" replace />} />
        <Route path="/wall/ibadah-1" element={<WallPage session="ibadah-1" />} />
        <Route path="/wall/ibadah-2" element={<WallPage session="ibadah-2" />} />
        <Route path="/note/:id" element={<NoteDetailPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}