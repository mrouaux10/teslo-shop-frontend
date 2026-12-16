import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router';

import { deleteProduct } from '../api/products';
import type { Product } from '../api/schemas';
import { showToast } from '../components/toast/toast-store';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function DeleteProductButton({ product }: { product: Product }) {
  const [confirming, setConfirming] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const remove = useMutation({
    mutationFn: () => deleteProduct(product.id),
    onSuccess: () => {
      // Las listas se vuelven a pedir cuando se abra el catálogo
      void queryClient.invalidateQueries({ queryKey: ['products', 'list'] });
      showToast(`“${product.title}” was deleted.`, 'success');
      // replace: el botón de atrás no vuelve a un producto que ya no existe
      navigate('/', { replace: true });
    },
  });

  function cancel() {
    setConfirming(false);
    remove.reset();
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setConfirming(true)}>
        Delete
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Delete this product?"
        confirmLabel="Delete product"
        busy={remove.isPending}
        error={remove.error?.message}
        onConfirm={() => remove.mutate()}
        onCancel={cancel}
      >
        “{product.title}” will be removed from the catalog. This can&apos;t be undone.
      </ConfirmDialog>
    </>
  );
}
