import { createContext, useState, useContext } from 'react';

const EmployeeContext = createContext(null); // null is better than undefined for debugging

export function EmployeeProvider({ children }) {
  const [employees, setEmployees] = useState([
    { id: 'E001', name: 'Amit Sharma', email: 'amit@example.com', department: 'IT' },
    { id: 'E002', name: 'Priya Singh', email: 'priya@example.com', department: 'HR' },
  ]);

  const addEmployee = (newEmp) => {
    // Prevent duplicate ID
    if (employees.some((emp) => emp.id === newEmp.id)) {
      alert('Employee ID already exists!');
      return false; // return false to indicate failure
    }

    // Optional: simple email format check (basic)
    if (newEmp.email && !newEmp.email.includes('@')) {
      alert('Please enter a valid email address');
      return false;
    }

    setEmployees((prev) => [...prev, newEmp]);
    return true; // success
  };

  const deleteEmployee = (id) => {
    setEmployees((prev) => prev.filter((emp) => emp.id !== id));
  };

  const value = {
    employees,
    addEmployee,
    deleteEmployee,
  };

  return (
    <EmployeeContext.Provider value={value}>
      {children}
    </EmployeeContext.Provider>
  );
}

// Custom hook with safety check
export const useEmployees = () => {
  const context = useContext(EmployeeContext);

  if (!context) {
    throw new Error('useEmployees must be used within an EmployeeProvider');
  }

  return context;
};