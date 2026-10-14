"use client";

import { useMemo, useRef, useState } from "react";
import {
  Download,
  FileText,
  LayoutGrid,
  List,
  Palette,
  Search,
  Trash2,
  Upload,
  Video,
  Images,
  type LucideIcon,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Can } from "@/components/common/can";
import { PageHeader } from "@/components/common/page-header";
import { UserChip } from "@/components/common/user-chip";
import { TableSkeleton } from "@/components/common/skeletons";
import { EmptyState, ErrorState } from "@/components/common/states";
import { DataTable } from "@/components/tables/data-table";
import { createAppColumnHelper } from "@/components/tables/table-factory";
import { useAssets } from "@/hooks/use-modules";
import { assetService } from "@/services/content.service";
import { formatDate, humanize } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import type { Asset, AssetType } from "@/types";
import { cn } from "cn";

const helper = createAppColumnHelper<Asset>();

const TYPE_ICONS: Record<AssetType, LucideIcon> = {
  image: Images,
  video: Video,
  document: FileText,
  brand: Palette,
};

function typeFromFile(name: string): AssetType {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["mp4", "mov", "webm", "avi"].includes(ext)) return "video";
  if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext)) return "image";
  if (["zip", "ai", "psd", "fig"].includes(ext)) return "brand";
  return "document";
}

function UploadDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [folder, setFolder] = useState("Brand Assets");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!fileName) {
      toast.error("Choose a file first.");
      return;
    }
    setBusy(true);
    try {
      await assetService.create({
        name: fileName,
        type: typeFromFile(fileName),
        folder,
        size: "1.2 MB",
      });
      await queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success(`${fileName} uploaded successfully.`);
      setFileName(null);
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Upload asset</DialogTitle>
          <DialogDescription>Add images, videos, documents or brand files.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center transition-colors hover:border-primary/50 hover:bg-primary/5"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Upload className="size-5" />
            </span>
            <span className="text-sm font-medium">
              {fileName ?? "Click to choose a file"}
            </span>
            <span className="text-xs text-muted-foreground">
              PNG, JPG, MP4, PDF or ZIP up to 50 MB
            </span>
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              onChange={(event) => setFileName(event.target.files?.[0]?.name ?? null)}
            />
          </button>
          <div className="space-y-1.5">
            <Label>Folder</Label>
            <Select value={folder} onValueChange={setFolder}>
              <SelectTrigger className="w-full" aria-label="Folder">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Brand Assets", "Summer Product Launch", "Social Media", "Q3 Brand Awareness Push", "Unsorted"].map(
                  (option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={busy}>
            {busy ? "Uploading..." : "Upload"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AssetsPage() {
  const query = useAssets();
  const { can } = useAuth();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [folder, setFolder] = useState("all");
  const [localSearch, setLocalSearch] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);

  const queryClient = useQueryClient();

  const folders = useMemo(
    () => Array.from(new Set((query.data ?? []).map((asset) => asset.folder))),
    [query.data],
  );

  const rows = useMemo(() => {
    let result = query.data ?? [];
    if (folder !== "all") result = result.filter((asset) => asset.folder === folder);
    const search = localSearch.trim().toLowerCase();
    if (search) result = result.filter((asset) => asset.name.toLowerCase().includes(search));
    return result;
  }, [query.data, folder, localSearch]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await assetService.remove(deleteTarget.id);
      await queryClient.invalidateQueries({ queryKey: ["assets"] });
      toast.success("Asset deleted.");
      setDeleteTarget(null);
    } catch {
      toast.error("Something went wrong.");
    }
  };

  const columns = useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "File",
          cell: ({ row }) => {
            const Icon = TYPE_ICONS[row.original.type];
            return (
              <div className="flex items-center gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.original.name}</p>
                  <p className="text-xs text-muted-foreground">{humanize(row.original.type)}</p>
                </div>
              </div>
            );
          },
        }),
        helper.accessor("folder", {
          header: "Folder",
          cell: ({ getValue }) => <span className="text-sm">{getValue()}</span>,
        }),
        helper.accessor("size", {
          header: "Size",
          cell: ({ getValue }) => (
            <span className="text-sm tabular-nums text-muted-foreground">{getValue()}</span>
          ),
        }),
        helper.accessor("owner", {
          header: "Owner",
          cell: ({ getValue }) => <UserChip user={getValue()} />,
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
          cell: ({ row }) => (
            <div className="flex items-center justify-end gap-0.5">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Download ${row.original.name}`}
                onClick={() => toast.success(`${row.original.name} downloaded.`)}
              >
                <Download className="size-4" />
              </Button>
              {can("assets.delete") ? (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${row.original.name}`}
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => setDeleteTarget(row.original)}
                >
                  <Trash2 className="size-4" />
                </Button>
              ) : null}
            </div>
          ),
        }),
      ]),
    [can],
  );

  if (query.isPending) return <TableSkeleton rows={8} />;

  if (query.isError) {
    return (
      <div className="space-y-5">
        <PageHeader title="Assets" description="Every image, video and document in one library." />
        <ErrorState description="We couldn't load assets." onRetry={() => query.refetch()} />
      </div>
    );
  }

  const folderSelect = (
    <Select value={folder} onValueChange={setFolder}>
      <SelectTrigger size="sm" className="h-9 w-44" aria-label="Filter by folder">
        <SelectValue placeholder="Folder" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All folders</SelectItem>
        {folders.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const uploadButton = (
    <Can permission="assets.create">
      <Button onClick={() => setUploadOpen(true)}>
        <Upload className="size-4" data-slot="icon" /> Upload
      </Button>
    </Can>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Assets"
        description="Every image, video and document in one library."
        actions={uploadButton}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Tabs value={view} onValueChange={(value) => setView(value as "grid" | "list")}>
          <TabsList>
            <TabsTrigger value="grid">
              <LayoutGrid className="size-3.5" data-slot="icon" /> Grid
            </TabsTrigger>
            <TabsTrigger value="list">
              <List className="size-3.5" data-slot="icon" /> List
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {folderSelect}

        <div className="relative ml-auto w-full sm:w-56">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={localSearch}
            onChange={(event) => setLocalSearch(event.target.value)}
            placeholder="Search assets..."
            aria-label="Search assets"
            className="h-9 pl-8.5"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No assets found."
          description="Upload your first file to start building the library."
          action={uploadButton}
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {rows.map((asset) => {
            const Icon = TYPE_ICONS[asset.type];
            return (
              <div
                key={asset.id}
                className="group overflow-hidden rounded-xl border bg-card shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div
                  className={cn(
                    "relative flex h-28 items-center justify-center bg-gradient-to-br text-white/90",
                    asset.gradient,
                  )}
                >
                  <Icon className="size-8 opacity-90" />
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      variant="secondary"
                      size="icon-xs"
                      aria-label={`Download ${asset.name}`}
                      className="bg-white/90 text-foreground hover:bg-white"
                      onClick={() => toast.success(`${asset.name} downloaded.`)}
                    >
                      <Download className="size-3.5" />
                    </Button>
                    {can("assets.delete") ? (
                      <Button
                        variant="secondary"
                        size="icon-xs"
                        aria-label={`Delete ${asset.name}`}
                        className="bg-white/90 text-destructive hover:bg-white"
                        onClick={() => setDeleteTarget(asset)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    ) : null}
                  </div>
                </div>
                <div className="p-3">
                  <p className="truncate text-sm font-medium" title={asset.name}>
                    {asset.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {asset.folder} · {asset.size}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <UserChip user={asset.owner} />
                    <span className="text-[10.5px] text-muted-foreground">
                      {formatDate(asset.updatedAt, "MMM d")}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          searchPlaceholder="Search files..."
          exportName="campaignx-assets"
          emptyTitle="No assets found."
          emptyDescription="Upload your first file to start building the library."
        />
      )}

      <UploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleteTarget?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              The file will be removed from the library. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete asset</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
