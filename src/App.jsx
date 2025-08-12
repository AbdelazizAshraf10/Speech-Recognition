import './App.css';
import Register from './components/Register/Register';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Login from './components/Login/Login';
import Layout from './components/Layout/Layout';
import NotFound from './components/NotFound/NotFound';
import Welcome from './components/welcome/welcomee';
import Forget from './components/forget/Forget';
import OTPInput from './components/otp/OtpConfirm';
import ResetPassword from './components/ResetPassword/Reset';
import Layout1 from './components/layout1/Layout1';
import Home from './components/home/Home';
import Plans from './components/home/Plans';
import Subscription from './components/Subscription/Subscription';
import Payment from './components/payment/Payment';
import CheckOut from './components/checkout/CheckOut';
import Pending from './components/checkout/pending';  
import Help from './components/Help/Help'; 
import AdminPage from './components/admin/AdminPage';
import ManagerPage from './components/manager/ManagerPage';
import UsedUsers from './components/useduser/UsedUsers'; 

import ExplanatoryReport from './components/manager/ExplanatoryReport';
import ComplianceReport from './components/manager/ComplianceReport';
let router = createBrowserRouter([
  {
    path: '/',
    element: <Welcome />,
  },
  {
    path: '/admin',
    element: <AdminPage />
  },
  {
    path: '/manager',
    element: <ManagerPage />
  },
  {
    path: '/manager-Explanatory',
    element: <ExplanatoryReport />
  },
  {
    path: '/manager-ComplianceReport',
    element: <ComplianceReport />
  },
  {
    path: '/admin/used',
    element: <UsedUsers />
  },  
  {
    path: '/app',
    element: <Layout />,
    children: [
      { path: 'Register', element: <Register /> },
      { path: 'Login', element: <Login /> },
      { path: 'Otp', element: <OTPInput /> },
      { path: 'Forget', element: <Forget /> },
      { path: 'ResetPassword', element: <ResetPassword /> },
      { path: 'Help', element: <Help /> },
      { path: 'Plans', element: <Plans /> },
      { path: 'Subscription', element: <Subscription /> },
      { path: 'Payment', element: <Payment /> },
      { path: 'CheckOut/:id', element: <CheckOut /> },
      { path: 'Pending', element: <Pending /> }, // Added callback route
      { path: '*', element: <NotFound /> }, // Wildcard for unmatched /app/* routes
    ],
  },
  {
    path: '/',
    element: <Layout1 />,
    children: [
      { path: 'Home', element: <Home /> },
      
      { path: '*', element: <NotFound /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;