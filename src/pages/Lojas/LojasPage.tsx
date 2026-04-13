import { useMemo, useState } from 'react';
import Breadcrumbs from '@/components/globais/Breadcrumbs';
import Container from '@/components/globais/Container';
import StoreLocatorMap from '@/components/lojas/StoreLocatorMap';
import { storeLocations } from '@/data/storeLocations';

const stateOptions = ['Todos', ...Array.from(new Set(storeLocations.map((store) => store.state)))];

export default function LojasPage() {
  const [selectedState, setSelectedState] = useState('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState(storeLocations[0].id);

  const filteredStores = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return storeLocations.filter((store) => {
      const matchesState = selectedState === 'Todos' || store.state === selectedState;
      const matchesSearch =
        !normalizedQuery ||
        [store.name, store.city, store.state, store.postalCode, store.address]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesState && matchesSearch;
    });
  }, [searchQuery, selectedState]);

  const selectedStore =
    filteredStores.find((store) => store.id === selectedStoreId) ?? filteredStores[0] ?? storeLocations[0];

  return (
    <section className="section-space">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Lojas' }]} />
      <Container>
        <div className="mb-8 grid gap-6 border-b border-noir/8 pb-8 desktop:grid-cols-[0.85fr_1.15fr] desktop:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.32em] text-tobacco">Store Locator</p>
            <h1 className="mt-4 font-display text-4xl leading-none tablet:text-5xl">
              Encontre uma loja
            </h1>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-noir/58">
            Uma seleção de endereços Piero Axiom no Brasil, com atendimento privado, coleções
            sazonais e experiências de compra presenciais.
          </p>
        </div>

        <div className="grid gap-6 desktop:grid-cols-[24rem_minmax(0,1fr)]">
          <div className="border border-noir/10 bg-white">
            <div className="border-b border-noir/8 p-5">
              <div className="grid gap-4">
                <input
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Buscar por cidade, CEP ou endereço"
                  className="h-12 w-full border border-noir/10 bg-white px-4 text-[13px] text-noir outline-none transition placeholder:text-noir/32 focus:border-noir"
                />
                <div className="flex flex-wrap gap-2">
                  {stateOptions.map((state) => (
                    <button
                      key={state}
                      type="button"
                      onClick={() => setSelectedState(state)}
                      className={`h-10 border px-4 text-[10px] uppercase tracking-[0.22em] transition ${
                        selectedState === state
                          ? 'border-noir bg-noir text-ivory'
                          : 'border-noir/10 bg-white text-noir/58 hover:border-noir/30'
                      }`}
                    >
                      {state}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-b border-noir/8 px-5 py-4 text-[11px] uppercase tracking-[0.2em] text-noir/42">
              {filteredStores.length} loja(s)
            </div>

            <div className="max-h-[42rem] overflow-y-auto">
              {filteredStores.length ? (
                filteredStores.map((store) => {
                  const isSelected = store.id === selectedStore.id;

                  return (
                    <button
                      key={store.id}
                      type="button"
                      onClick={() => setSelectedStoreId(store.id)}
                      className={`grid w-full gap-3 border-b border-noir/8 p-5 text-left transition ${
                        isSelected ? 'bg-[#f4f1eb]' : 'bg-white hover:bg-[#f8f5f0]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[10px] uppercase tracking-[0.22em] text-noir/42">
                            {store.type}
                          </p>
                          <h2 className="mt-2 font-display text-[1.7rem] leading-tight">
                            {store.name}
                          </h2>
                        </div>
                        <span className="text-[10px] uppercase tracking-[0.22em] text-noir/38">
                          {store.state}
                        </span>
                      </div>
                      <p className="text-sm leading-6 text-noir/58">{store.address}</p>
                      <div className="grid gap-1 text-[11px] uppercase tracking-[0.16em] text-noir/42">
                        <span>CEP {store.postalCode}</span>
                        <span>{store.phone}</span>
                        <span>{store.hours}</span>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="p-5 text-sm text-noir/55">
                  Nenhuma loja encontrada para os filtros atuais.
                </div>
              )}
            </div>
          </div>

          <StoreLocatorMap
            stores={filteredStores.length ? filteredStores : storeLocations}
            selectedStore={selectedStore}
            onSelect={(store) => setSelectedStoreId(store.id)}
          />
        </div>
      </Container>
    </section>
  );
}
