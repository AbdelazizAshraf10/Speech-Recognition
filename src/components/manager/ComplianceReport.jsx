import React, { useState, useEffect } from "react";
import { saveAs } from "file-saver";
import axios from 'axios';
import { Navigate } from "react-router-dom";

const ComplianceReport = () => {
  const [reportData, setReportData] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPayments, setTotalPayments] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [dateRange, setDateRange] = useState("Last 30 Days");
  const [paymentStatus, setPaymentStatus] = useState("All");
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userId = localStorage.getItem('user_id');
        const token = localStorage.getItem('token');
        if (!userId || !token) {
          console.error('No user_id or token found in localStorage');
          return;
        }

        const rangeMap = {
          "Last 7 Days": 7,
          "Last 15 Days": 15,
          "Last 30 Days": 30,
          "Last 90 Days": 90,
        };
        const range = rangeMap[dateRange] || 30;

        const response = await axios.post('http://127.0.0.1:8000/api/financial-report', {
          user_id: parseInt(userId),
          range,
          payment_status: paymentStatus.toLowerCase()
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = response.data;
        setReportData(data.payments_data);

        setTotalUsers(data.total_users || 0);
        setTotalPayments(data.total_payments || 0);
        setTotalAmount(data.total_amount ? parseFloat(data.total_amount.replace('EGP', '').trim()) : 0);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [dateRange, paymentStatus]);

  const exportToCSV = () => {
    const headers = ["User ID,Username,Payment ID,Amount,Payment Date,Status,Plan Tier,Start Date,End Date"];
    const rows = reportData.map(entry =>
      `${entry.user_id},${entry.user_name},${entry.payment_id},${entry.payment_amount},${entry.payment_date},${entry.payment_status},${entry.plan_name},${entry.start_date},${entry.end_date}`
    );
    const csvContent = [headers.join(), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `Compliance_Report_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  if (selectedReport) {
    return <Navigate to={selectedReport} replace />;
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold text-center mb-2">Compliance & Financial Report</h1>
      <p className="text-center text-gray-600 mb-6">Audit approved payments and active subscriptions for compliance. Last updated: Jun 5, 2025, 07:03 AM</p>

      <div className="flex items-center justify-between mb-6">
        <div className="flex space-x-4">
          <div>
            <label className="mr-2 text-sm font-medium">Reports</label>
            <select
              className="p-2 border rounded-md"
              onChange={(e) => {
                const value = e.target.value;
                if (value) {
                  setSelectedReport(value);
                }
              }}
            >
              <option value="">Select Report</option>
              <option value="/manager">Descriptive Report</option>
              <option value="/manager-Explanatory">Explanatory Report</option>
              <option value="/manager-ComplianceReport">Compliance Report</option>
            </select>
          </div>

          <div>
            <label className="mr-2 text-sm font-medium">Date Range</label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="p-2 border rounded-md"
            >
              <option>Last 7 Days</option>
              <option>Last 15 Days</option>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
            </select>
          </div>
          <div>
            <label className="mr-2 text-sm font-medium">Payment Status</label>
            <select
              value={paymentStatus}
              onChange={(e) => setPaymentStatus(e.target.value)}
              className="p-2 border rounded-md"
            >
              <option>All</option>
              <option>Approved</option>
              <option>Pending</option>
              <option>declined</option>
            </select>
          </div>
        </div>
        <div className="flex space-x-4">
          <button onClick={exportToCSV} className="bg-blue-500 text-white px-4 py-2 rounded-md">Export CSV</button>
        </div>
      </div>

      <div className="grid grid-cols-3 text-center gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg text-gray-500 font-semibold">Total Users</h3>
          <p className="text-3xl text-blue-500 font-bold">{totalUsers}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg text-gray-500 font-semibold">Total Payments</h3>
          <p className="text-3xl text-blue-500 font-bold">{totalPayments}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Total Amount</h3>
          <p className="text-3xl text-blue-500 font-bold">{totalAmount.toFixed(2)} EGP</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <h3 className="text-lg font-semibold mb-2">Key Insights</h3>
        <ul className="list-disc pl-5 text-gray-700">
          <li>All displayed payments are approved and within the selected date range.</li>
          <li>Some subscriptions are due within 7 days; consider follow-up.</li>
        </ul>
      </div>

      <div className="bg-white p-4 text-center rounded-lg shadow">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">User ID</th>
              <th className="p-2 border">Username</th>
              <th className="p-2 border">Payment ID</th>
              <th className="p-2 border">Amount</th>
              <th className="p-2 border">Payment Date</th>
              <th className="p-2 border">Status</th>
              <th className="p-2 border">Plan Tier</th>
              <th className="p-2 border">Start Date</th>
              <th className="p-2 border">End Date</th>
            </tr>
          </thead>
          <tbody>
            {reportData.map((entry, index) => (
              <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                <td className="p-2 border">{entry.user_id}</td>
                <td className="p-2 border">{entry.user_name}</td>
                <td className="p-2 border">{entry.payment_id}</td>
                <td className="p-2 border">{entry.payment_amount}</td>
                <td className="p-2 border">{entry.payment_date}</td>
                <td className="p-2 border">{entry.payment_status}</td>
                <td className="p-2 border">{entry.plan_name}</td>
                <td className="p-2 border">{entry.start_date}</td>
                <td className="p-2 border">{entry.end_date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ComplianceReport;