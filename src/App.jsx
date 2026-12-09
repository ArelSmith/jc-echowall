import { BrowserRouter, Routes, Route } from "react-router";
import HomePage from "./pages/HomePage";
import WallPage from "./pages/WallPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/wall" element={<WallPage />} />
      </Routes>
    </BrowserRouter>
  );
}
