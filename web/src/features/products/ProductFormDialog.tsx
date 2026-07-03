import { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
} from '@mui/material';
import { Product, ProductFormValues } from './types';

const emptyValues: ProductFormValues = {
  name: '',
  description: '',
  price: 0,
  stockQuantity: 0,
  isActive: true,
};

interface Props {
  open: boolean;
  product: Product | null;
  onClose: () => void;
  onSubmit: (values: ProductFormValues) => Promise<void>;
}

export function ProductFormDialog({ open, product, onClose, onSubmit }: Props) {
  const [values, setValues] = useState<ProductFormValues>(emptyValues);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(
        product
          ? {
              name: product.name,
              description: product.description ?? '',
              price: product.price,
              stockQuantity: product.stockQuantity,
              isActive: product.isActive,
            }
          : emptyValues,
      );
    }
  }, [open, product]);

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await onSubmit(values);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{product ? 'Ürün Düzenle' : 'Yeni Ürün'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <TextField
            label="Ürün Adı"
            value={values.name}
            onChange={(e) => setValues({ ...values, name: e.target.value })}
            required
            fullWidth
          />
          <TextField
            label="Açıklama"
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
            multiline
            minRows={2}
            fullWidth
          />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5}>
            <TextField
              label="Fiyat"
              type="number"
              value={values.price}
              onChange={(e) => setValues({ ...values, price: Number(e.target.value) })}
              inputProps={{ min: 0, step: 0.01 }}
              fullWidth
            />
            <TextField
              label="Stok Adedi"
              type="number"
              value={values.stockQuantity}
              onChange={(e) => setValues({ ...values, stockQuantity: Number(e.target.value) })}
              inputProps={{ min: 0 }}
              fullWidth
            />
          </Stack>
          {product && (
            <FormControlLabel
              control={
                <Switch
                  checked={values.isActive}
                  onChange={(e) => setValues({ ...values, isActive: e.target.checked })}
                />
              }
              label="Aktif"
            />
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">
          İptal
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={saving || !values.name.trim()}>
          {saving ? 'Kaydediliyor...' : 'Kaydet'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
