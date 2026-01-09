import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Table, TableHeader, TableHead, TableRow, TableCell, TableBody } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { adminApi, ApiError, Branch, BranchInspectionData } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

// API-based data structures
interface ScorePoint {
  code: string;
  section: string;
  marks_carry: number;
  marks_obtained: number;
  percentage: number;
  total_receipts: number;
  scored_receipts: number;
  average_score: number;
  visitorComment?: string;
  immediateAction?: string;
}

// Date utilities
const formatDateForAPI = (date: Date): string => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD format
};

// Generate months for current year
const year = new Date().getFullYear();
const months = Array.from({ length: 12 }, (_, i) => {
  const date = new Date(year, i, 15); // 15th of each month
  const value = formatDateForAPI(date);
  const label = date.toLocaleString(undefined, { month: 'short', year: 'numeric' });
  return { value, label };
});



const Scorecard: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const isEmployee = user?.role === 'employee';
  
  // State management
  const [branches, setBranches] = useState<Branch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(months[new Date().getMonth()].value);
  const [inspectionData, setInspectionData] = useState<BranchInspectionData | null>(null);
  const [loading, setLoading] = useState(false);
  
  // Load branches
  const loadBranches = async () => {
    try {
      setBranchesLoading(true);
      const response = await adminApi.getBranches({ per_page: 100 });
      const branchList = Array.isArray(response.data) ? response.data : response.data?.branches || [];
      setBranches(branchList);
      
      // Set default selected branch
      if (branchList.length > 0 && !selectedBranchId) {
        const defaultId = isEmployee && user?.branchId ? String(user.branchId) : String(branchList[0].id);
        setSelectedBranchId(defaultId);
      }
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load branches';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    } finally {
      setBranchesLoading(false);
    }
  };
  
  // Load inspection data
  const loadInspectionData = async (branchId: string, date: string) => {
    if (!branchId || !date) return;
    
    try {
      setLoading(true);
      const response = await adminApi.getBranchInspection(branchId, date);
      setInspectionData(response.data);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : 'Failed to load inspection data';
      toast({ title: 'Error', description: message, variant: 'destructive' });
      setInspectionData(null);
    } finally {
      setLoading(false);
    }
  };
  
  // Load data on component mount
  useEffect(() => {
    loadBranches();
  }, []);
  
  // Load inspection data when branch or date changes
  useEffect(() => {
    if (selectedBranchId && selectedDate) {
      loadInspectionData(selectedBranchId, selectedDate);
    }
  }, [selectedBranchId, selectedDate]);
  
  // Set initial branch when branches are loaded
  useEffect(() => {
    if (branches.length > 0 && !selectedBranchId) {
      const defaultId = isEmployee && user?.branchId ? String(user.branchId) : String(branches[0].id);
      setSelectedBranchId(defaultId);
    }
  }, [branches, isEmployee, user?.branchId, selectedBranchId]);
  
  // When user context changes (e.g., login), ensure branchId is aligned
  useEffect(() => {
    if (isEmployee && user?.branchId) {
      setSelectedBranchId(String(user.branchId));
    }
  }, [isEmployee, user?.branchId]);

  const points = useMemo(() => {
    if (!inspectionData?.inspection_data) return [];
    return inspectionData.inspection_data.map((item, index) => ({
      code: `A.${index + 1}`,
      section: item.section,
      marks_carry: item.marks_carry,
      marks_obtained: item.marks_obtained,
      percentage: item.percentage,
      total_receipts: item.total_receipts,
      scored_receipts: item.scored_receipts,
      average_score: item.average_score,
      visitorComment: '',
      immediateAction: ''
    } as ScorePoint));
  }, [inspectionData]);

  const updateField = (code: string, field: 'visitorComment' | 'immediateAction', value: string) => {
    // For now, we'll store comments/actions locally as the API doesn't support updating them
    // This could be enhanced later to save to a local storage or separate API endpoint
    console.log(`Updating ${field} for ${code}: ${value}`);
  };

  // Dialog state
  const [open, setOpen] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [visitorDraft, setVisitorDraft] = useState('');
  const [actionDraft, setActionDraft] = useState('');

  const startEdit = (code: string) => {
    const point = points.find(p => p.code === code);
    setEditingCode(code);
    setVisitorDraft(point?.visitorComment || '');
    setActionDraft(point?.immediateAction || '');
    setOpen(true);
  };

  const saveEdit = () => {
    if (editingCode) {
      updateField(editingCode, 'visitorComment', visitorDraft);
      updateField(editingCode, 'immediateAction', actionDraft);
    }
    setOpen(false);
    setEditingCode(null);
  };

  const totalCarry = points.reduce((s, p) => s + p.marks_carry, 0);
  const totalObtain = points.reduce((s, p) => s + p.marks_obtained, 0);
  const totalPercent = totalCarry === 0 ? 0 : Math.round((totalObtain / totalCarry) * 100);

  return (
    <div className="space-y-6">
      <Card className="crm-card">
        <CardHeader className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <CardTitle>Scorecard</CardTitle>
              <CardDescription>Branch & date wise inspection performance and checklist details</CardDescription>
            </div>
            <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
              {!isEmployee && (
                <div className="w-full md:w-52">
                  <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
                    <SelectTrigger aria-label="Select Branch"><SelectValue placeholder="Select Branch" /></SelectTrigger>
                    <SelectContent>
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
              )}
              <div className="w-full md:w-40">
                <Select value={selectedDate} onValueChange={setSelectedDate}>
                  <SelectTrigger aria-label="Select Date"><SelectValue placeholder="Select Date" /></SelectTrigger>
                  <SelectContent className="max-h-72">
                    {months.map(m => (
                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              </div>
          </div>
          
          {/* Branch Information */}
          {inspectionData && (
            <div className="grid md:grid-cols-3 gap-4 text-sm mt-4 p-4 bg-muted/20 rounded-lg">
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
                <p className="font-medium">{inspectionData.branch_info.branch_address}</p>
              </div>
              <div>
                <p className="text-muted-foreground">In charge & Code</p>
                <p className="font-medium">{inspectionData.branch_info.in_charge_code}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Inspection Officials</p>
                <p className="font-medium">{inspectionData.branch_info.inspection_officials}</p>
              </div>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {/* Performance Metrics */}
          {inspectionData?.performance_metrics && (
            <div className="grid md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold">{inspectionData.performance_metrics.total_receipts.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Total Receipts</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold">₹{parseFloat(inspectionData.performance_metrics.total_amount).toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Total Amount</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold">{inspectionData.performance_metrics.average_processing_days.toFixed(1)}</div>
                  <p className="text-xs text-muted-foreground">Avg Processing Days</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-2xl font-bold">{inspectionData.performance_metrics.receipts_with_scores.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Receipts with Scores</p>
                </CardContent>
              </Card>
            </div>
          )}
          
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Section</TableHead>
                  <TableHead>CHECK LIST</TableHead>
                  <TableHead className="text-right">Carry</TableHead>
                  <TableHead className="text-right">Obtain</TableHead>
                  <TableHead className="text-right">% Score</TableHead>
                  <TableHead className="text-right">Total Receipts</TableHead>
                  <TableHead className="text-right">Scored Receipts</TableHead>
                  <TableHead className="text-right">Avg Score</TableHead>
                  <TableHead>Visitor Comment</TableHead>
                  <TableHead>Immediate Action</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-4">
                      Loading inspection data...
                    </TableCell>
                  </TableRow>
                ) : points.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} className="text-center py-4 text-muted-foreground">
                      {selectedBranchId ? 'No inspection data available for selected date' : 'Select a branch and date to view inspection data'}
                    </TableCell>
                  </TableRow>
                ) : points.map(p => {
                  return (
                    <TableRow key={p.code}>
                      <TableCell className="font-medium whitespace-nowrap">{p.code}</TableCell>
                      <TableCell className="min-w-[240px]">{p.section}</TableCell>
                      <TableCell className="text-right">{p.marks_carry}</TableCell>
                      <TableCell className="text-right">{p.marks_obtained}</TableCell>
                      <TableCell className="text-right">{p.percentage}%</TableCell>
                      <TableCell className="text-right">{p.total_receipts.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{p.scored_receipts.toLocaleString()}</TableCell>
                      <TableCell className="text-right">{p.average_score.toFixed(2)}</TableCell>
                      <TableCell className="text-xs min-w-[140px] whitespace-pre-line">{p.visitorComment || <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell className="text-xs min-w-[140px] whitespace-pre-line">{p.immediateAction || <span className="text-muted-foreground">—</span>}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => startEdit(p.code)}>View</Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                <TableRow className="font-semibold bg-muted/40">
                  <TableCell colSpan={2}>Total</TableCell>
                  <TableCell className="text-right">{totalCarry}</TableCell>
                  <TableCell className="text-right">{totalObtain}</TableCell>
                  <TableCell className="text-right">{totalPercent}%</TableCell>
                  <TableCell colSpan={5}></TableCell>
                  <TableCell className="text-right">—</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
          
          {/* Score Distribution */}
          {inspectionData?.performance_metrics.score_distribution && Object.keys(inspectionData.performance_metrics.score_distribution).length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-medium mb-3">Score Distribution</h4>
              <div className="grid grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-2">
                {Object.entries(inspectionData.performance_metrics.score_distribution)
                  .sort(([a], [b]) => parseInt(a) - parseInt(b))
                  .map(([score, count]) => (
                  <div key={score} className="text-center p-2 bg-muted/20 rounded">
                    <div className="text-lg font-bold">{count}</div>
                    <div className="text-xs text-muted-foreground">Score {score}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Score Point Details</DialogTitle>
            <DialogDescription>Edit visitor comment and immediate action for the selected month.</DialogDescription>
          </DialogHeader>
          {editingCode && (
            <div className="space-y-4">
              <div className="text-sm">
                <p className="text-muted-foreground">Code</p>
                <p className="font-medium">{editingCode}</p>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Visitor Comment</label>
                <Textarea
                  value={visitorDraft}
                  onChange={e => setVisitorDraft(e.target.value)}
                  placeholder="Enter visitor comment"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Immediate Action</label>
                <Textarea
                  value={actionDraft}
                  onChange={e => setActionDraft(e.target.value)}
                  placeholder="Enter immediate action"
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={saveEdit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Scorecard;
