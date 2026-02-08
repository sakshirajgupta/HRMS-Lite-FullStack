import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

// Define base API URL from environment variable
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [newEmployee, setNewEmployee] = useState({
    employee_id: '',
    full_name: '',
    email: '',
    department: '',
  });
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load employees from backend
  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/employees`);
      if (!res.ok) throw new Error('Failed to load employees');
      const data = await res.json();
      setEmployees(data);
    } catch (err) {
      console.error('Fetch error:', err);
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setNewEmployee({ ...newEmployee, [e.target.name]: e.target.value });
  };

  // Email validation regex
  const validateEmail = (email) => {
    if (!email) return false;
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return regex.test(email);
  };

  const handleAddEmployee = async (e) => {
    e.preventDefault();

    if (!newEmployee.employee_id || !newEmployee.full_name || !newEmployee.email) {
      toast.error('Employee ID, Full Name and Email are required');
      return;
    }

    if (!validateEmail(newEmployee.email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_BASE}/api/employees`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEmployee),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to add employee');
      }

      const added = await res.json();
      setEmployees([...employees, added]);
      toast.success('Employee added successfully!');

      setNewEmployee({
        employee_id: '',
        full_name: '',
        email: '',
        department: '',
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (employee_id) => {
    if (!window.confirm('Are you sure you want to delete this employee?')) return;

    try {
      const res = await fetch(`${API_BASE}/api/employees/${employee_id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to delete');
      }

      setEmployees(employees.filter(emp => emp.employee_id !== employee_id));
      toast.success('Employee deleted successfully!');
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold mb-8">Employee Management</h2>

      {/* Add Form */}
      <div className="bg-white p-6 rounded-lg shadow mb-10">
        <h3 className="text-xl font-semibold mb-4">Add New Employee</h3>
        <form onSubmit={handleAddEmployee} className="grid md:grid-cols-2 gap-4">
          <input
            name="employee_id"
            placeholder="Employee ID (e.g. E001)"
            value={newEmployee.employee_id}
            onChange={handleInputChange}
            className="border p-3 rounded"
            required
          />
          <input
            name="full_name"
            placeholder="Full Name"
            value={newEmployee.full_name}
            onChange={handleInputChange}
            className="border p-3 rounded"
            required
          />
          <input
            name="email"
            placeholder="Email"
            value={newEmployee.email}
            onChange={handleInputChange}
            className="border p-3 rounded"
            required
          />
          <input
            name="department"
            placeholder="Department (optional)"
            value={newEmployee.department}
            onChange={handleInputChange}
            className="border p-3 rounded"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className={`md:col-span-2 py-3 rounded font-medium text-white transition ${
              isSubmitting
                ? 'bg-indigo-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isSubmitting ? 'Adding...' : 'Add Employee'}
          </button>
        </form>
      </div>

      {/* Employee List */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-xl font-semibold mb-4">All Employees</h3>

        {loading ? (
          <p className="text-gray-500 text-center py-8">Loading employees...</p>
        ) : employees.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No employees yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Department</th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {employees.map((emp) => (
                  <tr key={emp.employee_id}>
                    <td className="px-6 py-4">{emp.employee_id}</td>
                    <td className="px-6 py-4">{emp.full_name}</td>
                    <td className="px-6 py-4">{emp.email}</td>
                    <td className="px-6 py-4">{emp.department || '-'}</td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDelete(emp.employee_id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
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