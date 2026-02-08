import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('Present');
  const [loadingEmployees, setLoadingEmployees] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(false);
  const [isMarking, setIsMarking] = useState(false);

  // Load employees once on mount
  useEffect(() => {
    fetchEmployees();
  }, []);

  // Load attendance when employee is selected
  useEffect(() => {
    if (selectedEmployeeId) {
      fetchAttendanceForEmployee(selectedEmployeeId);
    } else {
      setAttendanceRecords([]);
      setLoadingAttendance(false);
    }
  }, [selectedEmployeeId]);

  const fetchEmployees = async () => {
    try {
      setLoadingEmployees(true);
      const res = await fetch('http://localhost:5001/api/employees');
      if (!res.ok) throw new Error('Failed to load employees');
      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      console.error('Employees fetch error:', err);
      toast.error('Failed to load employees');
    } finally {
      setLoadingEmployees(false);
    }
  };

  const fetchAttendanceForEmployee = async (employeeId) => {
    try {
      setLoadingAttendance(true);
      const res = await fetch(`http://localhost:5001/api/attendance?employee_id=${employeeId}`);
      if (!res.ok) throw new Error('Failed to load attendance');
      const data = await res.json();
      setAttendanceRecords(data);
    } catch (err) {
      console.error('Attendance fetch error:', err);
      toast.error('Failed to load attendance records');
    } finally {
      setLoadingAttendance(false);
    }
  };

  const handleMarkAttendance = async (e) => {
    e.preventDefault();

    if (!selectedEmployeeId || !date) {
      toast.error('Please select employee and date');
      return;
    }

    // Client-side duplicate check (extra safety)
    const alreadyMarked = attendanceRecords.some(
      (r) => r.employee_id === selectedEmployeeId && r.date === date
    );

    if (alreadyMarked) {
      toast.error('Attendance already marked for this date');
      return;
    }

    const newRecord = {
      employee_id: selectedEmployeeId, // consistent with backend field name
      date,
      status,
    };

    setIsMarking(true);

    try {
      const res = await fetch('http://localhost:5001/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRecord),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to mark attendance');
      }

      const addedRecord = await res.json();

      // Add to local state (optimistic update)
      setAttendanceRecords((prev) => [...prev, addedRecord]);

      toast.success(`Marked ${status} for ${selectedEmployee?.full_name || 'selected employee'}`);

      // Clear form
      setDate('');
      setStatus('Present');
    } catch (err) {
      toast.error(err.message || 'Error marking attendance');
    } finally {
      setIsMarking(false);
    }
  };

  const selectedEmployee = employees.find((e) => e.employee_id === selectedEmployeeId);
  const selectedRecords = attendanceRecords.filter(
    (r) => r.employee_id === selectedEmployeeId
  );

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-8">Attendance Management</h2>

      {/* Mark Attendance Form */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-10">
        <h3 className="text-xl font-semibold mb-6">Mark Attendance</h3>

        <form onSubmit={handleMarkAttendance} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              disabled={loadingEmployees || isMarking}
              className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
              required
            >
              <option value="">Select Employee</option>
              {employees.map((emp) => (
                <option key={emp.employee_id} value={emp.employee_id}>
                  {emp.full_name} ({emp.employee_id})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
              required
              disabled={isMarking}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <div className="flex items-center space-x-8 mt-2">
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Present"
                  checked={status === 'Present'}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mr-2"
                  disabled={isMarking}
                />
                Present
              </label>
              <label className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Absent"
                  checked={status === 'Absent'}
                  onChange={(e) => setStatus(e.target.value)}
                  className="mr-2"
                  disabled={isMarking}
                />
                Absent
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isMarking || !selectedEmployeeId || !date}
            className={`md:col-span-3 py-3 px-8 rounded-lg font-semibold text-white transition mt-4 ${
              isMarking || !selectedEmployeeId || !date
                ? 'bg-green-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 active:bg-green-800'
            }`}
          >
            {isMarking ? 'Marking...' : 'Mark Attendance'}
          </button>
        </form>
      </div>

      {/* Attendance History */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-semibold mb-6">
          Attendance History {selectedEmployee ? `for ${selectedEmployee.full_name}` : ''}
        </h3>

        {!selectedEmployeeId ? (
          <p className="text-gray-500 text-center py-12 italic">
            Select an employee to view their attendance records.
          </p>
        ) : loadingAttendance ? (
          <p className="text-gray-500 text-center py-12">Loading records...</p>
        ) : selectedRecords.length === 0 ? (
          <p className="text-gray-500 text-center py-12 italic">
            No attendance records found for this employee yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {selectedRecords.map((record, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-900">{record.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-4 py-1 inline-block rounded-full text-sm font-medium ${
                          record.status === 'Present'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}