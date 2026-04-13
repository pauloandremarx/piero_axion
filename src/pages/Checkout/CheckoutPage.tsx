import { useEffect, useMemo, useState } from 'react';
import { User, Truck, CreditCard, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Container from '@/components/globais/Container';
import FloatingInput from '@/components/globais/FloatingInput';
import MaskedFloatingInput from '@/components/globais/MaskedFloatingInput';
import EmptyState from '@/components/produtos/EmptyState';
import CheckoutResume from '@/components/vendas/CheckoutResume';
import { useAuthStore } from '@/stores/useAuthStore';
import { useCartStore } from '@/stores/useCartStore';
import { orderService } from '@/services/orderService';
import { profileService } from '@/services/profileService';
import { stripeService } from '@/services/stripeService';
import { addressLookupService } from '@/services/addressLookupService';
import { cn } from '@/utils/cn';
import type { CheckoutFormValues } from '@/types/domain';

const initialForm: CheckoutFormValues = {
  fullName: '',
  email: '',
  cpf: '',
  phone: '',
  street: '',
  number: '',
  complement: '',
  observation: '',
  district: '',
  city: '',
  state: '',
  postalCode: '',
};

type PostalCodeLookupStatus = 'idle' | 'loading' | 'success' | 'error';

function digitsOnly(value: string) {
  return value.replace(/\D/g, '');
}

function getCheckoutDraftKey(profileId?: string | null) {
  return `piero-axiom-checkout-draft:${profileId || 'default'}`;
}

export default function CheckoutPage() {
  const items = useCartStore((state) => state.items);
  const subtotal = useCartStore((state) => state.getSubtotal());
  const profile = useAuthStore((state) => state.profile);
  const refreshProfile = useAuthStore((state) => state.refreshProfile);
  const [form, setForm] = useState<CheckoutFormValues>(initialForm);
  const [message, setMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [postalCodeStatus, setPostalCodeStatus] = useState<PostalCodeLookupStatus>('idle');
  const [postalCodeMessage, setPostalCodeMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function hydrateCheckoutForm() {
      const draftKey = getCheckoutDraftKey(profile?.id);
      const cachedRaw = window.localStorage.getItem(draftKey);
      const cached = cachedRaw ? (JSON.parse(cachedRaw) as Partial<CheckoutFormValues>) : null;
      const latestOrder = profile ? await orderService.getLatestOrder() : null;
      const lastAddress = latestOrder?.shippingAddress;
      const hasRememberedAddress = Boolean(
        cached?.postalCode ||
          lastAddress?.postalCode ||
          cached?.street ||
          lastAddress?.street,
      );

      if (!active) return;

      setForm((current) => ({
        ...current,
        fullName: current.fullName || profile?.fullName || cached?.fullName || latestOrder?.customerSnapshot.fullName || '',
        email: current.email || profile?.email || cached?.email || latestOrder?.customerSnapshot.email || '',
        phone: current.phone || profile?.phone || cached?.phone || latestOrder?.customerSnapshot.phone || '',
        cpf: current.cpf || profile?.cpf || cached?.cpf || latestOrder?.customerSnapshot.cpf || '',
        postalCode: current.postalCode || cached?.postalCode || lastAddress?.postalCode || '',
        street: current.street || cached?.street || lastAddress?.street || '',
        number: current.number || cached?.number || lastAddress?.number || '',
        complement: current.complement || cached?.complement || lastAddress?.complement || '',
        observation: current.observation || cached?.observation || lastAddress?.observation || '',
        district: current.district || cached?.district || lastAddress?.district || '',
        city: current.city || cached?.city || lastAddress?.city || '',
        state: current.state || cached?.state || lastAddress?.state || '',
      }));

      if (hasRememberedAddress) {
        setPostalCodeStatus('success');
      }
    }

    void hydrateCheckoutForm();

    return () => {
      active = false;
    };
  }, [profile]);

  useEffect(() => {
    if (!profile) return;

    window.localStorage.setItem(getCheckoutDraftKey(profile.id), JSON.stringify(form));
  }, [form, profile]);

  const handleChange = (key: keyof CheckoutFormValues, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const isPostalCodeReady = digitsOnly(form.postalCode).length === 8;
  const canShowAddressDetails = postalCodeStatus === 'success' || postalCodeStatus === 'error';

  const resolvedAddressLines = useMemo(
    () => [
      form.street || 'Rua nao encontrada',
      [form.district, form.city, form.state].filter(Boolean).join(' · '),
      form.complement || null,
    ].filter(Boolean),
    [form.city, form.complement, form.district, form.state, form.street],
  );

  const handlePostalCodeLookup = async () => {
    if (!isPostalCodeReady || postalCodeStatus === 'loading') {
      return;
    }

    setPostalCodeStatus('loading');
    setPostalCodeMessage('');

    try {
      const address = await addressLookupService.findByPostalCode(form.postalCode);

      setForm((current) => ({
        ...current,
        postalCode: address.postalCode,
        street: address.street,
        district: address.district,
        city: address.city,
        state: address.state,
        complement: current.complement || address.complement || '',
      }));

      setPostalCodeStatus('success');
      setPostalCodeMessage('Endereco localizado. Confira os dados antes de continuar.');
    } catch (error) {
      setPostalCodeStatus('error');
      setPostalCodeMessage(
        error instanceof Error
          ? error.message
          : 'Nao foi possivel localizar o CEP. Preencha os dados manualmente.',
      );
    }
  };

  const handleCheckout = async () => {
    setIsProcessing(true);
    setMessage('');

    try {
      await profileService.updateMyCheckoutData({
        fullName: form.fullName,
        phone: form.phone,
        cpf: form.cpf,
      });
      await refreshProfile();
      window.localStorage.setItem(getCheckoutDraftKey(profile?.id), JSON.stringify(form));
      await stripeService.handleCheckout(items, form);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erro ao processar checkout.');
      setIsProcessing(false);
    }
  };

  if (!items.length) {
    return (
      <section className="section-space">
        <Container>
          <EmptyState
            title="Nenhum item pronto para checkout."
            description="Sua sacola de curadoria está vazia. Explore a coleção para iniciar seu fluxo de aquisição premium."
            to="/produtos"
          />
        </Container>
      </section>
    );
  }

  return (
    <section className="section-space min-h-screen bg-[#f5f5f5]">
      <Container>
        <div className="mb-9">
          <Link
            to="/produtos"
            className="group mb-6 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-noir/40 transition hover:text-noir"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
            Voltar para Coleção
          </Link>
          <div className="flex flex-col gap-4 tablet:flex-row tablet:items-end tablet:justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.4em] text-tobacco">
                Finalização Segura
              </span>
              <h1 className="mt-3 font-display text-[2.3rem] leading-none tablet:text-[3.2rem]">
                Checkout.
              </h1>
            </div>
          </div>
        </div>

        <div className="grid gap-8 desktop:grid-cols-[1fr_360px]">
          <div className="space-y-5">
            <div className="glass-panel rounded-none border-noir/8 bg-white/84 p-5 tablet:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center bg-noir text-ivory">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-[1.35rem]">Dados Pessoais</h2>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-noir/30">
                    Identificação para faturamento
                  </p>
                </div>
              </div>
              <div className="grid gap-x-6 gap-y-5 tablet:grid-cols-2">
                <div>
                  <FloatingInput
                    label="Nome completo"
                    value={form.fullName}
                    onChange={(event) => handleChange('fullName', event.target.value)}
                    autoComplete="name"
                  />
                </div>
                <div>
                  <FloatingInput
                    label="E-mail"
                    type="email"
                    value={form.email}
                    onChange={(event) => handleChange('email', event.target.value)}
                    autoComplete="email"
                  />
                </div>
                <div>
                  <MaskedFloatingInput
                    label="CPF"
                    value={form.cpf}
                    onChange={(event) => handleChange('cpf', event.target.value)}
                    mask="___.___.___-__"
                  />
                </div>
                <div>
                  <MaskedFloatingInput
                    label="Telefone"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => handleChange('phone', event.target.value)}
                    autoComplete="tel"
                    mask="(__) _____-____"
                  />
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-none border-noir/8 bg-white/84 p-5 tablet:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center bg-noir text-ivory">
                  <Truck className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-[1.35rem]">Endereço de Entrega</h2>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-noir/30">
                    Onde sua peça será entregue
                  </p>
                </div>
              </div>
              <div className="grid gap-x-6 gap-y-5">
                <div className="grid gap-4 tablet:grid-cols-[1fr_auto] tablet:items-end">
                  <MaskedFloatingInput
                    label="CEP"
                    value={form.postalCode}
                    onChange={(event) => {
                      setPostalCodeStatus('idle');
                      setPostalCodeMessage('');
                      handleChange('postalCode', event.target.value);
                    }}
                    onBlur={() => {
                      void handlePostalCodeLookup();
                    }}
                    autoComplete="postal-code"
                    mask="_____-___"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      void handlePostalCodeLookup();
                    }}
                    disabled={!isPostalCodeReady || postalCodeStatus === 'loading'}
                    className={cn(
                      'h-11 border px-4 text-[9px] font-bold uppercase tracking-[0.2em] transition tablet:mb-[1px]',
                      isPostalCodeReady && postalCodeStatus !== 'loading'
                        ? 'border-noir bg-noir text-ivory hover:bg-noir/90'
                        : 'border-noir/10 bg-noir/10 text-noir/35',
                    )}
                  >
                    {postalCodeStatus === 'loading' ? 'Buscando...' : 'Buscar CEP'}
                  </button>
                </div>

                {postalCodeMessage ? (
                  <div
                    className={cn(
                      'border px-4 py-3 text-[13px] leading-5',
                      postalCodeStatus === 'success'
                        ? 'border-noir/10 bg-noir/[0.03] text-noir/75'
                        : 'border-red-200 bg-red-50 text-red-700',
                    )}
                  >
                    <p className="text-[10px] font-bold uppercase tracking-[0.24em]">
                      {postalCodeStatus === 'success' ? 'Endereco encontrado' : 'Conferencia de CEP'}
                    </p>
                    <p className="mt-2">{postalCodeMessage}</p>
                    {postalCodeStatus === 'success' ? (
                      <div className="mt-3 border-t border-noir/8 pt-3 text-[12px] text-noir/62">
                        {resolvedAddressLines.map((line) => (
                          <p key={line}>{line}</p>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {canShowAddressDetails ? (
                  <div className="grid gap-x-6 gap-y-5 tablet:grid-cols-2">
                    <div className="tablet:col-span-2">
                      <FloatingInput
                        label="Rua"
                        value={form.street}
                        onChange={(event) => handleChange('street', event.target.value)}
                        autoComplete="address-line1"
                        readOnly={postalCodeStatus === 'success'}
                        inputClassName={postalCodeStatus === 'success' ? 'opacity-70' : undefined}
                      />
                    </div>
                    <div>
                      <FloatingInput
                        label="Bairro"
                        value={form.district}
                        onChange={(event) => handleChange('district', event.target.value)}
                        readOnly={postalCodeStatus === 'success'}
                        inputClassName={postalCodeStatus === 'success' ? 'opacity-70' : undefined}
                      />
                    </div>
                    <div>
                      <FloatingInput
                        label="Cidade"
                        value={form.city}
                        onChange={(event) => handleChange('city', event.target.value)}
                        autoComplete="address-level2"
                        readOnly={postalCodeStatus === 'success'}
                        inputClassName={postalCodeStatus === 'success' ? 'opacity-70' : undefined}
                      />
                    </div>
                    <div>
                      <FloatingInput
                        label="Estado"
                        value={form.state}
                        onChange={(event) => handleChange('state', event.target.value)}
                        autoComplete="address-level1"
                        readOnly={postalCodeStatus === 'success'}
                        inputClassName={postalCodeStatus === 'success' ? 'opacity-70' : undefined}
                      />
                    </div>
                    <div>
                      <FloatingInput
                        label="Numero"
                        value={form.number}
                        onChange={(event) => handleChange('number', event.target.value)}
                      />
                    </div>
                    <div>
                      <FloatingInput
                        label="Complemento"
                        value={form.complement}
                        onChange={(event) => handleChange('complement', event.target.value)}
                        autoComplete="address-line2"
                      />
                    </div>
                    <div className="tablet:col-span-2">
                      <div className="input-effect relative mt-7">
                        <textarea
                          value={form.observation}
                          onChange={(event) => handleChange('observation', event.target.value)}
                          rows={4}
                          className={cn(
                            'effect-22 min-h-[6.5rem] resize-y pt-6',
                            form.observation.trim() && 'has-content',
                          )}
                        />
                        <label className="effect-22-label">Observacao de entrega</label>
                        <span className="focus-bg" />
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="glass-panel rounded-none border-noir/8 bg-white/84 p-5 tablet:p-7">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center bg-noir text-ivory">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-[1.35rem]">Pagamento Seguro</h2>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-noir/30">Ambiente protegido para sua compra</p>
                </div>
              </div>

              <div className="mt-2">
                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className={cn(
                    'group relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden bg-noir text-[10px] font-bold uppercase tracking-[0.24em] text-ivory transition-all',
                    isProcessing ? 'cursor-not-allowed opacity-70' : 'hover:bg-noir/90',
                  )}
                >
                  {isProcessing ? 'Abrindo checkout seguro...' : 'Ir para pagamento'}
                  <CreditCard className="h-3.5 w-3.5 transition-transform group-hover:scale-110" />
                </button>
                {message ? (
                  <div className="mt-4 bg-sand/10 p-3 text-center">
                    <p className="text-xs font-semibold leading-relaxed text-tobacco">{message}</p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <CheckoutResume items={items} subtotal={subtotal} />
        </div>
      </Container>
    </section>
  );
}
