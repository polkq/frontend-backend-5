import { Suspense, lazy } from "react";
import { Link, Route, Routes } from "react-router-dom";
import HomePage from "./pages/HomePage";
import LandingPage from "./pages/LandingPage";

const AboutPage = lazy(() => import("./pages/AboutPage"));

export default function App() {
  return (
    <div className="app">
      <header>
        <h1>КР5: Практики 25-28</h1>
        <nav className="nav">
          <Link to="/">Лендинг</Link>
          <Link to="/home">Главная</Link>
          <Link to="/about">О нас (lazy)</Link>
        </nav>
      </header>

      <main className="content">
        <Suspense fallback={<p>Загрузка ленивого маршрута...</p>}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
