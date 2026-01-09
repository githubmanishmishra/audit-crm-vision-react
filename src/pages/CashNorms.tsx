import React from 'react';
import { useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { adminApi, ApiError, CashChequeReceipt, AdminReceiptsResponse } from '@/lib/api';
import { CashNormsFilters, CashNormsTable } from '@/components/cash-norms';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const CashNorms: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [receipts, setReceipts] = useState<CashChequeReceipt[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const inFlightRef = useRef(false);
  const loadReceipts = async (opts?: { page?: number; per_page?: number; q?: string }) => {
    try {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      setLoading(true);
      setError(null);

      const isEmployee = user?.role === 'employee';
      const branchScope = isEmployee && user?.branchId ? Number(user.branchId) : undefined;
      const res: AdminReceiptsResponse = await adminApi.getCashChequeReceipts({
        page: opts?.page ?? page,
        per_page: opts?.per_page ?? pageSize,
        q: (opts?.q ?? searchTerm) || undefined,
        sort_by: 'created_at',
        sort_dir: 'asc',
        ...(branchScope ? { branch_id: branchScope } : {}),
      });

      const data = res.data;
      const list: CashChequeReceipt[] = (data?.receipts ?? (Array.isArray(data) ? data : [])) as CashChequeReceipt[];
      setReceipts(list);
      const pg = data?.pagination;
      if (pg) {
        setTotalPages(pg.total_pages || 1);
        setTotalCount(pg.total_count || list.length);
      } else {
        setTotalPages(Math.max(1, Math.ceil(list.length / pageSize)));
        setTotalCount(list.length);
      }
      return list;
    } catch (e) {
      const message = e instanceof ApiError ? e.message : 'Failed to load receipts';
      setError(message);
      toast({ title: 'Error', description: message, variant: 'destructive' });
      return [] as CashChequeReceipt[];
    } finally {
      setLoading(false);
      inFlightRef.current = false;
    }
  };

  // Debounced fetch
  React.useEffect(() => {
    const handle = setTimeout(() => {
      loadReceipts({ page, per_page: pageSize, q: searchTerm });
    }, 250);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, searchTerm]);

  React.useEffect(() => {
    setPage(1);
  }, [searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Cash & Cheque Norms</h1>
          <p className="text-muted-foreground">Daily receipts from employees/branches.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate('/cash-norms/upload')}>
            <Upload className="w-4 h-4 mr-2" /> Upload CSV
          </Button>
        </div>
      </div>

      <CashNormsFilters searchTerm={searchTerm} onSearchChange={setSearchTerm} />

      <CashNormsTable
        receipts={receipts}
        isLoading={loading}
        error={error}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </div>
  );
};

export default CashNorms;
