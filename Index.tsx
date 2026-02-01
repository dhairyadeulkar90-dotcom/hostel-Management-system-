import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { StatsCard } from "@/components/StatsCard";
import { ComplaintCard } from "@/components/ComplaintCard";
import { ComplaintForm } from "@/components/ComplaintForm";
import { ComplaintDetails } from "@/components/ComplaintDetails";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mockComplaints } from "@/data/mockComplaints";
import {
  Complaint,
  ComplaintStatus,
  UserRole,
  DashboardStats,
  categoryLabels,
  statusLabels,
} from "@/types/complaint";
import {
  ClipboardList,
  Clock,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
} from "lucide-react";

const Index = () => {
  const [role, setRole] = useState<UserRole>("student");
  const [complaints, setComplaints] = useState<Complaint[]>(mockComplaints);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const stats: DashboardStats = useMemo(() => ({
    total: complaints.length,
    pending: complaints.filter((c) => c.status === "pending").length,
    inProgress: complaints.filter((c) => c.status === "in-progress").length,
    resolved: complaints.filter((c) => c.status === "resolved").length,
    urgent: complaints.filter((c) => c.priority === "urgent" && c.status !== "resolved").length,
  }), [complaints]);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesSearch =
        complaint.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        complaint.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        complaint.roomNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        complaint.studentName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "all" || complaint.status === statusFilter;
      const matchesCategory = categoryFilter === "all" || complaint.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [complaints, searchQuery, statusFilter, categoryFilter]);

  const handleStatusChange = (id: string, status: ComplaintStatus) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status,
              updatedAt: new Date(),
              resolvedAt: status === "resolved" ? new Date() : c.resolvedAt,
            }
          : c
      )
    );
  };

  const handleAddNote = (id: string, note: string) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              wardenNotes: note,
              updatedAt: new Date(),
            }
          : c
      )
    );
  };

  const handleNewComplaint = (
    complaintData: Omit<Complaint, "id" | "createdAt" | "updatedAt" | "status">
  ) => {
    const newComplaint: Complaint = {
      ...complaintData,
      id: `complaint-${Date.now()}`,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setComplaints((prev) => [newComplaint, ...prev]);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header role={role} onRoleChange={setRole} onNewComplaint={() => setIsFormOpen(true)} />

      <main className="container mx-auto px-4 py-8">
        {/* Stats Section */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold text-foreground mb-4">
            {role === "warden" ? "Overview" : "Your Complaints Overview"}
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatsCard
              title="Total Complaints"
              value={stats.total}
              icon={ClipboardList}
              variant="default"
            />
            <StatsCard
              title="Pending"
              value={stats.pending}
              icon={Clock}
              variant="warning"
            />
            <StatsCard
              title="In Progress"
              value={stats.inProgress}
              icon={Wrench}
              variant="default"
            />
            <StatsCard
              title="Resolved"
              value={stats.resolved}
              icon={CheckCircle2}
              variant="success"
            />
            <StatsCard
              title="Urgent"
              value={stats.urgent}
              icon={AlertTriangle}
              variant="danger"
            />
          </div>
        </section>

        {/* Filters Section */}
        <section className="mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search complaints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-3">
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as ComplaintStatus | "all")}>
                <SelectTrigger className="w-[140px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {Object.entries(categoryLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Complaints List */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">
              {role === "warden" ? "All Complaints" : "My Complaints"}
            </h2>
            <span className="text-sm text-muted-foreground">
              {filteredComplaints.length} complaint{filteredComplaints.length !== 1 ? "s" : ""}
            </span>
          </div>

          {filteredComplaints.length === 0 ? (
            <EmptyState
              title="No complaints found"
              description={
                searchQuery || statusFilter !== "all" || categoryFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : role === "student"
                  ? "You haven't submitted any complaints yet. Click below to submit your first one."
                  : "No complaints have been submitted yet."
              }
              actionLabel={role === "student" && !searchQuery ? "Submit a Complaint" : undefined}
              onAction={role === "student" && !searchQuery ? () => setIsFormOpen(true) : undefined}
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredComplaints.map((complaint, index) => (
                <div
                  key={complaint.id}
                  className={`stagger-${(index % 4) + 1}`}
                  style={{ opacity: 0, animation: "slide-up 0.3s ease-out forwards" }}
                >
                  <ComplaintCard
                    complaint={complaint}
                    isWarden={role === "warden"}
                    onStatusChange={handleStatusChange}
                    onViewDetails={(c) => setSelectedComplaint(c)}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Modals */}
      <ComplaintForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSubmit={handleNewComplaint}
      />

      <ComplaintDetails
        complaint={selectedComplaint}
        open={!!selectedComplaint}
        onOpenChange={(open) => !open && setSelectedComplaint(null)}
        isWarden={role === "warden"}
        onStatusChange={handleStatusChange}
        onAddNote={handleAddNote}
      />
    </div>
  );
};

export default Index;
