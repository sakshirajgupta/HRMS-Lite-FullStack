import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="text-center">
      <h2 className="text-4xl font-bold text-gray-800 mb-6">
        Welcome to HR Lite
      </h2>
      <p className="text-xl text-gray-600 mb-12">
        Simple tool for managing employees and attendance
      </p>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {/* Employees Card */}
        <Link
          to="/employees"
          className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200 group"
        >
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-2xl font-semibold text-indigo-700 mb-3">
            Manage Employees
          </h3>
          <p className="text-gray-600">
            Add, view, and remove employee records
          </p>
        </Link>

        {/* Attendance Card – only ONE block */}
        <Link
          to="/attendance"
          className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200 group"
        >
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-2xl font-semibold text-indigo-700 mb-3">
            Attendance Management
          </h3>
          <p className="text-gray-600">
            Mark daily attendance and view records
          </p>
        </Link>
      </div>
    </div>
  );
}