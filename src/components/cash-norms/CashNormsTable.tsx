import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from '@/components/ui/pagination';
import { Banknote } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CashChequeReceipt } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface CashNormsTableProps {
  receipts: CashChequeReceipt[];
  isLoading: boolean;
  error: string | null;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const CashNormsTable: React.FC<CashNormsTableProps> = ({
  receipts,
  isLoading,
  error,
  page,
  totalPages,
  onPageChange,
}) => {
  const current = Math.min(page, Math.max(1, totalPages));
  const navigate = useNavigate();

  return (
    <>
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <Banknote className="w-5 h-5 text-muted-foreground" />
            <CardTitle className="text-base">Receipts</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {error && (
            <div className="px-4 py-3">
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            </div>
          )}
          <div className="overflow-x-auto border-t">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="whitespace-nowrap">Created</TableHead>
                  <TableHead className="whitespace-nowrap">Payment Date</TableHead>
                  <TableHead className="whitespace-nowrap">Loan No</TableHead>
                  <TableHead className="whitespace-nowrap">Customer</TableHead>
                  <TableHead className="whitespace-nowrap">Amount Paid</TableHead>
                  <TableHead className="whitespace-nowrap">Mode</TableHead>
                  <TableHead className="whitespace-nowrap">Status</TableHead>
                  <TableHead className="whitespace-nowrap">Channel</TableHead>
                  <TableHead className="whitespace-nowrap">Branch</TableHead>
                  <TableHead className="whitespace-nowrap">Collected By</TableHead>
                  <TableHead className="whitespace-nowrap">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={11}>
                      <div className="py-10 text-center text-muted-foreground">Loading receipts…</div>
                    </TableCell>
                  </TableRow>
                )}
                {(!isLoading && receipts.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={11}>
                      <div className="py-10 text-center text-muted-foreground">No receipts found</div>
                    </TableCell>
                  </TableRow>
                )}
                {receipts.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.created_date || r.created_at || '-'}</TableCell>
                    <TableCell>{r.payment_date || '-'}</TableCell>
                    <TableCell className="font-medium">{r.loan_no}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span>{r.customer_name}</span>
                        <span className="text-muted-foreground text-xs">{r.customer_mobile_no}</span>
                      </div>
                    </TableCell>
                    <TableCell>₹ {Number(r.total_amount_paid || 0).toLocaleString()}</TableCell>
                    <TableCell>{r.payment_mode || '-'}</TableCell>
                    <TableCell>{r.payment_status || '-'}</TableCell>
                    <TableCell>{r.payment_channel || '-'}</TableCell>
                    <TableCell>{r.branch_name || r.branch?.branch_name || '-'}</TableCell>
                    <TableCell>{r.collected_by_name || '-'}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/cash-norms/${r.id}`, { state: { receipt: r } })}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {totalPages > 1 && (
        <Pagination className="pt-2">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => { e.preventDefault(); if (current > 1) onPageChange(current - 1); }}
                className={current === 1 ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
            {(() => {
              const windowSize = 5;
              let start = current;
              if (totalPages <= windowSize) {
                start = 1;
              } else if (current > totalPages - windowSize + 1) {
                start = Math.max(1, totalPages - windowSize + 1);
              }
              const end = Math.min(totalPages, start + windowSize - 1);
              const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
              return (
                <>
                  {pages.map((p) => (
                    <PaginationItem key={p}>
                      <PaginationLink href="#" isActive={p === current} onClick={(e) => { e.preventDefault(); onPageChange(p); }}>
                        {p}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  {end < totalPages && (
                    <>
                      <PaginationItem>
                        <PaginationEllipsis />
                      </PaginationItem>
                      <PaginationItem>
                        <PaginationLink href="#" onClick={(e) => { e.preventDefault(); onPageChange(totalPages); }}>
                          {totalPages}
                        </PaginationLink>
                      </PaginationItem>
                    </>
                  )}
                </>
              );
            })()}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => { e.preventDefault(); if (current < totalPages) onPageChange(current + 1); }}
                className={current === totalPages ? 'pointer-events-none opacity-50' : ''}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </>
  );
};
