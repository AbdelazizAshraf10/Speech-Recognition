import React, { useState, useEffect } from "react";
import { Line, Pie } from "react-chartjs-2";
import { saveAs } from "file-saver";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import axios from 'axios';
import { Navigate } from "react-router-dom";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend);

const ManagerReports = () => {
  const [userData, setUserData] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [subscribedUsers, setSubscribedUsers] = useState(0);
  const [dateRange, setDateRange] = useState("Last 30 Days");
  const [subscriptionPlanFilter, setSubscriptionPlanFilter] = useState("All");
  const [lineChartData, setLineChartData] = useState({
    labels: [],
    datasets: [{ label: "Daily Registrations", data: [], borderColor: "#60a5fa", backgroundColor: "#60a5fa", fill: false, tension: 0.1 }],
  });
  const [pieChartData, setPieChartData] = useState({
    labels: ["Free", "Basic", "Premium", "Ultimate"],
    datasets: [{ label: "Subscribed Users by Plan", data: [], backgroundColor: ["#60a5fa", "#f87171", "#fbbf24", "#34d399"], hoverOffset: 4 }],
  });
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
          "Last 7 Days": "7",
          "Last 15 Days": "15",
          "Last 30 Days": "30",
          "Last 90 Days": "90",
        };
        const range = rangeMap[dateRange] || null;
        const planMap = {
          "All": "all",
          "Free": "free",
          "Basic": 1,
          "Premium": 2,
          "Ultimate": 3
        };
        const plan = planMap[subscriptionPlanFilter] || "all";

        const response = await axios.post('http://127.0.0.1:8000/api/descriptive-repost', {
          user_id: parseInt(userId),
          range,
          plan
        }, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        const data = response.data;
        setUserData(data.daily);

        const total = data.total_users || 0;
        const subscribed = data.total_subscribed_users || 0;
        setTotalUsers(total);
        setSubscribedUsers(subscribed);

        const uniqueDates = [...new Set(data.daily.map(entry => entry.date))];
        setLineChartData({
          labels: uniqueDates,
          datasets: [{
            label: "Daily Registrations",
            data: uniqueDates.map(date => data.daily.filter(entry => entry.date === date).reduce((sum, entry) => sum + entry.total_users, 0)),
            borderColor: "#60a5fa",
            backgroundColor: "#60a5fa",
            fill: false,
            tension: 0.1,
          }],
        });

        const planTotals = data.daily.reduce((acc, entry) => {
          acc[entry.subscription_plan] = (acc[entry.subscription_plan] || 0) + entry.subscribed_users;
          return acc;
        }, {});
        setPieChartData({
          labels: ["Free", "Basic", "Premium", "Ultimate"],
          datasets: [{
            label: "Subscribed Users by Plan",
            data: ["Free", "Basic", "Premium", "Ultimate"].map(plan => planTotals[plan] || 0),
            backgroundColor: ["#60a5fa", "#f87171", "#fbbf24", "#34d399"],
            hoverOffset: 4,
          }],
        });
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [dateRange, subscriptionPlanFilter]);

  const exportToCSV = () => {
    const headers = ["Date,Total Users,Subscribed Users,Subscription Plan"];
    const rows = userData.map(entry => 
      `${entry.date},${entry.total_users},${entry.subscribed_users},${entry.subscription_plan}`
    );
    const csvContent = [headers.join(), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `User_Registration_Overview_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  if (selectedReport) {
    return <Navigate to={selectedReport} replace />;
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold text-center mb-6">Descriptive Report: User Registration Overview</h1>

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
            <label className="mr-2 text-sm font-medium">Subscription Plan</label>
            <select
              value={subscriptionPlanFilter}
              onChange={(e) => setSubscriptionPlanFilter(e.target.value)}
              className="p-2 border rounded-md"
            >
              <option>All</option>
              <option>Free</option>
              <option>Basic</option>
              <option>Premium</option>
              <option>Ultimate</option>
            </select>
          </div>
        </div>
        <button onClick={exportToCSV} className="bg-blue-500 text-white px-4 py-2 rounded-md">Export to CSV</button>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Total Users</h3>
          <p className="text-3xl font-bold">{totalUsers}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold">Subscribed Users</h3>
          <p className="text-3xl font-bold">{subscribedUsers}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Daily Registrations</h3>
          <div className="h-64">
            <Line data={lineChartData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Subscribed Users by Plan</h3>
          <div className="h-64">
            <Pie data={pieChartData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow">
        <div className="max-h-96 overflow-y-auto">
          <table className="min-w-full text-center border">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">Date</th>
                <th className="p-2 border">Total Users</th>
                <th className="p-2 border">Subscribed Users</th>
                <th className="p-2 border">Subscription Plan</th>
              </tr>
            </thead>
            <tbody>
              {userData.map((entry, index) => (
                <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="p-2 border">{entry.date}</td>
                  <td className="p-2 border">{entry.total_users}</td>
                  <td className="p-2 border">{entry.subscribed_users}</td>
                  <td className="p-2 border">{entry.subscription_plan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ManagerReports;