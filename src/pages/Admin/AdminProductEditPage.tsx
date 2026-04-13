import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import AdminProductForm from '@/components/admin/AdminProductForm';
import { adminService } from '@/services/adminService';
import type { Product } from '@/types/domain';

export default function AdminProductEditPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      try {
        const products = await adminService.listProducts();
        setProduct(products.find((item) => item.id === id) ?? null);
      } finally {
        setLoading(false);
      }
    }

    void bootstrap();
  }, [id]);

  if (loading) {
    return <p className="text-sm text-noir/50">Carregando produto...</p>;
  }

  if (!product) {
    return <p className="text-sm text-noir/50">Produto não encontrado.</p>;
  }

  return <AdminProductForm initialProduct={product} mode="edit" />;
}
