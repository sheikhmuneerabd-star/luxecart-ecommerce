import { useEffect, useState } from 'react';
import { formatDate } from '../../utils/helpers';
import { Spinner } from '../../components/common/index';
import api from '../../utils/api';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users').then(r => { setUsers(r.data.users); setLoading(false); });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-display font-semibold text-white mb-6">Users ({users.length})</h1>
      {loading ? <div className="flex justify-center py-20"><Spinner size="lg" /></div> : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-dark-border">
                <tr>{['User','Email','Role','Joined','Status'].map(h => (
                  <th key={h} className="text-left px-5 py-4 text-xs font-medium text-gray-400 uppercase">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-dark-border">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-primary/5 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary text-sm font-medium shrink-0">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="text-sm text-white">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-400">{u.email}</td>
                    <td className="px-5 py-4"><span className={u.role==='admin'?'badge-red':u.role==='vendor'?'badge-gold':'badge-blue'}>{u.role}</span></td>
                    <td className="px-5 py-4 text-sm text-gray-400">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-4"><span className={u.isActive?'badge-green':'badge-red'}>{u.isActive?'Active':'Blocked'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
