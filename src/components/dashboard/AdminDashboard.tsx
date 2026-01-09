import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import useValidatedRoles from '@/hooks/useValidatedRoles';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { adminApi, ApiError, DashboardStatsData, Branch, BranchInspectionData } from '@/lib/api';
import {
  Users,
  Building2,
  Map,
  MapPin
} from 'lucide-react';
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const AdminDashboard = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { roles } = useValidatedRoles(true);
  const isAdmin = !!roles?.includes('admin');
  const isEmployee = !!roles?.includes('employee') && !isAdmin;
  const userBranchId = user?.branchId;
  const userBranchName = user?.branchName;

  // Dashboard stats state
  const [stats, setStats] = useState<DashboardStatsData | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  // Branch inspection state
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [inspectionData, setInspectionData] = useState<BranchInspectionData | null>(null);
  const [inspectionLoading, setInspectionLoading] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');

  // Load dashboard stats
  const loadDashboardStats = async () => {
    if (isEmployee) return; // Don't load stats for employees
    
    try {
      setStatsLoading(true);
      const response = await adminApi.getDashboardStats();
      setStats(response.data);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load dashboard statistics';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setStatsLoading(false);
    }
  };

  // Load branches
  const loadBranches = async () => {
    try {
      setBranchesLoading(true);
      const response = await adminApi.getBranches({ per_page: 100 });
      const branchList = Array.isArray(response.data) ? response.data : response.data?.branches || [];
      setBranches(branchList);
      
      // Set default selected branch
      if (branchList.length > 0 && !selectedBranchId) {
        const defaultId = isEmployee && userBranchId ? String(userBranchId) : String(branchList[0].id);
        setSelectedBranchId(defaultId);
      }
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load branches';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setBranchesLoading(false);
    }
  };

  // Load branch inspection data
  const loadBranchInspection = async (branchId: string) => {
    if (!branchId) return;
    
    try {
      setInspectionLoading(true);
      const response = await adminApi.getBranchInspection(branchId);
      setInspectionData(response.data);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load branch inspection data';
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });
      setInspectionData(null);
    } finally {
      setInspectionLoading(false);
    }
  };

  // Load data on component mount
  useEffect(() => {
    loadDashboardStats();
    loadBranches();
  }, [isEmployee]);

  // Set initial selected branch when branches are loaded
  useEffect(() => {
    if (branches.length > 0 && !selectedBranchId) {
      const defaultId = isEmployee && userBranchId ? String(userBranchId) : String(branches[0].id);
      setSelectedBranchId(defaultId);
    }
  }, [branches, isEmployee, userBranchId, selectedBranchId]);

  const selectedBranch = branches.find(b => String(b.id) === selectedBranchId);

  useEffect(() => {
    if (isEmployee && userBranchId) {
      setSelectedBranchId(String(userBranchId));
    }
  }, [isEmployee, userBranchId]);

  // Load inspection data when selected branch changes
  useEffect(() => {
    if (selectedBranchId) {
      loadBranchInspection(selectedBranchId);
    }
  }, [selectedBranchId]);

  // Calculate totals from inspection data
  const totalCarry = inspectionData?.inspection_data.reduce((s, x) => s + x.marks_carry, 0) || 0;
  const totalObtained = inspectionData?.inspection_data.reduce((s, x) => s + x.marks_obtained, 0) || 0;
  const percentScore = totalCarry === 0 ? 0 : Math.round((totalObtained / totalCarry) * 100);


  return (
    <div className="space-y-6">
      {/* Stats Grid (hide for employees) */}
      {!isEmployee && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="crm-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stats?.branches.label || 'Branches'}
              </CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsLoading ? '...' : stats ? (stats.branches.active || stats.branches.total) : '0'}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.branches.description || 'Active / total branches'}
              </p>
            </CardContent>
          </Card>
          <Card className="crm-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stats?.states.label || 'States'}
              </CardTitle>
              <Map className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsLoading ? '...' : stats ? stats.states.total : '0'}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.states.description || 'In master data'}
              </p>
            </CardContent>
          </Card>
          <Card className="crm-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stats?.cities.label || 'Cities'}
              </CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsLoading ? '...' : stats ? (stats.cities.mapped || stats.cities.total) : '0'}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.cities.description || 'Mapped to states'}
              </p>
            </CardContent>
          </Card>
          <Card className="crm-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stats?.employees.label || 'Employees'}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {statsLoading ? '...' : stats ? (stats.employees.active || stats.employees.total) : '0'}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats?.employees.description || 'Active users'}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Branch Inspection Report Card */}
      <Card className="crm-card">
        <CardHeader className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle className="text-lg">Branch Inspection Report Card</CardTitle>
              <CardDescription>Branch wise inspection performance snapshot</CardDescription>
            </div>
            {!isEmployee ? (
              <div className="w-full md:w-60">
                <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
                  <SelectTrigger aria-label="Select Branch"><SelectValue placeholder="Select Branch" /></SelectTrigger>
                  <SelectContent className="max-h-60 overflow-y-auto">
                    {branchesLoading ? (
                      <SelectItem value="loading" disabled>Loading branches...</SelectItem>
                    ) : branches.length === 0 ? (
                      <SelectItem value="no-branches" disabled>No branches available</SelectItem>
                    ) : branches.map(b => (
                      <SelectItem key={b.id} value={String(b.id)}>{b.branch_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                Viewing branch: <span className="font-medium">{userBranchName || selectedBranch?.branch_name || '-'}</span>
              </div>
            )}
          </div>
          {inspectionLoading && (
            <div className="grid md:grid-cols-3 gap-4 text-sm mt-2">
              <div className="animate-pulse">Loading inspection data...</div>
            </div>
          )}
          {inspectionData && (
            <div className="grid md:grid-cols-3 gap-4 text-sm mt-2">
              <div>
                <p className="text-muted-foreground">Branch Name</p>
                <p className="font-medium">{inspectionData.branch_info.branch_name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Company Name</p>
                <p className="font-medium">{inspectionData.branch_info.company_name}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Inspection Date</p>
                <p className="font-medium">{inspectionData.branch_info.inspection_date}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Branch Address</p>
                <p className="font-medium truncate" title={inspectionData.branch_info.branch_address}>{inspectionData.branch_info.branch_address || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">In charge & Code</p>
                <p className="font-medium">{inspectionData.branch_info.in_charge_code || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Inspection Officials/Firm</p>
                <p className="font-medium">{inspectionData.branch_info.inspection_officials}</p>
              </div>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">I</TableHead>
                  <TableHead>Section - Process</TableHead>
                  <TableHead className="text-right">Marks Carry</TableHead>
                  <TableHead className="text-right">Marks Obtained</TableHead>
                  <TableHead className="text-right">% Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inspectionLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">
                      Loading inspection data...
                    </TableCell>
                  </TableRow>
                ) : inspectionData?.inspection_data.length ? (
                  inspectionData.inspection_data.map((sec, index) => {
                    const pct = sec.marks_carry === 0 ? 0 : Math.round((sec.marks_obtained / sec.marks_carry) * 100);
                    return (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{String.fromCharCode(65 + index)}</TableCell>
                        <TableCell>{sec.section}</TableCell>
                        <TableCell className="text-right">{sec.marks_carry}</TableCell>
                        <TableCell className="text-right">{sec.marks_obtained}</TableCell>
                        <TableCell className="text-right">{sec.percentage}%</TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4 text-muted-foreground">
                      {selectedBranchId ? 'No inspection data available' : 'Select a branch to view inspection data'}
                    </TableCell>
                  </TableRow>
                )}
                <TableRow className="font-semibold bg-muted/40">
                  <TableCell colSpan={2}>Total</TableCell>
                  <TableCell className="text-right">{totalCarry}</TableCell>
                  <TableCell className="text-right">{totalObtained}</TableCell>
                  <TableCell className="text-right">{percentScore}%</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default AdminDashboard;