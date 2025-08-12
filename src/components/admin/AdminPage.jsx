import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPage = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const userId = localStorage.getItem('user_id');
        if (!userId) {
          console.error('No user_id found in localStorage');
          return;
        }

        const response = await axios.get(`http://127.0.0.1:8000/api/user-management/${userId}`);
        const formattedData = response.data.map(user => ({
          id: user.user_id,
          name: user.name,
          createdAt: user.created_at,
          transcriptions: user.transcriptions,
          translations: user.traslations,
          lastActive: user.last_active,
          isLoggedOut: user.status === 'logged_out'
        }));
        setUsers(formattedData);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
  }, []);

  const checkInactive = (lastActive) => {
    const last = new Date(lastActive);
    const now = new Date();
    const diffInMonths = (now.getFullYear() - last.getFullYear()) * 12 + (now.getMonth() - last.getMonth());
    return diffInMonths >= 2;
  };

  const handleLogout = async (id) => {
    try {
      await axios.post('http://127.0.0.1:8000/api/logout', {
        user_id: id
      });
      setUsers(prev =>
        prev.map(u => (u.id === id ? { ...u, isLoggedOut: true } : u))
      );
    } catch (error) {
      console.error('Error logging out user:', error);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Admin - User Management</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-300 rounded-md shadow">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-4 py-2">User id</th>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Created At</th>
              <th className="px-4 py-2">Transcriptions</th>
              <th className="px-4 py-2">Translations</th>
              <th className="px-4 py-2">Last Active</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => {
              const isInactive = checkInactive(user.lastActive);
              return (
                <tr key={user.id} className="border-t">
                  <td className="px-4 py-2">{user.id}</td>
                  <td className="px-4 py-2">{user.name}</td>
                  <td className="px-4 py-2">{user.createdAt}</td>
                  <td className="px-4 py-2">{user.transcriptions}</td>
                  <td className="px-4 py-2">{user.translations}</td>
                  <td className="px-4 py-2">{user.lastActive}</td>
                  <td className="px-4 py-2">
                    {user.isLoggedOut ? 'Logged Out' : isInactive ? 'Inactive' : 'Active'}
                  </td>
                  <td className="px-4 py-2">
                    {!isInactive && !user.isLoggedOut ? (
                      <button
                        onClick={() => handleLogout(user.id)}
                        className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                      >
                        Logout
                      </button>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPage;