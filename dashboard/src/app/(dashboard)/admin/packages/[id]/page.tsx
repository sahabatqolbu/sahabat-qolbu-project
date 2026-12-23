// dashboard/src/app/(dashboard)/admin/packages/[id]/page.tsx
"use client";

import { use } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { packageService } from "@/services/packageService";
import { useToast } from "@/hooks/use-toast";
import { useAuthStore } from "@/stores/authStore";
import { getImageUrl, PACKAGE_TYPE_LABELS, getTypeBadge } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Edit,
  Plane,
  Building2,
  Calendar,
  Users,
  DollarSign,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  CalendarDays,
  CreditCard,
  Image as ImageIcon,
  FileText,
  ExternalLink,
  Pin,
  PinOff,
  ScanLine,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function PackageDetailPage({ params }: PageProps) {
  const { id: packageId } = use(params);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isFinanceReadOnly = user?.role === "FINANCE";

  const { data, isLoading } = useQuery({
    queryKey: ["package", packageId],
    queryFn: () => packageService.getById(parseInt(packageId)),
  });

  const togglePinMutation = useMutation({
    mutationFn: ({
      isPinned,
      pinnedOrder,
    }: {
      isPinned: boolean;
      pinnedOrder?: number;
    }) => packageService.togglePin(parseInt(packageId), isPinned, pinnedOrder),
    onSuccess: (res, variables) => {
      queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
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

  const pkg = data?.data;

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
    switch (status) {
      case "CONFIRMED":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Confirmed
          </Badge>
        );
      case "PLANNING":
        return (
          <Badge variant="secondary">
            <Clock className="w-3 h-3 mr-1" />
            Planning
          </Badge>
        );
      case "PAID":
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case "UNPAID":
        return <Badge variant="destructive">Unpaid</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Days Badge
  const getDaysBadge = (days: number) => {
    if (days < 0) {
      return <Badge variant="secondary">Sudah Lewat</Badge>;
    } else if (days <= 14) {
      return (
        <Badge variant="destructive">
          <AlertTriangle className="w-3 h-3 mr-1" />
          H-{days}
        </Badge>
      );
    } else if (days <= 45) {
      return <Badge className="bg-yellow-100 text-yellow-800">H-{days}</Badge>;
    } else {
      return <Badge className="bg-green-100 text-green-800">H-{days}</Badge>;
    }
  };

  const getBookingStatusBadge = (packageData: any) => {
    if (
      packageData.bookingStatus === "SOLD_OUT" ||
      packageData.remainingSeats <= 0
    ) {
      return <Badge variant="destructive">Sold Out</Badge>;
    }

    if (packageData.bookingStatus === "COMING_SOON") {
      return (
        <Badge className="bg-amber-100 text-amber-800">
          {packageData.bookingStatusLabel || "Coming Soon"}
        </Badge>
      );
    }

    if (
      packageData.bookingStatus === "CLOSED" ||
      packageData.isBookable === false
    ) {
      return (
        <Badge className="bg-slate-100 text-slate-800">
          {packageData.bookingStatusLabel || "Paket Close"}
        </Badge>
      );
    }

    return <Badge className="bg-green-100 text-green-800">Buka Daftar</Badge>;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Paket tidak ditemukan</p>
        <Link href="/admin/packages">
          <Button className="mt-4">Kembali</Button>
        </Link>
      </div>
    );
  }

  const bookedSeats = pkg.bookedSeats || 0;
  const remainingSeats = pkg.remainingSeats || pkg.totalSeats;
  const seatPercentage = (bookedSeats / pkg.totalSeats) * 100;

  // Calculate rooms total
  const hotelMakkahRooms =
    (pkg.hotelMakkahDouble || 0) +
    (pkg.hotelMakkahTriple || 0) +
    (pkg.hotelMakkahQuad || 0) +
    (pkg.hotelMakkahQuint || 0);

  const hotelMadinahRooms =
    (pkg.hotelMadinahDouble || 0) +
    (pkg.hotelMadinahTriple || 0) +
    (pkg.hotelMadinahQuad || 0) +
    (pkg.hotelMadinahQuint || 0);

  // Calculate airline payment (unused, keeping defaults)
  const termin1 = 0;
  const termin2 = 0;
  const totalAirlinePayment = 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/packages">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm text-gray-500 font-mono">
                {pkg.code}
              </span>
              <Badge className={getTypeBadge(pkg.type)}>
                {PACKAGE_TYPE_LABELS[pkg.type] || pkg.type}
              </Badge>
              {pkg.isActive ? (
                <Badge className="bg-green-100 text-green-800">Aktif</Badge>
              ) : (
                <Badge variant="secondary">Nonaktif</Badge>
              )}
              {pkg.isPublished && (
                <Badge className="bg-blue-100 text-blue-800">Published</Badge>
              )}
              {getBookingStatusBadge(pkg)}
              {pkg.isPinned && (
                <Badge className="bg-amber-100 text-amber-900 border-amber-300 font-semibold gap-1">
                  <Pin className="w-3 h-3 fill-amber-600 text-amber-600" />
                  Pinned #{pkg.pinnedOrder || 1}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-serif font-semibold text-gray-900">
              {pkg.name}
            </h1>
          </div>
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          {!isFinanceReadOnly && (
            <Button
              variant="outline"
              size="default"
              className={
                pkg.isPinned
                  ? "border-amber-400 bg-amber-50 text-amber-900 hover:bg-amber-100 gap-1.5"
                  : "border-gray-300 text-gray-700 hover:bg-amber-50 hover:text-amber-900 hover:border-amber-300 gap-1.5"
              }
              disabled={togglePinMutation.isPending}
              onClick={() =>
                togglePinMutation.mutate({
                  isPinned: !pkg.isPinned,
                  pinnedOrder: !pkg.isPinned ? 1 : 0,
                })
              }
            >
              {pkg.isPinned ? (
                <>
                  <PinOff className="h-4 w-4 text-amber-700" />
                  <span>Lepas Sematan</span>
                </>
              ) : (
                <>
                  <Pin className="h-4 w-4 fill-amber-600 text-amber-600" />
                  <span>Sematkan Paket</span>
                </>
              )}
            </Button>
          )}
          <Link href={`/admin/packages/${packageId}/itinerary`}>
            <Button variant="outline">
              <CalendarDays className="h-4 w-4 mr-2" />
              Itinerary
            </Button>
          </Link>
          {!isFinanceReadOnly && (
            <Link href={`/admin/packages/${packageId}/edit`}>
              <Button className="bg-secondary hover:bg-secondary/90">
                <Edit className="h-4 w-4 mr-2" />
                Edit Paket
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Seat */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Seat</span>
              <Users className="h-4 w-4 text-gray-400" />
            </div>
            <p className="text-2xl font-semibold">
              {bookedSeats}/{pkg.totalSeats}
            </p>
            <Progress value={seatPercentage} className="h-2 mt-2" />
            <p className="text-xs text-gray-500 mt-1">
              Sisa: {remainingSeats} seat
            </p>
          </CardContent>
        </Card>

        {/* H-Day */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Countdown</span>
              <Calendar className="h-4 w-4 text-gray-400" />
            </div>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-semibold">
                {pkg.daysUntilDeparture || 0}
              </p>
              <span className="text-gray-500">Hari</span>
            </div>
            {getDaysBadge(pkg.daysUntilDeparture || 0)}
          </CardContent>
        </Card>

        {/* Harga */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Harga</span>
              <DollarSign className="h-4 w-4 text-gray-400" />
            </div>
            {pkg.discountPrice && (
              <p className="text-sm text-gray-400 line-through">
                {formatCurrency(pkg.price)}
              </p>
            )}
            <p className="text-xl font-semibold text-green-600">
              {formatCurrency(pkg.discountPrice || pkg.price)}
            </p>
          </CardContent>
        </Card>

        {/* Durasi */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-500">Durasi</span>
              <Clock className="h-4 w-4 text-gray-400" />
            </div>
            <p className="text-2xl font-semibold">{pkg.duration} Hari</p>
            <p className="text-xs text-gray-500 mt-1">
              {pkg.departureDate && !isNaN(new Date(pkg.departureDate).getTime()) &&
                format(new Date(pkg.departureDate), "dd MMM", {
                  locale: localeId,
                })}
              {" - "}
              {pkg.returnDate && !isNaN(new Date(pkg.returnDate).getTime()) &&
                format(new Date(pkg.returnDate), "dd MMM yyyy", {
                  locale: localeId,
                })}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Maskapai */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plane className="h-5 w-5" />
                Maskapai
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pkg.airline ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center">
                        <Plane className="h-6 w-6 text-gray-600" />
                      </div>
                      <div>
                        <p className="font-semibold">{pkg.airline.name}</p>
                        <p className="text-sm text-gray-500">
                          {pkg.airline.code}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(pkg.airlineStatus)}
                  </div>

                  {pkg.airlineIssuedDate && !isNaN(new Date(pkg.airlineIssuedDate).getTime()) && (
                    <div className="text-sm">
                      <span className="text-gray-500">Issued Date:</span>{" "}
                      <span className="font-medium">
                        {format(
                          new Date(pkg.airlineIssuedDate),
                          "dd MMM yyyy",
                          { locale: localeId },
                        )}
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Belum ada maskapai
                </p>
              )}
            </CardContent>
          </Card>

          {/* Harga per Tipe Kamar */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Harga Berdasarkan Tipe Kamar (per Orang)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-3 border rounded-lg bg-gray-50 text-center">
                  <p className="text-xs text-gray-500 mb-1 font-medium">
                    Double (2 org)
                  </p>
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(pkg.priceDouble || 0)}
                  </p>
                </div>
                <div className="p-3 border rounded-lg bg-gray-50 text-center">
                  <p className="text-xs text-gray-500 mb-1 font-medium">
                    Triple (3 org)
                  </p>
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(pkg.priceTriple || 0)}
                  </p>
                </div>
                <div className="p-3 border rounded-lg bg-gray-50 text-center">
                  <p className="text-xs text-gray-500 mb-1 font-medium">
                    Quad (4 org)
                  </p>
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(pkg.priceQuad || 0)}
                  </p>
                </div>
                <div className="p-3 border rounded-lg bg-gray-50 text-center">
                  <p className="text-xs text-gray-500 mb-1 font-medium">
                    Quint (5 org)
                  </p>
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(pkg.priceQuint || 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Hotels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Hotel Makkah */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4" />
                  Hotel Makkah
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pkg.hotelMakkah ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{pkg.hotelMakkah.name}</p>
                      {getStatusBadge(pkg.hotelMakkahStatus)}
                    </div>
                    <p className="text-sm text-yellow-500">
                      {"★".repeat(Math.max(0, Math.min(5, Math.floor(Number(pkg.hotelMakkah?.starRating) || 0))))}
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">Belum ada</p>
                )}
              </CardContent>
            </Card>

            {/* Hotel Madinah */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4" />
                  Hotel Madinah
                </CardTitle>
              </CardHeader>
              <CardContent>
                {pkg.hotelMadinah ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{pkg.hotelMadinah.name}</p>
                      {getStatusBadge(pkg.hotelMadinahStatus)}
                    </div>
                    <p className="text-sm text-yellow-500">
                      {"★".repeat(Math.max(0, Math.min(5, Math.floor(Number(pkg.hotelMadinah?.starRating) || 0))))}
                    </p>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">Belum ada</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Description */}
          {pkg.description && (
            <Card>
              <CardHeader>
                <CardTitle>Deskripsi</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 text-sm whitespace-pre-wrap">
                  {pkg.description}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Fasilitas */}
          {pkg.facilities && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Fasilitas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap text-gray-700">
                  {pkg.facilities}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Keterangan */}
          {pkg.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Keterangan Tambahan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="whitespace-pre-wrap text-gray-700">
                  {pkg.notes}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Column - Images & Info */}
        <div className="space-y-6">
          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="h-5 w-5" />
                Gambar Brosur
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pkg.images && pkg.images.length > 0 ? (
                <div className="space-y-3">
                  {pkg.images.map((image: any, index: number) => (
                    <div key={image.id} className="relative">
                      <img
                        src={getImageUrl(image.imageUrl)} // TAMBAHIN getImageUrl()
                        alt={`Brosur ${index + 1}`}
                        className="w-full max-h-[78vh] object-contain rounded-lg bg-gray-50"
                        onError={(e) => {
                          // FALLBACK kalo error
                          console.error("Image load error:", image.imageUrl);
                          e.currentTarget.src =
                            "https://via.placeholder.com/400x200?text=Image+Not+Found";
                        }}
                      />
                      {image.isPrimary && (
                        <Badge className="absolute top-2 left-2 bg-green-500">
                          Utama
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Belum ada gambar</p>
                  <Link href={`/admin/packages/${packageId}/edit?tab=images`}>
                    <Button variant="link" size="sm" className="mt-2">
                      Upload Gambar
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bandara */}
          {pkg.departureAirport && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Bandara Keberangkatan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="font-semibold">{pkg.departureAirport.name}</p>
                <p className="text-sm text-gray-500">
                  {pkg.departureAirport.code} - {pkg.departureAirport.city}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Aksi Cepat</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link
                href={`/admin/packages/${packageId}/itinerary`}
                className="block"
              >
                <Button variant="outline" className="w-full justify-start">
                  <CalendarDays className="h-4 w-4 mr-2" />
                  Lihat Itinerary
                </Button>
              </Link>
              {!isFinanceReadOnly && (
                <Link
                  href={`/admin/packages/${packageId}/edit`}
                  className="block"
                >
                  <Button variant="outline" className="w-full justify-start">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Paket
                  </Button>
                </Link>
              )}
              {!isFinanceReadOnly && (
                <Link
                  href={`/admin/packages/${packageId}/lapangan`}
                  className="block"
                >
                  <Button variant="outline" className="w-full justify-start">
                    <ScanLine className="h-4 w-4 mr-2" />
                    Koper & Perlengkapan
                  </Button>
                </Link>
              )}
              <Button
                variant="outline"
                className="w-full justify-start"
                disabled
              >
                <Users className="h-4 w-4 mr-2" />
                Lihat Jamaah ({bookedSeats})
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
