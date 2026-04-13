import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useCatalogStore } from '@/stores/useCatalogStore';

export default function SearchBar({ compact = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const searchQuery = useCatalogStore((state) => state.searchQuery);
  const setSearchQuery = useCatalogStore((state) => state.setSearchQuery);
  const [inputValue, setInputValue] = useState(searchQuery);
  const debouncedValue = useDebouncedValue(inputValue, 280);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setSearchQuery(debouncedValue);
    if (location.pathname === '/busca' || debouncedValue.trim()) {
      navigate(`/busca?q=${encodeURIComponent(debouncedValue)}`, { replace: true });
    }
  }, [debouncedValue, location.pathname, navigate, setSearchQuery]);

  return (
    <label
      className={`flex items-center gap-3 border border-noir/10 bg-white/80 px-4 transition focus-within:border-tobacco ${
        compact ? 'h-11' : 'h-12'
      }`}
    >
      <Search className="h-4 w-4 text-noir/45" />
      <input
        autoFocus
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
        placeholder="Buscar peça"
        className="w-full border-0 bg-transparent text-sm text-noir outline-none ring-0 placeholder:text-noir/35 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"
      />
    </label>
  );
}
