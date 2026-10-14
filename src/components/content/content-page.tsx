"use client";

import { useMemo, useState } from "react";
import { FilePlus2, Rocket } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { useContent } from "@/hooks/use-modules";
import { contentService } from "@/services/content.service";
import { formatDate, formatNumber, humanize } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { ContentItem, ContentStatus } from "@/types";

const helper = createAppColumnHelper<ContentItem>();

const STATUSES: ContentStatus[] = ["draft", "review", "approved", "published", "archived"];
const TYPES = [
  { value: "campaign-copy", label: "Campaign Copy" },
  { value: "social-post", label: "Social Post" },
  { value: "email-content", label: "Email Content" },
  { value: "landing-page", label: "Landing Page" },
  { value: "ad-copy", label: "Ad Copy" },
];

function ContentRowActions({ item }: { item: ContentItem }) {
  const queryClient = useQueryClient();
  const { can } = useAuth();

  const setStatus = async (status: ContentStatus) => {
    try {
      await contentService.updateStatus(item.id, status);
      await queryClient.invalidateQueries({ queryKey: ["content"] });
      toast.success("Changes saved.");
    } catch {
      toast.error("Something went wrong.");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${item.title}`}>
          <MoreHorizontal className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Move to</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {STATUSES.filter((status) => status !== item.status).map((status) => (
          <DropdownMenuItem
            key={status}
            disabled={
              status === "published" ? !can("publish") : !can("content.update")
            }
            onClick={() => setStatus(status)}
          >
            {humanize(status)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ContentPage() {
  const query = useContent();
  const { can } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const rows = useMemo(() => {
    let result = query.data ?? [];
    if (statusFilter !== "all") result = result.filter((item) => item.status === statusFilter);
    if (typeFilter !== "all") result = result.filter((item) => item.type === typeFilter);
    return result;
  }, [query.data, statusFilter, typeFilter]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("title", {
          header: "Content",
          cell: ({ row }) => (
            <div className="max-w-[300px]">
              <p className="truncate font-medium text-foreground">{row.original.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {humanize(row.original.type)} · {row.original.channel}
              </p>
            </div>
          ),
        }),
        helper.accessor("campaign", {
          header: "Campaign",
          cell: ({ getValue }) => (
            <span className="block max-w-[190px] truncate text-sm text-muted-foreground">
              {getValue()}
            </span>
          ),
        }),
        helper.accessor("status", {
          header: "Status",
          cell: ({ getValue }) => <StatusBadge value={getValue()} />,
        }),
        helper.accessor("owner", {
          header: "Owner",
          cell: ({ getValue }) => <UserChip user={getValue()} />,
        }),
        helper.accessor("words", {
          header: "Words",
          cell: ({ getValue }) => (
            <span className="tabular-nums text-sm">{formatNumber(getValue())}</span>
          ),
        }),
        helper.accessor("updatedAt", {
          header: "Updated",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {formatDate(getValue())}
            </span>
          ),
        }),
        helper.display({
          id: "actions",
          header: "Actions",
          enableSorting: false,
          enableHiding: false,
          cell: ({ row }) => <ContentRowActions item={row.original} />,
        }),
      ]),
    [],
  );

  if (query.isPending) return <TableSkeleton rows={10} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Content" description="Campaign copy, social posts, emails and landing pages." />
        <ErrorState description="We couldn't load content." onRetry={() => query.refetch()} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Content"
        description="Campaign copy, social posts, emails and landing pages."
        actions={
          <Can permission="content.create">
            <Button
              onClick={() =>
                toast.success("Draft created — open it to start writing.")
              }
            >
              <FilePlus2 className="size-4" data-slot="icon" /> New Content
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={rows}
        exportName="campaignx-content"
        searchPlaceholder="Search content, campaigns..."
        emptyTitle="No content found."
        emptyDescription="Create your first content item to get the workflow going."
        toolbar={
          <>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {humanize(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger size="sm" className="h-9 w-40" aria-label="Filter by type">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
        actions={
          can("publish") ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.success("Publishing queue is clear.")}
            >
              <Rocket className="size-3.5" /> Queue
            </Button>
          ) : null
        }
      />
    </div>
  );
}
