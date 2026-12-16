// dashboard/src/app/(dashboard)/admin/packages/page.tsx
"use client";
import { DemoTour } from "@/components/dashboard/DemoTour";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { packageService, Package } from "@/services/packageService";
import ScheduleListAdminSection from "@/components/packages/ScheduleListAdminSection";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/authStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getImageUrl } from "@/lib/utils";
import { PACKAGE_TYPE_LABELS } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Eye,
  Loader2,
  Plane,
  Building2,
  Download,
  Upload,
  FileSpreadsheet,
  CalendarDays,
  Image as ImageIcon,
  Ban,
  Check,
  RefreshCw,
  ListPlus,
  PinOff,
  ArrowUpDown,
  Pin,
} from "lucide-react";
import Link from "next/link";
import { format, differenceInDays } from "date-fns";
import { cn } from "@/lib/utils";
import { StatusPill as Pill, STATUS_DOT as DOT } from "@/components/ui/status-pill";
import { id as localeId } from "date-fns/locale";
import PinnedPackagesDialog from "@/components/packages/PinnedPackagesDialog";

export default function PackagesPage() {
  const { toast } = useToast();
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isFinanceReadOnly = user?.role === "FINANCE";

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [pinnedOnlyFilter, setPinnedOnlyFilter] = useState(false);
  const [showPinnedDialog, setShowPinnedDialog] = useState(false);
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  // Fetch Packages
  const { data, isLoading } = useQuery({
    queryKey: [
      "packages",
      { search, type: typeFilter, page, isPinned: pinnedOnlyFilter ? true : undefined },
    ],
    queryFn: () =>
      packageService.getAll({
        search: search || undefined,
        type: typeFilter !== "all" ? typeFilter : undefined,
        isPinned: pinnedOnlyFilter ? true : undefined,
        page,
        limit: 10,
      }),
  });

  const packages = data?.data?.packages || [];
  const pagination = data?.data?.pagination;
  const summary = data?.data?.summary;

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: packageService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      setDeleteId(null);
      toast({ title: "Paket Berhasil Dihapus" });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal Menghapus",
        description: error.response?.data?.message,
      });
    },
  });

  // Import Mutation
  const importMutation = useMutation({
    mutationFn: packageService.importExcel,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      toast({
        title: "Import Berhasil",
        description: `${data.data.success} paket berhasil diimport`,
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Import Gagal",
        description: error.response?.data?.message,
      });
    },
  });

  // Quick Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number;
      status: "AUTO" | "OPEN" | "SOLD_OUT" | "CLOSED";
    }) => packageService.update(id, { manualBookingStatus: status }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      const label =
        variables.status === "SOLD_OUT"
          ? "Paket diatur menjadi Sold Out / Habis"
          : variables.status === "OPEN"
            ? "Paket dibuka kembali"
            : variables.status === "CLOSED"
              ? "Paket ditutup"
              : "Status ketersediaan diatur ke Otomatis";
      toast({ title: "Status Paket Diperbarui", description: label });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal Memperbarui Status",
        description: error.response?.data?.message || "Terjadi kesalahan",
      });
    },
  });

  // Toggle Pin Mutation
  const togglePinMutation = useMutation({
    mutationFn: ({
      id,
      isPinned,
      pinnedOrder,
    }: {
      id: number;
      isPinned: boolean;
      pinnedOrder?: number;
    }) => packageService.togglePin(id, isPinned, pinnedOrder),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["packages-for-pinned-dialog"] });
      toast({
        title: variables.isPinned ? "Paket Disematkan" : "Sematan Paket Dilepas",
        description: variables.isPinned
          ? "Paket sekarang berada di posisi paling atas."
          : "Paket kembali ke urutan reguler.",
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal Mengubah Sematan",
        description: error.response?.data?.message || "Terjadi kesalahan",
      });
    },
  });

  // Handle Export
  const handleExport = async () => {
    try {
      await packageService.exportExcel();
      toast({ title: "Export Berhasil" });
    } catch (error) {
      toast({ variant: "destructive", title: "Export Gagal" });
    }
  };

  // Handle Import
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      importMutation.mutate(file);
    }
  };

  // Format Currency
  const formatCurrency = (value: number | string) => {
    const num = typeof value === "string" ? parseFloat(value) : value;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(num);
  };

  // Status Badge
  const getStatusBadge = (status: string) => {
    const label: Record<string, string> = { CONFIRMED: "Confirmed", PLANNING: "Planning", PAID: "Paid", PARTIAL: "Partial", UNPAID: "Unpaid" };
    const tone: Record<string, keyof typeof DOT> = { CONFIRMED: "green", PAID: "green", PARTIAL: "amber", UNPAID: "red" };
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-gray-500">
        <span aria-hidden className={cn("size-1.5 rounded-full", DOT[tone[status] || "gray"])} />
        {label[status] || status}
      </span>
    );
  };

  // Days until departure badge
  const getDaysBadge = (days: number) => {
    if (days < 0) return <span className="text-sm text-gray-400">Lewat</span>;
    return (
      <span className={cn("text-sm font-medium tabular-nums", days <= 14 ? "text-red-600" : days <= 45 ? "text-amber-700" : "text-gray-700")}>
        H-{days}
      </span>
    );
  };

  const getBookingStatusBadge = (pkg: Package) => {
    const manual = pkg.manualBookingStatus ? <span className="text-[11px] text-gray-400">Diatur manual</span> : null;
    let pill: React.ReactNode;
    if (pkg.bookingStatus === "SOLD_OUT" || pkg.remainingSeats <= 0) pill = <Pill tone="red">Sold out</Pill>;
    else if (pkg.bookingStatus === "COMING_SOON") pill = <Pill tone="amber">{pkg.bookingStatusLabel || "Coming soon"}</Pill>;
    else if (pkg.bookingStatus === "CLOSED" || pkg.isBookable === false) pill = <Pill>{pkg.bookingStatusLabel || "Ditutup"}</Pill>;
    else pill = <Pill tone="green">Aktif</Pill>;
    return <div className="flex flex-col items-start gap-1">{pill}{manual}</div>;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-serif font-semibold text-gray-900">
            Kelola Paket Umrah
          </h1>
          <p className="text-gray-600 mt-1">Manajemen paket perjalanan umrah</p>
          <DemoTour page="packages" />
        </div>
        {!isFinanceReadOnly && (
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept=".xlsx,.xls"
              onChange={handleImport}
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={importMutation.isPending}
            >
              {importMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Upload className="h-4 w-4 mr-2" />
              )}
              Import
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" onClick={() => setShowPinnedDialog(true)}>
              <Pin className="h-4 w-4" />
              Kelola pinned
              {Boolean(summary?.totalPinned) && <span className="text-gray-400 tabular-nums">{summary.totalPinned}</span>}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button data-guide="package-add" className="bg-secondary hover:bg-secondary/90 text-primary font-medium">
                  <Plus className="h-4 w-4 mr-2" />Tambah Paket
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Pilih jenis data</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => router.push("/admin/packages/create")}>
                  <Plane className="mr-2 h-4 w-4" />
                  <div><p className="font-medium">Paket Detail</p><p className="text-xs text-gray-500">Satu paket dengan halaman detail lengkap</p></div>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => router.push("/admin/packages/schedules/create")}>
                  <ListPlus className="mr-2 h-4 w-4" />
                  <div><p className="font-medium">Daftar Jadwal Bulanan</p><p className="text-xs text-gray-500">Banyak tanggal dalam satu daftar</p></div>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total seat", value: summary?.totalSeats || 0, note: "" },
          {
            label: "Seat terisi",
            value: summary?.bookedSeats || 0,
            note: summary && summary.totalSeats > 0 ? `${Math.round((summary.bookedSeats / summary.totalSeats) * 100)}% dari total` : "",
          },
          { label: "Sisa seat", value: summary?.remainingSeats || 0, note: "" },
        ].map((stat) => (
          <Card key={stat.label} className="gap-0 py-4">
            <CardContent className="px-4">
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-gray-900">{Number(stat.value).toLocaleString("id-ID")}</p>
              {stat.note ? <p className="mt-1 text-xs text-gray-500">{stat.note}</p> : null}
            </CardContent>
          </Card>
        ))}
        <button
          type="button"
          className="rounded-xl border bg-card px-4 py-4 text-left transition-colors hover:border-primary-200"
          onClick={() => setShowPinnedDialog(true)}
        >
          <p className="flex items-center gap-1.5 text-sm text-gray-500"><Pin className="h-3.5 w-3.5" />Paket pinned</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-gray-900">{summary?.totalPinned || 0}</p>
          <p className="mt-1 text-xs text-primary">Atur urutan</p>
        </button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              type="button"
              variant={!pinnedOnlyFilter ? "default" : "outline"}
              size="sm"
              className="h-8 text-xs font-medium"
              onClick={() => {
                setPinnedOnlyFilter(false);
                setPage(1);
              }}
            >
              Semua Paket
            </Button>
            <Button
              type="button"
              variant={pinnedOnlyFilter ? "default" : "outline"}
              size="sm"
              className="h-8 text-xs font-medium gap-1.5"
              onClick={() => {
                setPinnedOnlyFilter(true);
                setPage(1);
              }}
            >
              <Pin className="h-3.5 w-3.5" />
              Hanya pinned {Boolean(summary?.totalPinned) && `(${summary.totalPinned})`}
            </Button>
          </div>

          <div className="flex flex-col md:flex-row gap-4 pt-1">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                data-guide="package-search"
                placeholder="Cari kode atau nama paket..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10"
              />
            </div>
            <Select
              value={typeFilter}
              onValueChange={(value) => {
                setTypeFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter Tipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Tipe</SelectItem>
                <SelectItem value="FULL_SERVICE">Full Service</SelectItem>
                <SelectItem value="EXTREME">Extreme</SelectItem>
                <SelectItem value="SEMI_MANDIRI">Semi Mandiri</SelectItem>
                <SelectItem value="FLEKSIBILITAS">Fleksibilitas</SelectItem>
                <SelectItem value="KONSORSIUM">Konsorsium</SelectItem>
                <SelectItem value="LA">Land Arrangement</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Daftar Paket</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : packages.length === 0 ? (
            <div className="text-center py-12">
              <FileSpreadsheet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Belum ada paket</p>
              {!isFinanceReadOnly && (
                <Link href="/admin/packages/create">
                  <Button className="mt-4">
                    <Plus className="h-4 w-4 mr-2" />
                    Buat Paket Pertama
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">ID</TableHead>
                      <TableHead>Paket</TableHead>
                      <TableHead>Jadwal</TableHead>
                      <TableHead>Harga</TableHead>
                      <TableHead>Seat</TableHead>
                      <TableHead>Maskapai</TableHead>
                      <TableHead>Hotel</TableHead>
                      <TableHead>H-</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {packages.map((pkg: Package) => (
                      <TableRow
                        key={pkg.id}
                        className="cursor-pointer transition-colors hover:bg-gray-50"
                        onClick={() => router.push(`/admin/packages/${pkg.id}`)}
                      >
                        {/* ID & Images */}
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm text-gray-500">
                              #{pkg.id}
                            </span>
                            {pkg.images && pkg.images.length > 0 ? (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger>
                                    <div className="w-10 h-12 rounded bg-gray-50 overflow-hidden border">
                                      <img
                                        src={getImageUrl(
                                          pkg.images[0].imageUrl,
                                        )} // TAMBAHIN getImageUrl()
                                        alt={pkg.name}
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                          // FALLBACK kalo image error
                                          e.currentTarget.src =
                                            "https://via.placeholder.com/40?text=No+Img";
                                        }}
                                      />
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    {pkg.images.length} gambar
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            ) : (
                              <div className="w-10 h-12 rounded bg-gray-100 flex items-center justify-center">
                                <ImageIcon className="w-4 h-4 text-gray-400" />
                              </div>
                            )}
                          </div>
                        </TableCell>

                        {/* Nama Paket */}
                        <TableCell>
                          <div className="max-w-[200px]">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <p className="font-medium truncate">{pkg.name}</p>
                              {pkg.isPinned && (
                                <span className="inline-flex shrink-0 items-center gap-0.5 text-xs text-gray-500 tabular-nums" title="Urutan pinned">
                                  <Pin className="h-3 w-3" />
                                  {pkg.pinnedOrder || 1}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-gray-500 font-mono">
                                {pkg.code}
                              </span>
                              <span className="text-xs text-gray-500">{PACKAGE_TYPE_LABELS[pkg.type] || pkg.type}</span>
                            </div>
                          </div>
                        </TableCell>

                        {/* Jadwal */}
                        <TableCell>
                          <div className="text-sm">
                            <p className="font-medium">
                              {format(
                                new Date(pkg.departureDate),
                                "dd MMM yyyy",
                                { locale: localeId },
                              )}
                            </p>
                            <p className="text-gray-500">
                              s/d{" "}
                              {format(new Date(pkg.returnDate), "dd MMM yyyy", {
                                locale: localeId,
                              })}
                            </p>
                            <p className="text-xs text-gray-400">
                              {pkg.duration} Hari
                            </p>
                          </div>
                        </TableCell>

                        {/* Harga */}
                        <TableCell>
                          <div>
                            {pkg.discountPrice && (
                              <p className="text-xs text-gray-400 line-through">
                                {formatCurrency(pkg.price)}
                              </p>
                            )}
                            <p className="font-medium tabular-nums text-gray-900">
                              {formatCurrency(pkg.discountPrice || pkg.price)}
                            </p>
                          </div>
                        </TableCell>

                        {/* Seat */}
                        <TableCell>
                          <div className="text-sm">
                            <p className="font-medium tabular-nums">
                              {pkg.bookedSeats || 0}/{pkg.totalSeats}
                            </p>
                            <Progress
                              value={
                                ((pkg.bookedSeats || 0) / pkg.totalSeats) * 100
                              }
                              className="w-16 h-1.5 mt-1"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Sisa: {pkg.remainingSeats ?? pkg.totalSeats}
                            </p>
                          </div>
                        </TableCell>

                        {/* Maskapai */}
                        <TableCell>
                          <div className="text-sm">
                            <div className="flex items-center gap-1">
                              <Plane className="h-3 w-3 text-gray-400" />
                              <span>{pkg.airline?.name || "-"}</span>
                            </div>
                            {pkg.airline &&
                              getStatusBadge(pkg.airlineStatus || "PLANNING")}
                          </div>
                        </TableCell>

                        {/* Hotel */}
                        <TableCell>
                          <div className="text-xs space-y-1">
                            {pkg.hotelMakkah && (
                              <div className="flex items-center gap-1">
                                <Building2 className="h-3 w-3 text-gray-400" />
                                <span className="truncate max-w-[100px]">
                                  {pkg.hotelMakkah.name}
                                </span>
                                {getStatusBadge(
                                  pkg.hotelMakkahStatus || "PLANNING",
                                )}
                              </div>
                            )}
                            {pkg.hotelMadinah && (
                              <div className="flex items-center gap-1">
                                <Building2 className="h-3 w-3 text-gray-400" />
                                <span className="truncate max-w-[100px]">
                                  {pkg.hotelMadinah.name}
                                </span>
                                {getStatusBadge(
                                  pkg.hotelMadinahStatus || "PLANNING",
                                )}
                              </div>
                            )}
                          </div>
                        </TableCell>

                        {/* H- */}
                        <TableCell>
                          {getDaysBadge(pkg.daysUntilDeparture || 0)}
                        </TableCell>

                        {/* Status */}
                        <TableCell>
                          {!pkg.isActive ? (
                            <Pill>Nonaktif</Pill>
                          ) : (
                            getBookingStatusBadge(pkg)
                          )}
                        </TableCell>

                        {/* Aksi */}
                        <TableCell
                          className="text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-end gap-1">
                            {!isFinanceReadOnly && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className={cn("h-8 w-8", pkg.isPinned ? "text-primary" : "text-gray-400")}
                                      disabled={togglePinMutation.isPending}
                                      onClick={() =>
                                        togglePinMutation.mutate({
                                          id: pkg.id,
                                          isPinned: !pkg.isPinned,
                                          pinnedOrder: !pkg.isPinned ? 1 : 0,
                                        })
                                      }
                                    >
                                      {pkg.isPinned ? (
                                        <Pin className="h-4 w-4 fill-current" />
                                      ) : (
                                        <PinOff className="h-4 w-4" />
                                      )}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    {pkg.isPinned
                                      ? `Lepas Sematan (Urutan #${pkg.pinnedOrder || 1})`
                                      : "Sematkan di paling atas"}
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}

                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <Link href={`/admin/packages/${pkg.id}`}>
                                  <DropdownMenuItem>
                                    <Eye className="mr-2 h-4 w-4" />
                                    Lihat Detail
                                  </DropdownMenuItem>
                                </Link>
                                {!isFinanceReadOnly && (
                                  <Link href={`/admin/packages/${pkg.id}/edit`}>
                                    <DropdownMenuItem>
                                      <Edit className="mr-2 h-4 w-4" />
                                      Edit Paket
                                    </DropdownMenuItem>
                                  </Link>
                                )}
                                <Link
                                  href={`/admin/packages/${pkg.id}/itinerary`}
                                >
                                  <DropdownMenuItem>
                                    <CalendarDays className="mr-2 h-4 w-4" />
                                    Lihat Itinerary
                                  </DropdownMenuItem>
                                </Link>

                                {!isFinanceReadOnly && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel>Sematan (Pinned)</DropdownMenuLabel>
                                    <DropdownMenuItem
                                      onClick={() =>
                                        togglePinMutation.mutate({
                                          id: pkg.id,
                                          isPinned: !pkg.isPinned,
                                          pinnedOrder: !pkg.isPinned ? 1 : 0,
                                        })
                                      }
                                      disabled={togglePinMutation.isPending}
                                    >
                                      {pkg.isPinned ? (
                                        <>
                                          <PinOff className="mr-2 h-4 w-4" />
                                          Lepas Sematan
                                        </>
                                      ) : (
                                        <>
                                          <Pin className="mr-2 h-4 w-4" />
                                          Sematkan di Paling Atas
                                        </>
                                      )}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => setShowPinnedDialog(true)}
                                    >
                                      <ArrowUpDown className="mr-2 h-4 w-4" />
                                      Kelola urutan pinned
                                    </DropdownMenuItem>
                                  </>
                                )}

                                {!isFinanceReadOnly && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel>Status Kuota / Pendaftaran</DropdownMenuLabel>
                                    {pkg.manualBookingStatus === "SOLD_OUT" ? (
                                      <DropdownMenuItem
                                        onClick={() =>
                                          updateStatusMutation.mutate({
                                            id: pkg.id,
                                            status: "AUTO",
                                          })
                                        }
                                        disabled={updateStatusMutation.isPending}
                                      >
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Reset ke Otomatis (Buka)
                                      </DropdownMenuItem>
                                    ) : (
                                      <DropdownMenuItem
                                        onClick={() =>
                                          updateStatusMutation.mutate({
                                            id: pkg.id,
                                            status: "SOLD_OUT",
                                          })
                                        }
                                        disabled={updateStatusMutation.isPending}
                                      >
                                        <Ban className="mr-2 h-4 w-4" />
                                        Set Habis / Sold Out
                                      </DropdownMenuItem>
                                    )}

                                    {pkg.manualBookingStatus === "CLOSED" ? (
                                      <DropdownMenuItem
                                        onClick={() =>
                                          updateStatusMutation.mutate({
                                            id: pkg.id,
                                            status: "AUTO",
                                          })
                                        }
                                        disabled={updateStatusMutation.isPending}
                                      >
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        Reset ke Otomatis
                                      </DropdownMenuItem>
                                    ) : (
                                      <DropdownMenuItem
                                        onClick={() =>
                                          updateStatusMutation.mutate({
                                            id: pkg.id,
                                            status: "CLOSED",
                                          })
                                        }
                                        disabled={updateStatusMutation.isPending}
                                      >
                                        <Ban className="mr-2 h-4 w-4" />
                                        Tutup Pendaftaran (Close)
                                      </DropdownMenuItem>
                                    )}
                                  </>
                                )}
                                {!isFinanceReadOnly && (
                                  <>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => setDeleteId(pkg.id)}
                                      className="text-red-600"
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Hapus
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <p className="text-sm text-gray-600">
                    Menampilkan {packages.length} dari {pagination.total} paket
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page - 1)}
                      disabled={page === 1}
                    >
                      Sebelumnya
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage(page + 1)}
                      disabled={page === pagination.totalPages}
                    >
                      Selanjutnya
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <ScheduleListAdminSection readOnly={isFinanceReadOnly} />

      {/* Delete Dialog */}
      {!isFinanceReadOnly && (
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Paket?</AlertDialogTitle>
              <AlertDialogDescription>
                Tindakan ini tidak dapat dibatalkan. Paket akan dihapus
                permanen.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Batal</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteId && deleteMutation.mutate(deleteId)}
                className="bg-red-600 hover:bg-red-700"
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Hapus"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* Dialog Kelola & Urutan Pinned Packages */}
      <PinnedPackagesDialog
        open={showPinnedDialog}
        onOpenChange={setShowPinnedDialog}
      />
    </div>
  );
}
