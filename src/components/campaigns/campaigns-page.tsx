"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  Copy,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { CampaignSkeleton } from "@/components/common/skeletons";
import { ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper, type AppFeatures } from "@/components/tables/table-factory";
import { CreateCampaignDialog } from "./create-campaign-dialog";
import { CHANNELS } from "@/constants/channels";
import {
  useCampaigns,
  useCreateCampaign,
  useDeleteCampaign,
  useUpdateCampaign,
} from "@/hooks/use-campaigns";
import { formatCurrency, formatDateShort, formatNumber, formatPercent } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { Campaign } from "@/types";
import { toast } from "sonner";

const helper = createAppColumnHelper<Campaign>();

interface RowActionsProps {
  campaign: Campaign;
  onEdit: (campaign: Campaign) => void;
}

function RowActions({ campaign, onEdit }: RowActionsProps) {
  const { can } = useAuth();
  const router = useRouter();
  const duplicate = useCreateCampaign();
  const archive = useUpdateCampaign();
  const remove = useDeleteCampaign();

  const handleDuplicate = () => {
    duplicate.mutate({
      name: `${campaign.name} (Copy)`,
      description: campaign.description,
      budget: campaign.budget,
      startDate: campaign.startDate.slice(0, 10),
      endDate: campaign.endDate.slice(0, 10),
      channels: campaign.channels,
    });
  };

  return (
    <div className="flex items-center justify-end gap-0.5" onClick={(event) => event.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${campaign.name}`}>
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={() => router.push(`/campaigns/${campaign.id}`)}>
            <Eye className="size-4" /> View
          </DropdownMenuItem>
          {can("campaigns.update") ? (
            <DropdownMenuItem onClick={() => onEdit(campaign)}>
              <Pencil className="size-4" /> Edit
            </DropdownMenuItem>
          ) : null}
          {can("campaigns.create") ? (
            <DropdownMenuItem onClick={handleDuplicate}>
              <Copy className="size-4" /> Duplicate
            </DropdownMenuItem>
          ) : null}
          {can("archive") ? (
            <DropdownMenuItem
              onClick={() => archive.mutate({ id: campaign.id, patch: { status: "archived" } })}
            >
              <Archive className="size-4" /> Archive
            </DropdownMenuItem>
          ) : null}
          {can("campaigns.delete") ? (
            <>
              <DropdownMenuSeparator />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem variant="destructive" onSelect={(event) => event.preventDefault()}>
                    <Trash2 className="size-4" /> Delete
                  </DropdownMenuItem>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete “{campaign.name}”?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This permanently removes the campaign and its tasks. This action cannot
                      be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => remove.mutate(campaign.id)}>
                      Delete campaign
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function CampaignsPage() {
  const query = useCampaigns();
  const { can } = useAuth();
  const [statusFilter, setStatusFilter] = useState("all");
  const [channelFilter, setChannelFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Campaign | null>(null);

  const onEdit = useCallback((campaign: Campaign) => setEditTarget(campaign), []);

  const owners = useMemo(() => {
    const names = new Set((query.data ?? []).map((campaign) => campaign.owner.name));
    return Array.from(names);
  }, [query.data]);

  const rows = useMemo(() => {
    let result = query.data ?? [];
    if (statusFilter !== "all") result = result.filter((c) => c.status === statusFilter);
    if (channelFilter !== "all") result = result.filter((c) => c.channels.includes(channelFilter as Campaign["channels"][number]));
    if (ownerFilter !== "all") result = result.filter((c) => c.owner.name === ownerFilter);
    return result;
  }, [query.data, statusFilter, channelFilter, ownerFilter]);

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "Campaign",
          cell: ({ row }) => (
            <div className="max-w-[240px]">
              <p className="truncate font-medium text-foreground">{row.original.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {row.original.description}
              </p>
            </div>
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
        helper.accessor("channels", {
          header: "Channels",
          enableSorting: false,
          cell: ({ getValue }) => (
            <div className="flex flex-wrap gap-1">
              {getValue().slice(0, 2).map((channel) => (
                <span
                  key={channel}
                  className="rounded-md bg-muted px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground"
                >
                  {channel}
                </span>
              ))}
              {getValue().length > 2 ? (
                <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[10.5px] font-medium text-primary">
                  +{getValue().length - 2}
                </span>
              ) : null}
            </div>
          ),
        }),
        helper.accessor("budget", {
          header: "Budget",
          cell: ({ getValue }) => (
            <span className="tabular-nums">{formatCurrency(getValue(), true)}</span>
          ),
        }),
        helper.accessor("leads", {
          header: "Leads",
          cell: ({ getValue }) => (
            <span className="tabular-nums">{formatNumber(getValue())}</span>
          ),
        }),
        helper.accessor("conversion", {
          header: "Conv.",
          cell: ({ getValue }) => (
            <span className="tabular-nums">{formatPercent(getValue())}</span>
          ),
        }),
        helper.accessor("roi", {
          header: "ROI",
          cell: ({ getValue }) => {
            const value = getValue();
            return (
              <span
                className={
                  value >= 4
                    ? "font-medium tabular-nums text-success"
                    : value >= 2
                      ? "tabular-nums text-foreground"
                      : "tabular-nums text-muted-foreground"
                }
              >
                {value.toFixed(1)}x
              </span>
            );
          },
        }),
        helper.accessor("startDate", {
          header: "Start",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {formatDateShort(getValue())}
            </span>
          ),
        }),
        helper.accessor("endDate", {
          header: "End",
          cell: ({ getValue }) => (
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              {formatDateShort(getValue())}
            </span>
          ),
        }),
        helper.display({
          id: "actions",
          header: "Actions",
          enableSorting: false,
          enableHiding: false,
          cell: ({ row }) => <RowActions campaign={row.original} onEdit={onEdit} />,
        }),
      ]),
    [onEdit],
  );

  if (query.isPending) {
    return <CampaignSkeleton />;
  }

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Campaigns"
          description="Plan, launch and optimize every campaign in one workspace."
        />
        <ErrorState
          description="We couldn't load your campaigns."
          onRetry={() => query.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Campaigns"
        description="Plan, launch and optimize every campaign in one workspace."
        actions={
          <Can permission="campaigns.create">
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" data-slot="icon" />
              New Campaign
            </Button>
          </Can>
        }
      />

      <DataTable
        columns={columns}
        data={rows}
        selectable
        exportName="campaignx-campaigns"
        searchPlaceholder="Search campaigns, owners, channels..."
        emptyTitle="No campaigns found."
        emptyDescription="Create your first campaign to get started, or adjust your filters."
        emptyAction={
          can("campaigns.create") ? (
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" data-slot="icon" />
              Create Campaign
            </Button>
          ) : null
        }
        toolbar={
          <>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {["active", "draft", "scheduled", "paused", "completed", "archived"].map(
                  (status) => (
                    <SelectItem key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>

            <Select value={channelFilter} onValueChange={setChannelFilter}>
              <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by channel">
                <SelectValue placeholder="Channel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All channels</SelectItem>
                {CHANNELS.map((channel) => (
                  <SelectItem key={channel} value={channel}>
                    {channel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={ownerFilter} onValueChange={setOwnerFilter}>
              <SelectTrigger size="sm" className="h-9 w-36" aria-label="Filter by owner">
                <SelectValue placeholder="Owner" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All owners</SelectItem>
                {owners.map((owner) => (
                  <SelectItem key={owner} value={owner}>
                    {owner}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        }
        bulkActions={(selected) =>
          can("archive") ? (
            <ArchiveSelectedButton campaigns={selected} />
          ) : null
        }
      />

      <CreateCampaignDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
      />
      <CreateCampaignDialog
        campaign={editTarget ?? undefined}
        open={Boolean(editTarget)}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null);
        }}
      />
    </div>
  );
}

function ArchiveSelectedButton({ campaigns }: { campaigns: Campaign[] }) {
  const archive = useUpdateCampaign();
  return (
    <Button
      variant="outline"
      size="xs"
      disabled={archive.isPending}
      onClick={() => {
        campaigns.forEach((campaign) =>
          archive.mutate({ id: campaign.id, patch: { status: "archived" } }),
        );
        toast.success(`${campaigns.length} campaign(s) archived.`);
      }}
    >
      <Archive className="size-3.5" data-slot="icon" />
      Archive selected
    </Button>
  );
}

export type { AppFeatures };
