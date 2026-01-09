import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { adminApi, CreateBranchPayload, AdminCity, ApiError } from '@/lib/api';
import { useApiForm } from '@/hooks/useApi';

export interface UiBranchForm {
  id?: number;
  branch_name: string;
  branch_code: string;
  address: string;
  pin_code: string;
  city_id: number | '';
  is_active: boolean;
  meta?: {
    manager_name?: string;
    manager_phone_number?: string;
    manager_address?: string;
    manager_email?: string;
  };
}

interface BranchModalsProps {
  // Add Modal
  isAddModalOpen: boolean;
  onAddModalChange: (open: boolean) => void;
  onBranchAdded?: () => void;

  // Edit Modal
  isEditModalOpen: boolean;
  onEditModalChange: (open: boolean) => void;
  editingBranch: { id: number; branch_name: string; branch_code: string; address: string; pin_code: string; city_id: number; is_active: boolean; meta?: Record<string, any> } | null;
  editForm: UiBranchForm;
  onEditFormChange: (field: keyof UiBranchForm, value: string | number | boolean) => void;
  onSaveEdit: () => void;
  onCancelEdit: () => void;
}

export const BranchModals: React.FC<BranchModalsProps> = ({
  isAddModalOpen,
  onAddModalChange,
  onBranchAdded,
  isEditModalOpen,
  onEditModalChange,
  editingBranch,
  editForm,
  onEditFormChange,
  onSaveEdit,
  onCancelEdit,
}) => {
  const [addForm, setAddForm] = useState<UiBranchForm>({ branch_name: '', branch_code: '', address: '', pin_code: '', city_id: '', is_active: true, meta: {} });
  const createBranchApi = useApiForm<any, CreateBranchPayload>();
  const [cities, setCities] = useState<AdminCity[]>([]);
  const [citiesLoaded, setCitiesLoaded] = useState(false);

  useEffect(() => {
    if (!isAddModalOpen) setAddForm({ branch_name: '', branch_code: '', address: '', pin_code: '', city_id: '', is_active: true, meta: {} });
  }, [isAddModalOpen]);

  // Lazy-load cities only when one of the modals opens and we haven't loaded yet
  useEffect(() => {
    const shouldLoad = (isAddModalOpen || isEditModalOpen) && !citiesLoaded;
    if (!shouldLoad) return;
    let active = true;
    (async () => {
      try {
        const res = await adminApi.getCities({ page: 1, per_page: 200 });
        if (!active) return;
        setCities(res.data.cities || []);
        setCitiesLoaded(true);
      } catch (e) {
        console.error('Failed to load cities', e instanceof ApiError ? e.message : e);
      }
    })();
    return () => { active = false; };
  }, [isAddModalOpen, isEditModalOpen, citiesLoaded]);

  const handleAddChange = (field: keyof UiBranchForm, value: string | number) => {
    setAddForm(prev => ({ ...prev, [field]: value }));
    if (createBranchApi.error) createBranchApi.setError(null);
  };
  const handleAddMetaChange = (field: keyof NonNullable<UiBranchForm['meta']>, value: string) => {
    setAddForm(prev => ({ ...prev, meta: { ...(prev.meta || {}), [field]: value } }));
    if (createBranchApi.error) createBranchApi.setError(null);
  };

  const handleCreate = async () => {
    if (!addForm.branch_name || !addForm.branch_code || !addForm.address || !addForm.pin_code || !addForm.city_id) {
      createBranchApi.setError('Please fill in all required fields');
      return;
    }
    const payload: CreateBranchPayload = {
      branch_name: addForm.branch_name,
      branch_code: addForm.branch_code.toUpperCase(),
      address: addForm.address,
      pin_code: addForm.pin_code,
      city_id: Number(addForm.city_id),
      is_active: !!addForm.is_active,
      meta: addForm.meta || {},
    };
    await createBranchApi.submitForm(
      payload,
      (data) => adminApi.createBranch(data),
      () => {
        onAddModalChange(false);
        onBranchAdded?.();
      }
    );
  };

  return (
    <>
      {/* Add Branch Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={onAddModalChange}>
        <DialogTrigger asChild>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add Branch
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Branch</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {createBranchApi.error && (
              <Alert variant="destructive">
                <AlertDescription>{createBranchApi.error}</AlertDescription>
              </Alert>
            )}
            <div>
              <Label>Branch Name *</Label>
              <Input value={addForm.branch_name} onChange={e => handleAddChange('branch_name', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Branch Code *</Label>
                <Input value={addForm.branch_code} onChange={e => handleAddChange('branch_code', e.target.value.toUpperCase())} />
              </div>
              <div>
                <Label>PIN Code *</Label>
                <Input value={addForm.pin_code} onChange={e => handleAddChange('pin_code', e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Address *</Label>
              <Input value={addForm.address} onChange={e => handleAddChange('address', e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Manager Name</Label>
                <Input value={addForm.meta?.manager_name || ''} onChange={e => handleAddMetaChange('manager_name', e.target.value)} />
              </div>
              <div>
                <Label>Manager Email</Label>
                <Input type="email" value={addForm.meta?.manager_email || ''} onChange={e => handleAddMetaChange('manager_email', e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Phone Number</Label>
                <Input value={addForm.meta?.manager_phone_number || ''} onChange={e => handleAddMetaChange('manager_phone_number', e.target.value)} />
              </div>
              <div>
                <Label>Manager Address</Label>
                <Input value={addForm.meta?.manager_address || ''} onChange={e => handleAddMetaChange('manager_address', e.target.value)} />
              </div>
            </div>
            <div>
              <Label>City *</Label>
              <select
                className="w-full border rounded px-3 py-2 text-sm"
                value={addForm.city_id}
                onChange={e => handleAddChange('city_id', Number(e.target.value))}
              >
                <option value="">Select city</option>
                {cities.filter(c => c.is_active !== false).map(c => (
                  <option key={c.id} value={c.id}>{c.city_name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between py-1">
              <Label htmlFor="branch-active">Active</Label>
              <Switch
                id="branch-active"
                checked={!!addForm.is_active}
                onCheckedChange={(checked) => setAddForm(prev => ({ ...prev, is_active: checked }))}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => onAddModalChange(false)} disabled={createBranchApi.isSubmitting}>Cancel</Button>
              <Button onClick={handleCreate} disabled={createBranchApi.isSubmitting || !addForm.branch_name || !addForm.branch_code || !addForm.pin_code || !addForm.address || !addForm.city_id}>
                {createBranchApi.isSubmitting ? 'Creating...' : 'Create'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Branch Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={(o) => { if (!o) onCancelEdit(); else onEditModalChange(o); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Branch</DialogTitle>
          </DialogHeader>
          {editingBranch && (
            <div className="space-y-4">
              <div>
                <Label>Branch Name *</Label>
                <Input value={editForm.branch_name} onChange={e => onEditFormChange('branch_name', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Branch Code *</Label>
                  <Input value={editForm.branch_code} onChange={e => onEditFormChange('branch_code', e.target.value.toUpperCase())} />
                </div>
                <div>
                  <Label>PIN Code *</Label>
                  <Input value={editForm.pin_code} onChange={e => onEditFormChange('pin_code', e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Address *</Label>
                <Input value={editForm.address} onChange={e => onEditFormChange('address', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Manager Name</Label>
                  <Input value={editForm.meta?.manager_name || ''} onChange={e => onEditFormChange('meta', { ...(editForm.meta || {}), manager_name: e.target.value } as any)} />
                </div>
                <div>
                  <Label>Manager Email</Label>
                  <Input type="email" value={editForm.meta?.manager_email || ''} onChange={e => onEditFormChange('meta', { ...(editForm.meta || {}), manager_email: e.target.value } as any)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Phone Number</Label>
                  <Input value={editForm.meta?.manager_phone_number || ''} onChange={e => onEditFormChange('meta', { ...(editForm.meta || {}), manager_phone_number: e.target.value } as any)} />
                </div>
                <div>
                  <Label>Manager Address</Label>
                  <Input value={editForm.meta?.manager_address || ''} onChange={e => onEditFormChange('meta', { ...(editForm.meta || {}), manager_address: e.target.value } as any)} />
                </div>
              </div>
              <div>
                <Label>City *</Label>
                <select
                  className="w-full border rounded px-3 py-2 text-sm"
                  value={editForm.city_id}
                  onChange={e => onEditFormChange('city_id', Number(e.target.value))}
                >
                  <option value="">Select city</option>
                  {cities.filter(c => c.is_active !== false).map(c => (
                    <option key={c.id} value={c.id}>{c.city_name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center justify-between py-1">
                <Label htmlFor="branch-active-edit">Active</Label>
                <Switch
                  id="branch-active-edit"
                  checked={!!editForm.is_active}
                  onCheckedChange={(checked) => onEditFormChange('is_active', checked)}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={onCancelEdit}>Cancel</Button>
                <Button onClick={onSaveEdit}>Save Changes</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
