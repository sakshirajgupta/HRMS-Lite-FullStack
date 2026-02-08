import { Routes, Route, NavLink } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Employees from './pages/Employees.jsx';
import Attendance from './pages/Attendance.jsx';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header / Navigation */}
      <header className="bg-indigo-700 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🧑‍💼</span>
            <h1 className="text-2xl font-bold">HR Lite</h1>
          </div>

          <nav className="space-x-10">
            <NavLink
              to="/"
              className={({ isActive }) =>
                isActive
                  ? "font-semibold bg-indigo-800 px-4 py-2 rounded-md"
                  : "hover:bg-indigo-600 px-4 py-2 rounded-md transition-colors"
              }
            >
              Home
            </NavLink>

            <NavLink
              to="/employees"
              className={({ isActive }) =>
                isActive
                  ? "font-semibold bg-indigo-800 px-4 py-2 rounded-md"
                  : "hover:bg-indigo-600 px-4 py-2 rounded-md transition-colors"
              }
            >
              Employees
            </NavLink>

            <NavLink
              to="/attendance"
              className={({ isActive }) =>
                isActive
                  ? "font-semibold bg-indigo-800 px-4 py-2 rounded-md"
                  : "hover:bg-indigo-600 px-4 py-2 rounded-md transition-colors"
              }
            >
              Attendance
            </NavLink>
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-grow max-w-6xl mx-auto px-6 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/attendance" element={<Attendance />} />

          <Route
            path="*"
            element={
              <div className="text-center py-20">
                <h2 className="text-5xl font-bold text-gray-700 mb-4">404</h2>
                <p className="text-2xl text-gray-600">
                  Oops! Page not found
                </p>
                <NavLink
                  to="/"
                  className="mt-8 inline-block bg-indigo-600 text-white px-8 py-4 rounded-lg font-semibold hover:bg-indigo-700"
                >
                  Go back to Home
                </NavLink>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;