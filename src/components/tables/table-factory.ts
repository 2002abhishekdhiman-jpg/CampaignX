import {
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  createTableHook,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
} from "@tanstack/react-table";

/**
 * App-wide table conventions: sorting, pagination, row selection and
 * column visibility, configured once for every CampaignX data table.
 */
export const tableFeaturesWithDefaults = tableFeatures({
  rowSortingFeature,
  columnVisibilityFeature,
  rowSelectionFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
});

export type AppFeatures = typeof tableFeaturesWithDefaults;

export const { useAppTable, createAppColumnHelper } = createTableHook({
  features: tableFeaturesWithDefaults,
  getRowId: (row: { id: string }) => row.id,
});
