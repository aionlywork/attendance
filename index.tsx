import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

const employeeNames = [
  'Aarav Mehta', 'Aditi Sharma', 'Akash Verma', 'Alok Bansal', 'Aman Kapoor', 
  'Amrita Nair', 'Anand Iyer', 'Anjali Sinha', 'Ankit Tiwari', 'Anusha Reddy', 
  'Arjun Deshmukh', 'Arpita Das', 'Ashish Malhotra', 'Bhavna Patel', 'Chirag Shah', 
  'Deepa Joshi', 'Devendra Rao', 'Dinesh Choudhary', 'Divya Menon', 'Ekta Bhattacharya', 
  'Farhan Qureshi', 'Garima Gupta', 'Gaurav Khanna', 'Harish Pillai', 'Ishita Ghosh', 
  'Jai Prakash', 'Jatin Oberoi', 'Karan Sethi', 'Kavita Iyer', 'Kritika Singh', 
  'Lakshmi Nair', 'Lalit Patil', 'Mahesh Yadav', 'Meena Raghavan', 'Mohan Das', 
  'Namita Agarwal', 'Neha Bhatia', 'Nikhil Jain', 'Omkar Kulkarni', 'Pallavi Rao', 
  'Parth Joshi', 'Pooja Malhotra', 'Rahul Nanda', 'Rajesh Kumar', 'Rekha Sharma', 
  'Rohan Mukherjee', 'Sameer Chauhan', 'Sanjana Iyer', 'Shreya Pillai', 'Sneha Desai', 
  'Varun Gupta', 'Vikram Shetty'
];

const attendanceTypes = ['WFH', 'WFO', 'CL', 'SL', 'PL'];

type AttendanceStatus = 'WFH' | 'WFO' | 'CL' | 'SL' | 'PL';
type AttendanceState = Partial<Record<string, AttendanceStatus>>;

interface EmployeeCardProps {
  name: string;
  status: AttendanceStatus | undefined;
  onStatusChange: (name: string, status: AttendanceStatus) => void;
}

const EmployeeCard: React.FC<EmployeeCardProps> = ({ name, status, onStatusChange }) => {
  return (
    <div className="employee-card">
      <h2 className="employee-name">{name}</h2>
      <div className="attendance-options">
        {attendanceTypes.map((type) => (
          <button
            key={type}
            className={`attendance-btn ${status === type ? 'selected' : ''}`}
            onClick={() => onStatusChange(name, type as AttendanceStatus)}
            aria-pressed={status === type}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  );
};

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  attendance: AttendanceState;
  employeeNames: string[];
}

const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, attendance, employeeNames }) => {
  const [copyButtonText, setCopyButtonText] = useState('Copy to Clipboard');

  useEffect(() => {
    if (isOpen) {
      setCopyButtonText('Copy to Clipboard');
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  const handleCopyToClipboard = () => {
    // Plain text version (TSV for easy pasting into spreadsheets)
    let reportText = 'Employee Name\tStatus\n';
    employeeNames.forEach(name => {
      const status = attendance[name] || 'Not Marked';
      reportText += `${name}\t${status}\n`;
    });
  
    // HTML version for rich text pasting
    let reportHtml = '<table><thead><tr><th>Employee Name</th><th>Status</th></tr></thead><tbody>';
    employeeNames.forEach(name => {
      const status = attendance[name] || 'Not Marked';
      reportHtml += `<tr><td>${name}</td><td>${status}</td></tr>`;
    });
    reportHtml += '</tbody></table>';
  
    try {
        const htmlBlob = new Blob([reportHtml], { type: 'text/html' });
        const textBlob = new Blob([reportText], { type: 'text/plain' });
        const clipboardItem = new ClipboardItem({
            'text/html': htmlBlob,
            'text/plain': textBlob,
        });
  
        navigator.clipboard.write([clipboardItem]).then(() => {
            setCopyButtonText('Copied!');
            setTimeout(() => setCopyButtonText('Copy to Clipboard'), 2000);
        });
    } catch (err) {
        console.error('Failed to copy using advanced method, falling back to text: ', err);
        navigator.clipboard.writeText(reportText).then(() => {
            setCopyButtonText('Copied!');
            setTimeout(() => setCopyButtonText('Copy to Clipboard'), 2000);
        }).catch(err => {
            console.error('Failed to copy report: ', err);
            setCopyButtonText('Failed to copy');
            setTimeout(() => setCopyButtonText('Copy to Clipboard'), 2000);
        });
    }
  };

  const handleDownloadCsv = () => {
    let csvContent = 'Employee Name,Status\n';
    employeeNames.forEach(name => {
      const status = attendance[name] || 'Not Marked';
      const formattedName = name.includes(',') ? `"${name}"` : name;
      csvContent += `${formattedName},${status}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      const today = new Date();
      const dateString = `${today.getFullYear()}-${(today.getMonth() + 1).toString().padStart(2, '0')}-${today.getDate().toString().padStart(2, '0')}`;
      link.setAttribute("href", url);
      link.setAttribute("download", `attendance-report-${dateString}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="report-title">
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 id="report-title">Daily Attendance Report</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close modal">&times;</button>
        </div>
        <div className="report-table-container">
          <table className="report-table">
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {employeeNames.map(name => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{attendance[name] || 'Not Marked'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="modal-actions">
          <button className="action-btn" onClick={handleCopyToClipboard}>{copyButtonText}</button>
          <button className="action-btn" onClick={handleDownloadCsv}>Download as .csv</button>
          <button className="action-btn" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

const App = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [attendance, setAttendance] = useState<AttendanceState>(() => {
    try {
      const item = window.localStorage.getItem('attendanceData');
      if (!item) return {};
      
      const { date, attendance: savedAttendance } = JSON.parse(item);
      const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
      
      if (date === todayStr) {
        return savedAttendance || {};
      }
      
      return {}; // It's a new day, start fresh
    } catch (error) {
      console.error('Error reading from localStorage', error);
      return {};
    }
  });
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const [today, setToday] = useState(() => new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }));

  useEffect(() => {
    let timerId: number;

    const scheduleDateUpdate = () => {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(now.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      const msUntilMidnight = tomorrow.getTime() - now.getTime();

      timerId = window.setTimeout(() => {
        setToday(new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }));
        scheduleDateUpdate();
      }, msUntilMidnight + 1000);
    };

    scheduleDateUpdate();

    return () => {
      window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const dataToSave = JSON.stringify({ date: todayStr, attendance });
      window.localStorage.setItem('attendanceData', dataToSave);
    } catch (error) {
      console.error('Error writing to localStorage', error);
    }
  }, [attendance]);

  const handleStatusChange = (name: string, status: AttendanceStatus) => {
    setAttendance(prev => ({ ...prev, [name]: status }));
  };

  const filteredEmployees = employeeNames.filter(name =>
    name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <header className="header">
        <h1>Charclays Attendance Tracker</h1>
        <div className="header-controls">
          <p>{today}</p>
          <button className="report-btn" onClick={() => setIsReportModalOpen(true)}>Generate Report</button>
        </div>
      </header>
      <main className="app-container">
        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="Search for an employee..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search for an employee"
          />
        </div>
        <div className="employee-grid">
          {filteredEmployees.map(name => (
            <EmployeeCard
              key={name}
              name={name}
              status={attendance[name]}
              onStatusChange={handleStatusChange}
            />
          ))}
        </div>
      </main>
      <ReportModal 
        isOpen={isReportModalOpen} 
        onClose={() => setIsReportModalOpen(false)}
        attendance={attendance}
        employeeNames={employeeNames}
      />
    </>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<App />);