"use client";

import { useMemo, useState } from "react";
import { Download, FileBarChart, Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Can } from "@/components/common/can";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { useReports } from "@/hooks/use-modules";
import { reportService } from "@/services/report.service";
import { humanize } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { Report, ReportType } from "@/types";

const helper = createAppColumnHelper<Report>();

const TYPES: ReportType[] = ["campaign", "lead", "roi", "budget", "team", "performance"];

const NEW_REPORTS: { type: ReportType; name: string }[] = [
  { type: "performance", name: "Weekly performance snapshot" },
  { type: "roi", name: "Channel ROI analysis" },
  { type: "lead", name: "Lead source breakdown" },
  { type: "budget", name: "Budget utilization report" },
  { type: "team", name: "Team workload report" },
  { type: "campaign", name: "Campaign summary" },
];

function RowActions({ report }: { report: Report }) {
  const { can } = useAuth();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${report.name}`}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuItem
          disabled={report.status !== "ready"}
          onClick={() => toast.success(`Opening “${report.name}”...`)}
        >
          <Play className="size-4" /> View
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={!can("reports.export") || report.status !== "ready"}
          onClick={() => toast.success(`${report.name} (${report.format}) downloaded.`)}
        >
          <Download className="size-4" /> Download
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ReportsPage() {
  const query = useReports();
  const { can } = useAuth();
  const [typeFilter, setTypeFilter] = useState("all");
  const [generating, setGenerating] = useState(false);

  const rows = useMemo(() => {
    const result = query.data ?? [];
    return typeFilter === "all"
      ? result
      : result.filter((report) => report.type === typeFilter);
  }, [query.data, typeFilter]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "Report",
          cell: ({ row }) => (
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileBarChart className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate font-medium">{row.original.name}</p>
                <p className="text-xs text-muted-foreground">{humanize(row.original.type)} report</p>
              </div>
            </div>
          ),
        }),
        helper.accessor("type", {
          header: "Type",
          cell: ({ getValue }) => (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {humanize(getValue())}
            </span>
          ),
        }),
        helper.accessor("status", {
          header: "Status",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("format", {
          header: "Format",
          cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
        }),
        helper.accessor("size", {
          header: "Size",
          cell: ({ getValue }) => (
            <span className="text-sm tabular-nums text-muted-foreground">{getValue()}</span>
          ),
        }),
        helper.accessor("generatedAt", {
          header: "Generated",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">{getValue()}</span>
          ),
        }),
        helper.display({
          id: "actions",
          header: "Actions",
          enableSorting: false,
          enableHiding: false,
          cell: ({ row }) => <RowActions report={row.original} />,
        }),
      ]),
    [],
  );

  const handleGenerate = async () => {
    const pick = NEW_REPORTS[Math.floor(Math.random() * NEW_REPORTS.length)];
    setGenerating(true);
    try {
      await reportService.generate(pick.type, pick.name);
      await query.refetch();
      toast.success("Report generated successfully.");
    } catch {
      toast.error("Something went wrong.");
    } finally {
      setGenerating(false);
    }
  };

  if (query.isPending) return <TableSkeleton rows={8} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Reports" description="Generate, export and schedule reporting." />
        <ErrorState description="We couldn't load reports." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports"
        description="Generate, export and schedule reporting for every stakeholder."
        actions={
          <Can permission="reports.view">
            <Button onClick={handleGenerate} disabled={generating}>
              {generating ? (
                <Loader2 className="size-4 animate-spin" data-slot="icon" />
              ) : (
                <FileBarChart className="size-4" data-slot="icon" />
              )}
              Generate report
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={rows}
        exportName="campaignx-reports"
        searchPlaceholder="Search reports..."
        emptyTitle="No reports found."
        emptyDescription="Generate your first report to get started."
        emptyAction={
          can("reports.view") ? (
            <Button size="sm" onClick={handleGenerate} disabled={generating}>
              Generate report
            </Button>
          ) : null
        }
        toolbar={
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by type">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {humanize(type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
        bulkActions={(selected) =>
          can("reports.export") ? (
            <Button
              variant="outline"
              size="xs"
              onClick={() => toast.success(`${selected.length} report(s) queued for export.`)}
            >
              <Download className="size-3.5" /> Export selected
            </Button>
          ) : null
        }
      />
    </div>
  );
}
