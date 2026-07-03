import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { DataGrid, GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import { productsApi } from './api';
import { Product, ProductFormValues } from './types';
import { ProductFormDialog } from './ProductFormDialog';

export function ProductsPage() {
  const [rows, setRows] = useState<Product[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await productsApi.getAll(pagination.page + 1, pagination.pageSize, search);
      setRows(result.items);
      setRowCount(result.totalCount);
    } catch {
      setError('Ürünler yüklenemedi. API çalışıyor mu?');
    } finally {
      setLoading(false);
    }
  }, [pagination, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async (values: ProductFormValues) => {
    try {
      if (editing) {
        await productsApi.update(editing.id, values);
      } else {
        await productsApi.create(values);
      }
      await load();
    } catch {
      setError('Kayıt işlemi başarısız oldu.');
      throw new Error('save failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;
    try {
      await productsApi.remove(id);
      await load();
    } catch {
      setError('Silme işlemi başarısız oldu.');
    }
  };

  const columns: GridColDef<Product>[] = [
    { field: 'name', headerName: 'Ürün Adı', flex: 1, minWidth: 180 },
    {
      field: 'price',
      headerName: 'Fiyat',
      width: 130,
      valueFormatter: (value: number) =>
        new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(value),
    },
    { field: 'stockQuantity', headerName: 'Stok', width: 100 },
    {
      field: 'isActive',
      headerName: 'Durum',
      width: 120,
      renderCell: ({ value }) => (
        <Chip label={value ? 'Aktif' : 'Pasif'} color={value ? 'success' : 'default'} size="small" />
      ),
    },
    {
      field: 'actions',
      headerName: '',
      width: 120,
      sortable: false,
      renderCell: ({ row }) => (
        <Stack direction="row">
          <IconButton
            aria-label="Düzenle"
            onClick={() => {
              setEditing(row);
              setDialogOpen(true);
            }}
          >
            <EditIcon />
          </IconButton>
          <IconButton aria-label="Sil" color="error" onClick={() => void handleDelete(row.id)}>
            <DeleteIcon />
          </IconButton>
        </Stack>
      ),
    },
  ];

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Typography variant="h5">Ürünler</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            placeholder="Ürün ara..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setSearch(searchInput);
                setPagination((p) => ({ ...p, page: 0 }));
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            Yeni Ürün
          </Button>
        </Stack>
      </Stack>

      <Paper sx={{ height: 560, width: '100%' }}>
        <DataGrid
          rows={rows}
          columns={columns}
          rowCount={rowCount}
          loading={loading}
          paginationMode="server"
          paginationModel={pagination}
          onPaginationModelChange={setPagination}
          pageSizeOptions={[10, 20, 50]}
          disableRowSelectionOnClick
          sx={{ border: 0 }}
        />
      </Paper>

      <ProductFormDialog
        open={dialogOpen}
        product={editing}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
      />

      <Snackbar open={!!error} autoHideDuration={5000} onClose={() => setError(null)}>
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      </Snackbar>
    </Box>
  );
}
