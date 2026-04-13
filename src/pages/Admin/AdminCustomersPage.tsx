import { useEffect, useMemo, useState } from 'react';
import AdminPagination from '@/components/admin/AdminPagination';
import AdminSummaryCards from '@/components/admin/AdminSummaryCards';
import { AdminTableSkeleton } from '@/components/admin/AdminSkeletons';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { adminService } from '@/services/adminService';
import type { CustomerProfile } from '@/types/domain';

type CustomerRoleFilter = 'all' | 'admin' | 'customer';
type CustomerRegisteredFilter = 'all' | '7d' | '30d';

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<CustomerProfile[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<CustomerRoleFilter>('all');
  const [registered, setRegistered] = useState<CustomerRegisteredFilter>('all');
  const pageSize = 10;
  const debouncedSearch = useDebouncedValue(search, 300);

  async function loadUsers() {
    setLoading(true);

    try {
      const data = await adminService.listUsersPage({
        page: currentPage,
        pageSize,
        search: debouncedSearch,
        role,
        registered,
      });

      setUsers(data.items);
      setTotalUsers(data.total);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadUsers();
  }, [currentPage, debouncedSearch, role, registered]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, role, registered]);

  const summaryItems = useMemo(
    () => [
      { label: 'Total filtrado', value: String(totalUsers) },
      { label: 'Admins', value: String(users.filter((user) => user.role === 'admin').length) },
      { label: 'Customers', value: String(users.filter((user) => user.role === 'customer').length) },
      {
        label: 'Cadastros recentes',
        value: String(
          users.filter((user) => Date.now() - new Date(user.createdAt).getTime() <= 7 * 24 * 60 * 60 * 1000).length,
        ),
      },
    ],
    [totalUsers, users],
  );

  const hasFilters = search.trim() !== '' || role !== 'all' || registered !== 'all';

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 border border-noir/10 bg-white p-5 tablet:grid-cols-[minmax(0,1.5fr)_0.8fr_0.8fr_auto]">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar por nome ou email"
          className="h-11 min-w-0 border border-noir/10 bg-[#F5F5F5] px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        />
        <select
          value={role}
          onChange={(event) => setRole(event.target.value as CustomerRoleFilter)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        >
          <option value="all">Todas roles</option>
          <option value="admin">Admins</option>
          <option value="customer">Customers</option>
        </select>
        <select
          value={registered}
          onChange={(event) => setRegistered(event.target.value as CustomerRegisteredFilter)}
          className="h-11 min-w-0 border border-noir/10 bg-white px-4 text-sm text-noir outline-none transition focus:border-[#C6A15B]"
        >
          <option value="all">Todo período</option>
          <option value="7d">Últimos 7 dias</option>
          <option value="30d">Últimos 30 dias</option>
        </select>
        <button
          type="button"
          onClick={() => {
            setSearch('');
            setRole('all');
            setRegistered('all');
          }}
          className="h-11 border border-noir/10 px-4 text-[11px] font-bold uppercase tracking-[0.18em] text-noir transition hover:border-[#C6A15B] hover:text-[#C6A15B]"
        >
          Limpar
        </button>
      </div>

      {loading ? <AdminTableSkeleton rows={7} columns={5} /> : null}
      {!loading ? <AdminSummaryCards items={summaryItems} /> : null}

      {!loading && users.length === 0 ? (
        <div className="border border-noir/10 bg-white p-8 text-sm text-noir/55">
          Nenhum cliente encontrado com os filtros atuais.
        </div>
      ) : null}

      {!loading && users.length > 0 ? (
        <div className="min-w-0 border border-noir/10 bg-white p-6 tablet:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
                Usuários cadastrados
              </p>
              <h2 className="mt-3 font-display text-4xl">Clientes</h2>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-noir/42">
              {totalUsers} registros
            </span>
          </div>

          <div className="mt-8 overflow-x-auto">
            <table className="min-w-[760px] text-left text-sm">
              <thead className="text-[10px] uppercase tracking-[0.2em] text-noir/42">
                <tr>
                  <th className="pb-3">Nome</th>
                  <th className="pb-3">Email</th>
                  <th className="pb-3">Role</th>
                  <th className="pb-3">Telefone</th>
                  <th className="pb-3">Cadastro</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-noir/8">
                    <td className="py-4 font-semibold">{user.fullName || 'Sem nome'}</td>
                    <td className="py-4 break-all">{user.email}</td>
                    <td className="py-4 uppercase">{user.role}</td>
                    <td className="py-4">{user.phone || '-'}</td>
                    <td className="py-4 text-xs text-noir/48">
                      {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {!loading ? (
        <AdminPagination
          currentPage={currentPage}
          pageSize={pageSize}
          totalItems={totalUsers}
          onPageChange={setCurrentPage}
        />
      ) : null}

      {hasFilters && !loading ? (
        <p className="text-[11px] uppercase tracking-[0.18em] text-noir/42">Filtros aplicados.</p>
      ) : null}
    </div>
  );
}
