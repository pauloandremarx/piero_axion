import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogService } from '@/services/catalogService';
import { useCatalogStore } from '@/stores/useCatalogStore';

export function useCatalogBootstrap(): void {
  const hydrateCatalog = useCatalogStore((state) => state.hydrateCatalog);
  const { data, error, isFetching, isLoading } = useQuery({
    queryKey: ['catalog'],
    queryFn: () => catalogService.getCatalog(),
  });

  useEffect(() => {
    useCatalogStore.setState({ isHydrating: isLoading || isFetching });
  }, [isFetching, isLoading]);

  useEffect(() => {
    if (!data) {
      if (error) {
        console.error('Falha ao carregar catálogo do Supabase:', error);
      }
      return;
    }

    hydrateCatalog(data.products, data.categories);
  }, [data, error, hydrateCatalog]);
}
