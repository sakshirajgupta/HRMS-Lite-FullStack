import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 py-12">
      <div className="text-center max-w-4xl w-full">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
          Welcome to HR Lite
        </h1>
        <p className="text-lg md:text-xl text-gray-600 mb-12">
          A simple, modern tool for managing employees and tracking attendance
        </p>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-8">
          {/* Employees Card */}
          <Link
            to="/employees"
            className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 flex flex-col items-center text-center hover:-translate-y-1"
          >
            <div className="text-6xl md:text-7xl mb-6">👥</div>
            <h3 className="text-2xl font-semibold text-indigo-700 mb-3 group-hover:text-indigo-800 transition-colors">
              Manage Employees
            </h3>
            <p className="text-gray-600">
              Add, edit, view, and remove employee records with ease
            </p>
          </Link>

          {/* Attendance Card */}
          <Link
            to="/attendance"
            className="group bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 flex flex-col items-center text-center hover:-translate-y-1"
          >
            <div className="text-6xl md:text-7xl mb-6">📅</div>
            <h3 className="text-2xl font-semibold text-indigo-700 mb-3 group-hover:text-indigo-800 transition-colors">
              Attendance Management
            </h3>
            <p className="text-gray-600">
              Mark daily attendance, view history, and track records
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}