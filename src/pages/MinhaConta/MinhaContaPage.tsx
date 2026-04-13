import { useEffect, useState, type FormEvent } from 'react';
import Container from '@/components/globais/Container';
import FloatingInput from '@/components/globais/FloatingInput';
import { authService } from '@/services/authService';
import { orderService } from '@/services/orderService';
import { useAuthStore } from '@/stores/useAuthStore';
import { formatCurrency } from '@/utils/formatCurrency';
import type { Order } from '@/types/domain';

export default function MinhaContaPage() {
  const profile = useAuthStore((state) => state.profile);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [passwordForm, setPasswordForm] = useState({ senha: '', confirmarSenha: '' });
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    async function loadOrders() {
      try {
        const data = await orderService.getMyOrders();
        setOrders(data);
      } finally {
        setLoading(false);
      }
    }

    void loadOrders();
  }, []);

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage('');
    setPasswordError('');

    if (passwordForm.senha.trim().length < 6) {
      setPasswordError('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    if (passwordForm.senha !== passwordForm.confirmarSenha) {
      setPasswordError('A confirmação de senha não confere.');
      return;
    }

    setIsUpdatingPassword(true);

    try {
      const { error } = await authService.updatePassword(passwordForm.senha);

      if (error) {
        throw error;
      }

      setPasswordForm({ senha: '', confirmarSenha: '' });
      setPasswordMessage('Senha atualizada com sucesso.');
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Não foi possível atualizar a senha.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <section className="section-space bg-[#f6f1ea]">
      <Container>
        <div className="border border-noir/12 bg-[#fbf8f3]">
          <div className="grid border-b border-noir/12 desktop:grid-cols-[320px_1fr]">
            <aside className="border-b border-noir/12 p-6 desktop:border-b-0 desktop:border-r desktop:border-noir/12 tablet:p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-tobacco">Minha conta</p>
              <h1 className="mt-4 font-display text-4xl leading-none">
                {profile?.fullName || 'Cliente Piero Axiom'}
              </h1>
              <div className="mt-8 space-y-5 text-sm text-noir/70">
                <div className="border-b border-noir/10 pb-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">E-mail</p>
                  <p className="mt-2">{profile?.email || '-'}</p>
                </div>
                <div className="border-b border-noir/10 pb-4">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">Telefone</p>
                  <p className="mt-2">{profile?.phone || 'Não informado'}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">Perfil</p>
                  <p className="mt-2 capitalize">{profile?.role || 'customer'}</p>
                </div>
              </div>

              <form onSubmit={handlePasswordSubmit} className="mt-8 border-t border-noir/10 pt-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-tobacco">Acesso</p>
                <h2 className="mt-3 font-display text-2xl leading-none">Definir ou atualizar senha</h2>
                <p className="mt-3 text-sm leading-6 text-noir/60">
                  Se sua conta foi criada pelo cadastro rápido, defina aqui sua senha para entrar normalmente depois.
                </p>
                <div className="mt-5 grid gap-5">
                  <FloatingInput
                    label="Nova senha"
                    type="password"
                    value={passwordForm.senha}
                    onChange={(event) =>
                      setPasswordForm((current) => ({ ...current, senha: event.target.value }))
                    }
                    required
                  />
                  <FloatingInput
                    label="Confirmar senha"
                    type="password"
                    value={passwordForm.confirmarSenha}
                    onChange={(event) =>
                      setPasswordForm((current) => ({ ...current, confirmarSenha: event.target.value }))
                    }
                    required
                  />
                  {passwordError ? <p className="text-sm text-red-600">{passwordError}</p> : null}
                  {passwordMessage ? <p className="text-sm text-green-700">{passwordMessage}</p> : null}
                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="h-12 bg-noir px-5 text-[10px] font-bold uppercase tracking-[0.22em] text-ivory disabled:opacity-70"
                  >
                    {isUpdatingPassword ? 'Salvando...' : 'Atualizar senha'}
                  </button>
                </div>
              </form>
            </aside>

            <div className="p-6 tablet:p-8">
              <div className="flex flex-col gap-4 border-b border-noir/10 pb-6 tablet:flex-row tablet:items-end tablet:justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-tobacco">
                    Histórico de pedidos
                  </p>
                  <h2 className="mt-4 font-display text-4xl leading-none">Pedidos recentes</h2>
                </div>
                <p className="text-sm text-noir/50">{orders.length} pedido(s)</p>
              </div>

              <div className="mt-8 space-y-0">
              {loading ? <p className="text-sm text-noir/50">Carregando pedidos...</p> : null}
              {!loading && !orders.length ? (
                <div className="border border-noir/10 bg-[#efe8df] p-6 text-sm text-noir/65">
                  Você ainda não possui pedidos confirmados.
                </div>
              ) : null}
              {orders.map((order) => (
                <article
                  key={order.id}
                  className="border-b border-noir/10 bg-transparent py-6 last:border-b-0"
                >
                  <div className="flex flex-col gap-4 tablet:flex-row tablet:items-start tablet:justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">
                        {order.orderNumber}
                      </p>
                      <h3 className="mt-2 font-display text-2xl">
                        {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                      </h3>
                    </div>
                    <div className="text-left tablet:text-right">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-noir/40">
                        Status
                      </p>
                      <p className="mt-2 text-sm font-semibold capitalize">
                        {order.status} · {order.paymentStatus}
                      </p>
                      <p className="mt-2 font-display text-2xl">{formatCurrency(order.totalAmount)}</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex gap-4 border-t border-noir/8 pt-4">
                        <img
                          src={item.productImageUrl}
                          alt={item.productName}
                          className="h-24 w-20 object-cover"
                        />
                        <div className="flex-1">
                          <p className="font-display text-xl">{item.productName}</p>
                          <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-noir/40">
                            {item.size} · {item.quantity} unidade(s)
                          </p>
                        </div>
                        <p className="text-sm font-semibold">{formatCurrency(item.lineTotal)}</p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
