import React, { useState, useEffect } from "react";
import { Bar, Line } from "react-chartjs-2";
import { saveAs } from "file-saver";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import axios from 'axios';
import { Navigate } from "react-router-dom";

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Tooltip, Legend);

const ExplanatoryReport = () => {
  const [tierData, setTierData] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [barChartData, setBarChartData] = useState({
    labels: [],
    datasets: [{ label: "User Count", data: [], backgroundColor: "#60a5fa" }],
  });
  const [metric, setMetric] = useState("Transcriptions");
  const [dateRange, setDateRange] = useState("Last 90 Days");
  const [subscriptionPlanFilter, setSubscriptionPlanFilter] = useState("All");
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
          "Last 30 Days": 30,
          "Last 90 Days": 90,
        };
        const range = rangeMap[dateRange] || 90;

        const response = await axios.post('http://127.0.0.1:8000/api/explantory-report', {
          user_id: parseInt(userId),
          range,
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = response.data;
        setTierData(data.stats);

        setTotalUsers(data.total_users || 0);

        setBarChartData({
          labels: data.stats.map(entry => entry.plan),
          datasets: [{
            label: "User Count",
            data: data.stats.map(entry => entry.total_users),
            backgroundColor: "#60a5fa",
          }],
        });
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [dateRange, subscriptionPlanFilter]);

  const exportToCSV = () => {
    const headers = ["Plan,User Count,Transcriptions,Translations"];
    const rows = tierData.map(entry =>
      `${entry.plan},${entry.total_users},${entry.transcription_count},${entry.translation_count}`
    );
    const csvContent = [headers.join(), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `User_Activity_Insights_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  if (selectedReport) {
    return <Navigate to={selectedReport} replace />;
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold text-center mb-4">Explanatory Report: User Activity Insights</h1>
      <p className="text-center text-gray-600 mb-6">Understand trends in transcription and translation usage across subscription tiers with explanations for observed patterns.</p>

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
        </div>
        <button onClick={exportToCSV} className="bg-blue-500 text-white px-4 py-2 rounded-md">Export to CSV</button>
      </div>

      <div className="grid grid-cols-1 text-center gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Total Users</h3>
          <p className="text-3xl text-blue-400 font-bold">{totalUsers}</p>
          <p className="text-sm text-gray-500">Number of active users in selected tiers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Metric by Tier</h3>
          <div className="h-64">
            <Bar data={barChartData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow">
        <table className="min-w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 border">Plan Tier</th>
              <th className="p-2 border">User Count</th>
              <th className="p-2 border">Transcriptions</th>
              <th className="p-2 border">Translations</th>
            </tr>
          </thead>
          <tbody>
            {tierData.map((entry, index) => (
              <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                <td className="p-2 border">{entry.plan}</td>
                <td className="p-2 border">{entry.total_users}</td>
                <td className="p-2 border">{entry.transcription_count}</td>
                <td className="p-2 border">{entry.translation_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ExplanatoryReport;