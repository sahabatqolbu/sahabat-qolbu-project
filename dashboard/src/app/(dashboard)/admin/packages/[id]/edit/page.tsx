// dashboard/src/app/(dashboard)/admin/packages/[id]/edit/page.tsx
"use client";

import { use, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { packageService } from "@/services/packageService";
import { masterService } from "@/services/masterService";
import {
  updatePackageSchema,
  UpdatePackageFormData,
} from "@/lib/schemas/package-schema";
import { useToast } from "@/hooks/use-toast";
import { getImageUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Loader2,
  Save,
  Plane,
  Building2,
  CreditCard,
  Info,
  Image as ImageIcon,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  Upload,
  Trash2,
  X,
  FileText,
  Eye,
  ClipboardList,
  Pin,
} from "lucide-react";
import Link from "next/link";
import PackageOptionsEditor, {
  buildDefaultPackageOptions,
  normalizePackageOptionsForSubmit,
  type PackageOptionDraft,
} from "@/components/packages/PackageOptionsEditor";
import PackageContentEditor, {
  DEFAULT_REGISTRATION_REQUIREMENTS,
  DEFAULT_REGISTRATION_STEPS,
  DEFAULT_TERMS_CONDITIONS,
  type PackageItineraryDraft,
} from "@/components/packages/PackageContentEditor";

interface PageProps {
  params: Promise<{ id: string }>;
}

type PackageType = UpdatePackageFormData["type"];

const PACKAGE_TYPES: PackageType[] = [
  "FULL_SERVICE",
  "EXTREME",
  "SEMI_MANDIRI",
  "FLEKSIBILITAS",
  "KONSORSIUM",
  "LA",
];

const normalizePackageType = (value: unknown): PackageType => {
  const normalized = String(value || "")
    .trim()
    .toUpperCase();
  return PACKAGE_TYPES.includes(normalized as PackageType)
    ? (normalized as PackageType)
    : "FULL_SERVICE";
};

export default function EditPackagePage({ params }: PageProps) {
  const { id: packageId } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("basic");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [hasPdfChanged, setHasPdfChanged] = useState(false);
  const [packageOptions, setPackageOptions] = useState<PackageOptionDraft[]>(
    [],
  );
  const [hasOptionsChanged, setHasOptionsChanged] = useState(false);
  const [itinerary, setItinerary] = useState<PackageItineraryDraft[]>([]);
  const [hasContentChanged, setHasContentChanged] = useState(false);
  const [uploadingOptionId, setUploadingOptionId] = useState<number | null>(
    null,
  );
  const [deletingOptionImageId, setDeletingOptionImageId] = useState<
    number | null
  >(null);
  const hydratedPackageId = useRef<number | null>(null);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isDirty: isDirtyFromForm },
  } = useForm<UpdatePackageFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(updatePackageSchema) as any,
    defaultValues: {
      type: "FULL_SERVICE",
      isPinned: false,
      pinnedOrder: 0,
    },
  });

  const isDirty =
    isDirtyFromForm ||
    hasPdfChanged ||
    hasOptionsChanged ||
    hasContentChanged ||
    uploadingPdf;

  // Fetch Package
  const { data: packageData, isLoading: packageLoading } = useQuery({
    queryKey: ["package", packageId, "edit"],
    queryFn: () => packageService.getById(parseInt(packageId)),
    staleTime: 0,
    refetchOnMount: "always",
  });

  const pkg = packageData?.data;

  // Fetch Master Data
  const { data: hotelsData, isLoading: hotelsLoading } = useQuery({
    queryKey: ["hotels-all-for-package-edit"],
    queryFn: () => masterService.hotels.getAll(),
  });

  const { data: airlinesData, isLoading: airlinesLoading } = useQuery({
    queryKey: ["airlines-all-for-package-edit"],
    queryFn: () => masterService.airlines.getAll(),
  });

  const { data: airportsData, isLoading: airportsLoading } = useQuery({
    queryKey: ["airports-all-for-package-edit"],
    queryFn: () => masterService.airports.getAll(),
  });

  const hotels = Array.isArray(hotelsData?.data) ? hotelsData.data : [];
  const airlines = Array.isArray(airlinesData?.data) ? airlinesData.data : [];
  const airports = Array.isArray(airportsData?.data) ? airportsData.data : [];
  const routeAirports = airports.filter((airport: any) =>
    ["JED", "MED"].includes(String(airport?.code || "").toUpperCase()),
  );

  const hotelsMakkah = hotels.filter((h: any) => h?.city === "MAKKAH");
  const hotelsMadinah = hotels.filter((h: any) => h?.city === "MADINAH");

  useEffect(() => {
    if (
      pkg &&
      !hotelsLoading &&
      !airlinesLoading &&
      !airportsLoading &&
      hydratedPackageId.current !== pkg.id
    ) {
      reset(
        {
          name: pkg.name,
          description: pkg.description || "",
          type: normalizePackageType(pkg.type),

          departureDate: pkg.departureDate?.split("T")[0] || "",
          returnDate: pkg.returnDate?.split("T")[0] || "",

          price: parseFloat(pkg.price),
          discountPrice:
            pkg.discountPrice && parseFloat(pkg.discountPrice) > 0
              ? parseFloat(pkg.discountPrice)
              : undefined,
          priceDouble: pkg.priceDouble ? parseFloat(pkg.priceDouble) : 0,
          priceTriple: pkg.priceTriple ? parseFloat(pkg.priceTriple) : 0,
          priceQuad: pkg.priceQuad ? parseFloat(pkg.priceQuad) : 0,
          priceQuint: pkg.priceQuint ? parseFloat(pkg.priceQuint) : 0,
          totalSeats: pkg.totalSeats,
          displayTotalSeats: pkg.displayTotalSeats == null ? "" : String(pkg.displayTotalSeats),
          displayRemainingSeats: pkg.displayRemainingSeats == null ? "" : String(pkg.displayRemainingSeats),

          facilities: pkg.facilities || "",
          excludedFacilities: pkg.excludedFacilities || "",
          notes: pkg.notes || "",
          registrationRequirements:
            pkg.registrationRequirements || DEFAULT_REGISTRATION_REQUIREMENTS,
          termsConditions: pkg.termsConditions || DEFAULT_TERMS_CONDITIONS,
          registrationSteps:
            pkg.registrationSteps || DEFAULT_REGISTRATION_STEPS,

          airlineId: pkg.airlineId,
          airlineStatus: pkg.airlineStatus,
          airlineIssuedDate: pkg.airlineIssuedDate?.split("T")[0] || "",

          airlineTermin1Amount: parseFloat(pkg.airlineTermin1Amount),
          airlineTermin1Date: pkg.airlineTermin1Date?.split("T")[0] || "",
          airlineTermin1Status: pkg.airlineTermin1Status,

          airlineTermin2Amount: parseFloat(pkg.airlineTermin2Amount),
          airlineTermin2Date: pkg.airlineTermin2Date?.split("T")[0] || "",
          airlineTermin2Status: pkg.airlineTermin2Status,

          hotelMakkahId: pkg.hotelMakkahId,
          hotelMakkahStatus: pkg.hotelMakkahStatus,
          hotelMakkahDouble: pkg.hotelMakkahDouble,
          hotelMakkahTriple: pkg.hotelMakkahTriple,
          hotelMakkahQuad: pkg.hotelMakkahQuad,
          hotelMakkahQuint: pkg.hotelMakkahQuint,

          hotelMadinahId: pkg.hotelMadinahId,
          hotelMadinahStatus: pkg.hotelMadinahStatus,
          hotelMadinahDouble: pkg.hotelMadinahDouble,
          hotelMadinahTriple: pkg.hotelMadinahTriple,
          hotelMadinahQuad: pkg.hotelMadinahQuad,
          hotelMadinahQuint: pkg.hotelMadinahQuint,

          departureAirportId: pkg.departureAirportId,
          arrivalAirportId: pkg.arrivalAirportId,
          returnAirportId: pkg.returnAirportId,

          isActive: pkg.isActive,
          isPublished: pkg.isPublished,
          isPinned: Boolean(pkg.isPinned),
          pinnedOrder: pkg.pinnedOrder || 0,
          manualBookingStatus: pkg.manualBookingStatus || "AUTO",
        },
        {
          keepDefaultValues: false,
          keepDirty: false,
          keepDirtyValues: false,
        },
      );
      setPackageOptions(buildDefaultPackageOptions(pkg));
      setItinerary(
        Array.isArray(pkg.itinerary)
          ? pkg.itinerary.map((item: any, index: number) => ({
              dayNumber: Number(item.dayNumber || item.day || index + 1),
              title: String(item.title || ""),
              activities: Array.isArray(item.activities)
                ? item.activities.join("\n")
                : (() => {
                    const raw = String(
                      item.activities || item.description || "",
                    );
                    try {
                      const parsed = JSON.parse(raw);
                      return Array.isArray(parsed) ? parsed.join("\n") : raw;
                    } catch {
                      return raw;
                    }
                  })(),
            }))
          : [],
      );
      setHasOptionsChanged(false);
      setHasContentChanged(false);
      hydratedPackageId.current = pkg.id;
    }
  }, [pkg, reset, hotelsLoading, airlinesLoading, airportsLoading]);

  const handlePackageOptionsChange = (options: PackageOptionDraft[]) => {
    setPackageOptions(options);
    setHasOptionsChanged(true);
  };

  // Watch values
  const watchDepartureDate = watch("departureDate");
  const watchReturnDate = watch("returnDate");
  const baseOptionValues = {
    hotelMakkahId: watch("hotelMakkahId"),
    hotelMadinahId: watch("hotelMadinahId"),
    priceDouble: watch("priceDouble"),
    priceTriple: watch("priceTriple"),
    priceQuad: watch("priceQuad"),
    priceQuint: watch("priceQuint"),
  };

  const calculateDuration = () => {
    if (watchDepartureDate && watchReturnDate) {
      const start = new Date(watchDepartureDate);
      const end = new Date(watchReturnDate);
      const diff = Math.ceil(
        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24),
      );
      return diff >= 0 ? diff + 1 : 0;
    }
    return pkg?.duration || 0;
  };

  // Update Mutation
  const updateMutation = useMutation({
    mutationFn: (data: UpdatePackageFormData) =>
      packageService.update(parseInt(packageId), {
        ...data,
        options: JSON.stringify(
          normalizePackageOptionsForSubmit(packageOptions, data),
        ),
        itinerary: JSON.stringify(itinerary),
      }),
    onSuccess: () => {
      setHasOptionsChanged(false);
      setHasContentChanged(false);
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      toast({
        title: "Paket Berhasil Diupdate",
        description: "Perubahan telah disimpan",
      });
      router.push(`/admin/packages/${packageId}`);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal Update Paket",
        description: error.response?.data?.message || "Terjadi kesalahan",
      });
    },
  });

  // Upload Image Mutation
  // const uploadImageMutation = useMutation({
  //   mutationFn: (file: File) =>
  //     packageService.uploadImage(parseInt(packageId), file),
  //   onSuccess: () => {
  //     queryClient.invalidateQueries({ queryKey: ["package", packageId] });
  //     toast({ title: "Gambar berhasil diupload" });
  //     setUploadingImage(false);
  //   },
  //   onError: (error: any) => {
  //     toast({
  //       variant: "destructive",
  //       title: "Gagal upload gambar",
  //       description: error.response?.data?.message,
  //     });
  //     setUploadingImage(false);
  //   },
  // });

  // TAMBAHKAN MUTATION UPLOAD PDF
  const uploadPdfMutation = useMutation({
    mutationFn: (file: File) =>
      packageService.uploadItineraryPdf(parseInt(packageId), file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      toast({ title: "PDF Itinerary berhasil diupload" });
      setUploadingPdf(false);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal upload PDF",
        description: error?.response?.data?.message || error.message,
      });
      setUploadingPdf(false);
    },
  });

  // TAMBAHKAN MUTATION DELETE PDF
  const deletePdfMutation = useMutation({
    mutationFn: () => packageService.deleteItineraryPdf(parseInt(packageId)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      toast({ title: "PDF Itinerary berhasil dihapus" });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal hapus PDF",
        description: error?.response?.data?.message,
      });
    },
  });

  // HANDLER UPLOAD PDF
  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validasi
      if (file.type !== "application/pdf") {
        toast({ variant: "destructive", title: "File harus PDF" });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast({
          variant: "destructive",
          title: "File terlalu besar",
          description: "Maksimal 10MB",
        });
        return;
      }

      setUploadingPdf(true);
      setHasPdfChanged(true); // <--- INI YANG BIKIN SAVE NYALA!
      uploadPdfMutation.mutate(file);
    }
  };

  // Delete Image Mutation
  const deleteImageMutation = useMutation({
    mutationFn: packageService.deleteImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      toast({ title: "Gambar berhasil dihapus" });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal hapus gambar",
        description: error.response?.data?.message,
      });
    },
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadingImage(true);
      uploadImageMutation.mutate(file);
    }
  };

  const uploadImageMutation = useMutation({
    mutationFn: (file: File) =>
      packageService.uploadImage(parseInt(packageId), file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      toast({ title: "Gambar berhasil diupload" });
      setUploadingImage(false);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal upload gambar",
        description: error?.response?.data?.message || error.message,
      });
      setUploadingImage(false);
    },
  });

  const uploadOptionImageMutation = useMutation({
    mutationFn: ({ optionId, file }: { optionId: number; file: File }) =>
      packageService.uploadOptionImage(parseInt(packageId), optionId, file),
    onSuccess: (response, { optionId }) => {
      const uploadedImage = response?.data;
      if (uploadedImage?.id) {
        setPackageOptions((currentOptions) =>
          currentOptions.map((option) =>
            option.id === optionId
              ? {
                  ...option,
                  images: [...(option.images || []), uploadedImage],
                }
              : option,
          ),
        );
      }
      queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      toast({
        title: "Flyer opsi tersimpan otomatis",
        description: "Preview flyer sudah diperbarui.",
      });
      setUploadingOptionId(null);
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal upload flyer opsi",
        description: error?.response?.data?.message || error.message,
      });
      setUploadingOptionId(null);
    },
  });

  const deleteOptionImageMutation = useMutation({
    mutationFn: packageService.deleteOptionImage,
    onMutate: (imageId) => setDeletingOptionImageId(imageId),
    onSuccess: (_response, imageId) => {
      setPackageOptions((currentOptions) =>
        currentOptions.map((option) => ({
          ...option,
          images: (option.images || []).filter((image) => image.id !== imageId),
        })),
      );
      queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      toast({ title: "Flyer opsi berhasil dihapus" });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Gagal hapus flyer opsi",
        description: error?.response?.data?.message || error.message,
      });
    },
    onSettled: () => setDeletingOptionImageId(null),
  });

  const handleOptionImageUpload = (option: PackageOptionDraft, file: File) => {
    if (!option.id) {
      toast({
        variant: "destructive",
        title: "Simpan opsi dulu",
        description: "Flyer opsi baru bisa diupload setelah paket disimpan.",
      });
      return;
    }
    if (uploadOptionImageMutation.isPending || uploadingOptionId !== null) {
      toast({
        title: "Upload sedang diproses",
        description: "Tunggu sampai flyer sebelumnya selesai diupload.",
      });
      return;
    }
    setUploadingOptionId(option.id);
    uploadOptionImageMutation.mutate({ optionId: option.id, file });
  };

  const onSubmit = (data: UpdatePackageFormData) => {
    if (updateMutation.isPending) return;
    updateMutation.mutate(data);
  };

  if (
    packageLoading ||
    hotelsLoading ||
    airlinesLoading ||
    airportsLoading ||
    !pkg ||
    hydratedPackageId.current !== pkg.id
  ) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[600px] w-full" />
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

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/admin/packages/${packageId}`}>
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-serif font-semibold text-gray-900">
              Edit Paket
            </h1>
            <p className="text-gray-600 mt-1">
              {pkg.code} • {pkg.name}
            </p>
          </div>
        </div>
        {isDirty && (
          <Badge variant="secondary">
            Ada perubahan belum disimpan
          </Badge>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="basic" className="flex items-center gap-2">
              <Info className="h-4 w-4" />
              <span className="hidden md:inline">Info</span>
            </TabsTrigger>
            <TabsTrigger value="airline" className="flex items-center gap-2">
              <Plane className="h-4 w-4" />
              <span className="hidden md:inline">Maskapai</span>
            </TabsTrigger>
            <TabsTrigger value="hotels" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden md:inline">Hotel</span>
            </TabsTrigger>
            <TabsTrigger value="options" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden md:inline">Pilihan</span>
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2">
              <ClipboardList className="h-4 w-4" />
              <span className="hidden md:inline">Detail</span>
            </TabsTrigger>
            <TabsTrigger value="images" className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              <span className="hidden md:inline">Gambar</span>
            </TabsTrigger>
          </TabsList>

          {/* ===== TAB: INFO DASAR ===== */}
          <TabsContent value="basic">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5" />
                  Informasi Dasar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Kode Paket (Read Only) */}
                <div className="space-y-2">
                  <Label>Kode Paket</Label>
                  <Input
                    value={pkg.code}
                    disabled
                    className="bg-gray-100 font-mono"
                  />
                </div>

                {/* Nama Paket */}
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Paket</Label>
                  <Input id="name" {...register("name")} />
                  {errors.name && (
                    <p className="text-sm text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Tipe & Bandara */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Tipe Paket</Label>
                    <Controller
                      name="type"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={normalizePackageType(field.value)}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih Tipe Paket" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="FULL_SERVICE">
                              <div className="flex items-center gap-2">
                                <Badge className="bg-blue-100 text-blue-800">
                                  Full Service
                                </Badge>
                                <span className="text-xs text-gray-500">
                                  Standar + lengkap
                                </span>
                              </div>
                            </SelectItem>
                            <SelectItem value="EXTREME">
                              <Badge className="bg-red-100 text-red-800">
                                Extreme
                              </Badge>
                            </SelectItem>
                            <SelectItem value="SEMI_MANDIRI">
                              <Badge className="bg-amber-100 text-amber-800">
                                Semi Mandiri
                              </Badge>
                            </SelectItem>
                            <SelectItem value="FLEKSIBILITAS">
                              <Badge className="bg-primary-50 text-primary-500">
                                Fleksibilitas
                              </Badge>
                            </SelectItem>
                            <SelectItem value="KONSORSIUM">
                              <Badge className="bg-primary-50 text-primary-500">
                                Konsorsium
                              </Badge>
                            </SelectItem>
                            <SelectItem value="LA">
                              <Badge className="bg-green-100 text-green-800">
                                Land Arrangement
                              </Badge>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.type && (
                      <p className="text-sm text-red-500">
                        {errors.type.message}
                      </p>
                    )}
                  </div>

                  {/* Bandara Keberangkatan */}
                  <div className="space-y-2">
                    <Label>Bandara Keberangkatan</Label>

                    <Controller
                      name="departureAirportId"
                      control={control}
                      render={({ field }) => {
                        const currentValue = field.value?.toString() || "";

                        return (
                          <Select
                            key={`airport-${field.value || "empty"}`}
                            value={currentValue}
                            onValueChange={(val) =>
                              field.onChange(val ? parseInt(val) : undefined)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih Bandara" />
                            </SelectTrigger>
                            <SelectContent>
                              {airports.map((airport: any) => (
                                <SelectItem
                                  key={airport.id}
                                  value={airport.id.toString()}
                                >
                                  {airport.name} ({airport.code})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        );
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-lg border bg-blue-50/60 p-4">
                  <div className="space-y-2">
                    <Label>Datang Saudi</Label>
                    <Controller
                      name="arrivalAirportId"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value?.toString() || ""}
                          onValueChange={(val) =>
                            field.onChange(val ? parseInt(val) : undefined)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih Jeddah/Madinah" />
                          </SelectTrigger>
                          <SelectContent>
                            {routeAirports.map((airport: any) => (
                              <SelectItem
                                key={airport.id}
                                value={airport.id.toString()}
                              >
                                {airport.city} ({airport.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Pulang Saudi</Label>
                    <Controller
                      name="returnAirportId"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value?.toString() || ""}
                          onValueChange={(val) =>
                            field.onChange(val ? parseInt(val) : undefined)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih Jeddah/Madinah" />
                          </SelectTrigger>
                          <SelectContent>
                            {routeAirports.map((airport: any) => (
                              <SelectItem
                                key={airport.id}
                                value={airport.id.toString()}
                              >
                                {airport.city} ({airport.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>

                {/* Tanggal */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="departureDate">Tanggal Berangkat</Label>
                    <Input type="date" {...register("departureDate")} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="returnDate">Tanggal Pulang</Label>
                    <Input type="date" {...register("returnDate")} />
                  </div>
                  <div className="space-y-2">
                    <Label>Durasi</Label>
                    <div className="flex items-center h-10 px-3 border rounded-md bg-gray-50">
                      <Calendar className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="font-medium">
                        {calculateDuration()} Hari
                      </span>
                    </div>
                  </div>
                </div>

                {/* Harga & Seat */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Harga</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-gray-500">
                        Rp
                      </span>
                      <Input
                        type="number"
                        className="pl-10"
                        {...register("price", { valueAsNumber: true })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="discountPrice">Harga Diskon</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-gray-500">
                        Rp
                      </span>
                      <Input
                        type="number"
                        className="pl-10"
                        {...register("discountPrice")}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="totalSeats">Total Seat</Label>
                    <div className="relative">
                      <Users className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        type="number"
                        className="pl-10"
                        {...register("totalSeats", { valueAsNumber: true })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">Seat yang tampil di website</h3>
                    <p className="text-sm text-gray-600">
                      Kalau diisi, website menulis &quot;Sisa X dari Y seat&quot; memakai angka ini. Kalau dikosongkan,
                      website hanya menulis &quot;Sisa X seat&quot; dari Total Seat di atas. Data booking asli tidak berubah.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="displayTotalSeats">Total seat (tampilan)</Label>
                      <Input id="displayTotalSeats" type="number" min={0} placeholder="Otomatis" {...register("displayTotalSeats")} />
                      {errors.displayTotalSeats && <p className="text-sm text-red-500">{errors.displayTotalSeats.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="displayRemainingSeats">Sisa seat (tampilan)</Label>
                      <Input id="displayRemainingSeats" type="number" min={0} placeholder="Otomatis" {...register("displayRemainingSeats")} />
                      {errors.displayRemainingSeats && <p className="text-sm text-red-500">{errors.displayRemainingSeats.message}</p>}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-serif font-semibold text-lg text-gray-900">
                    Harga berdasarkan Tipe Kamar
                  </h3>
                  <p className="text-sm text-gray-500">
                    Input harga paket per orang untuk masing-masing tipe kamar
                    (isi 0 jika tidak tersedia)
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="priceDouble">Double (2 org)</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-xs text-gray-500">
                          Rp
                        </span>
                        <Input
                          id="priceDouble"
                          type="number"
                          placeholder="0"
                          className="pl-8"
                          {...register("priceDouble", { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="priceTriple">Triple (3 org)</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-xs text-gray-500">
                          Rp
                        </span>
                        <Input
                          id="priceTriple"
                          type="number"
                          placeholder="0"
                          className="pl-8"
                          {...register("priceTriple", { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="priceQuad">Quad (4 org)</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-xs text-gray-500">
                          Rp
                        </span>
                        <Input
                          id="priceQuad"
                          type="number"
                          placeholder="0"
                          className="pl-8"
                          {...register("priceQuad", { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="priceQuint">Quint (5 org)</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-xs text-gray-500">
                          Rp
                        </span>
                        <Input
                          id="priceQuint"
                          type="number"
                          placeholder="0"
                          className="pl-8"
                          {...register("priceQuint", { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Deskripsi & Fasilitas */}
                <div className="space-y-2">
                  <Label htmlFor="description">Deskripsi</Label>
                  <Textarea rows={3} {...register("description")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facilities">Fasilitas</Label>
                  <Textarea rows={5} {...register("facilities")} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="excludedFacilities">Tidak Termasuk</Label>
                  <Textarea
                    rows={5}
                    placeholder="Pisahkan setiap item dengan baris baru"
                    {...register("excludedFacilities")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Keterangan Paket</Label>
                  <Textarea
                    rows={5}
                    placeholder="Akan tampil sebagai Keunggulan Paket"
                    {...register("notes")}
                  />
                </div>

                {/* Status */}
                <Separator />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <Label>Status Aktif</Label>
                      <p className="text-sm text-gray-500">
                        Paket dapat diakses
                      </p>
                    </div>
                    <Controller
                      name="isActive"
                      control={control}
                      render={({ field }) => (
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <Label>Published</Label>
                      <p className="text-sm text-gray-500">
                        Tampil di landing page
                      </p>
                    </div>
                    <Controller
                      name="isPublished"
                      control={control}
                      render={({ field }) => (
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                  </div>
                </div>

                {/* ===== PINNED / PAKET SPESIAL ===== */}
                <div className="rounded-lg border border-amber-200 bg-amber-50/40 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Pin className="h-4 w-4 text-amber-600 fill-amber-600" />
                        <Label className="text-amber-950 font-semibold">
                          Sematkan di Paling Atas (Pinned / Rekomendasi)
                        </Label>
                      </div>
                      <p className="text-xs text-amber-800/80">
                        Paket ini akan otomatis tampil di posisi paling awal di dashboard dan daftar paket.
                      </p>
                    </div>
                    <Controller
                      name="isPinned"
                      control={control}
                      render={({ field }) => (
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                  </div>

                  {watch("isPinned") && (
                    <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between gap-4">
                      <div className="space-y-0.5">
                        <Label htmlFor="pinnedOrder" className="text-xs font-medium text-amber-900">
                          Urutan Prioritas Pinned
                        </Label>
                        <p className="text-[11px] text-amber-700">
                          Angka lebih kecil tampil lebih dulu (misal 1 untuk paling atas, lalu 2, 3 dst).
                        </p>
                      </div>
                      <div className="w-28">
                        <Input
                          id="pinnedOrder"
                          type="number"
                          min={1}
                          placeholder="1"
                          className="bg-white border-amber-300 text-center font-semibold"
                          {...register("pinnedOrder", { valueAsNumber: true })}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* ===== MANUAL BOOKING STATUS (HABIS / SOLD OUT) ===== */}
                <div className="rounded-lg border p-4 bg-gray-50/50 space-y-2">
                  <div>
                    <Label className="font-semibold text-gray-800">
                      Status Ketersediaan / Kuota Paket
                    </Label>
                    <p className="text-sm text-gray-500">
                      Atur apakah paket mengikuti sisa seat otomatis atau
                      dipaksa Habis/Sold Out
                    </p>
                  </div>
                  <Controller
                    name="manualBookingStatus"
                    control={control}
                    render={({ field }) => (
                      <Select
                        value={field.value || "AUTO"}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger className="w-full md:w-[320px] bg-white">
                          <SelectValue placeholder="Pilih status ketersediaan" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AUTO">
                            Otomatis (Sesuai Kuota & Tanggal)
                          </SelectItem>
                          <SelectItem value="SOLD_OUT">
                            Habis / Sold Out (Manual)
                          </SelectItem>
                          <SelectItem value="CLOSED">
                            Ditutup / Closed (Manual)
                          </SelectItem>
                          <SelectItem value="OPEN">
                            Buka Pendaftaran (Manual)
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== TAB: MASKAPAI ===== */}
          <TabsContent value="airline">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plane className="h-5 w-5" />
                  Informasi Maskapai
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Maskapai</Label>
                    <Controller
                      name="airlineId"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value?.toString() || ""}
                          onValueChange={(val) =>
                            field.onChange(val ? parseInt(val) : null)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih Maskapai" />
                          </SelectTrigger>
                          <SelectContent>
                            {airlines.map((airline: any) => (
                              <SelectItem
                                key={airline.id}
                                value={airline.id.toString()}
                              >
                                {airline.name} ({airline.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <Controller
                      name="airlineStatus"
                      control={control}
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PLANNING">Planning</SelectItem>
                            <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Tanggal Issued</Label>
                  <Input type="date" {...register("airlineIssuedDate")} />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== TAB: HOTEL ===== */}
          <TabsContent value="hotels">
            <div className="space-y-6">
              {/* Hotel Makkah */}
              <Card>
                <CardHeader>
                  <CardTitle>Hotel Makkah</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nama Hotel</Label>
                      <Controller
                        name="hotelMakkahId"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value?.toString() || ""}
                            onValueChange={(val) =>
                              field.onChange(val ? parseInt(val) : null)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih Hotel" />
                            </SelectTrigger>
                            <SelectContent>
                              {hotelsMakkah.map((hotel: any) => (
                                <SelectItem
                                  key={hotel.id}
                                  value={hotel.id.toString()}
                                >
                                  {hotel.name}{" "}
                                  {"★".repeat(
                                    Math.max(
                                      0,
                                      Math.min(
                                        5,
                                        Math.floor(
                                          Number(hotel?.starRating) || 0,
                                        ),
                                      ),
                                    ),
                                  )}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Controller
                        name="hotelMakkahStatus"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PLANNING">Planning</SelectItem>
                              <SelectItem value="CONFIRMED">
                                Confirmed
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Hotel Madinah */}
              <Card>
                <CardHeader>
                  <CardTitle>Hotel Madinah</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nama Hotel</Label>
                      <Controller
                        name="hotelMadinahId"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value?.toString() || ""}
                            onValueChange={(val) =>
                              field.onChange(val ? parseInt(val) : null)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih Hotel" />
                            </SelectTrigger>
                            <SelectContent>
                              {hotelsMadinah.map((hotel: any) => (
                                <SelectItem
                                  key={hotel.id}
                                  value={hotel.id.toString()}
                                >
                                  {hotel.name}{" "}
                                  {"★".repeat(
                                    Math.max(
                                      0,
                                      Math.min(
                                        5,
                                        Math.floor(
                                          Number(hotel?.starRating) || 0,
                                        ),
                                      ),
                                    ),
                                  )}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Controller
                        name="hotelMadinahStatus"
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="PLANNING">Planning</SelectItem>
                              <SelectItem value="CONFIRMED">
                                Confirmed
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          {/* ===== TAB: PILIHAN PAKET ===== */}
          <TabsContent value="options">
            <Card>
              <CardHeader>
                <CardTitle>Pilihan Hotel, Harga, dan Flyer</CardTitle>
                <CardDescription>
                  Atur beberapa pilihan paket. Pilihan default menjadi acuan
                  utama yang ditampilkan pada card paket.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <PackageOptionsEditor
                  options={packageOptions}
                  baseValues={baseOptionValues}
                  hotelsMakkah={hotelsMakkah}
                  hotelsMadinah={hotelsMadinah}
                  onChange={handlePackageOptionsChange}
                  onUploadImage={handleOptionImageUpload}
                  onDeleteImage={(imageId) =>
                    deleteOptionImageMutation.mutate(imageId)
                  }
                  uploadingOptionId={uploadingOptionId}
                  deletingImageId={deletingOptionImageId}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ===== TAB: DETAIL PUBLIK ===== */}
          <TabsContent value="content">
            <PackageContentEditor
              departureDate={watchDepartureDate}
              returnDate={watchReturnDate}
              itinerary={itinerary}
              onItineraryChange={(items) => {
                setItinerary(items);
                setHasContentChanged(true);
              }}
              registrationRequirements={watch("registrationRequirements") || ""}
              termsConditions={watch("termsConditions") || ""}
              registrationSteps={watch("registrationSteps") || ""}
              onContentChange={(field, value) =>
                setValue(field, value, { shouldDirty: true })
              }
            />
          </TabsContent>

          {/* ===== TAB: IMAGES ===== */}
          <TabsContent value="images">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Gambar Brosur
                </CardTitle>
                <CardDescription>
                  Upload gambar brosur paket (maksimal 5 gambar)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Existing Images */}
                {pkg.images && pkg.images.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {pkg.images.map((image: any) => (
                      <div key={image.id} className="relative group">
                        <img
                          src={getImageUrl(image.imageUrl)} // PAKAI getImageUrl()
                          alt={image.caption || "Package image"}
                          className="w-full h-48 object-contain rounded-lg border bg-gray-50"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                        {image.isPrimary && (
                          <Badge className="absolute top-2 left-2 bg-green-500">
                            Utama
                          </Badge>
                        )}
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => deleteImageMutation.mutate(image.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload */}
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <input
                    type="file"
                    id="image-upload"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    {uploadingImage ? (
                      <Loader2 className="h-10 w-10 text-gray-400 animate-spin" />
                    ) : (
                      <Upload className="h-10 w-10 text-gray-400" />
                    )}
                    <p className="mt-2 text-sm text-gray-600">
                      {uploadingImage
                        ? "Mengupload..."
                        : "Klik untuk upload gambar"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PNG, JPG, JPEG (max 5MB)
                    </p>
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* ===== SECTION: PDF ITINERARY ===== */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  PDF Itinerary
                </CardTitle>
                <CardDescription>
                  Upload file PDF jadwal perjalanan (maksimal 10MB)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Current PDF */}
                {pkg.itineraryPdf && (
                  <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-100 rounded">
                        <FileText className="h-6 w-6 text-red-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {pkg.itineraryPdf.split("/").pop()}
                        </p>
                        <p className="text-xs text-gray-500">PDF Document</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          window.open(getImageUrl(pkg.itineraryPdf), "_blank")
                        }
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Lihat
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (confirm("Hapus PDF Itinerary?")) {
                            deletePdfMutation.mutate();
                          }
                        }}
                        disabled={deletePdfMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* Upload PDF */}
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    type="file"
                    id="pdf-upload"
                    accept="application/pdf"
                    className="hidden"
                    onChange={handlePdfUpload}
                    disabled={uploadingPdf}
                  />
                  <label
                    htmlFor="pdf-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    {uploadingPdf ? (
                      <Loader2 className="h-10 w-10 text-gray-400 animate-spin" />
                    ) : (
                      <Upload className="h-10 w-10 text-gray-400" />
                    )}
                    <p className="mt-2 text-sm text-gray-600">
                      {uploadingPdf
                        ? "Mengupload PDF..."
                        : pkg.itineraryPdf
                          ? "Klik untuk ganti PDF"
                          : "Klik untuk upload PDF"}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">PDF (max 10MB)</p>
                  </label>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Submit Button */}
        <Card className="sticky bottom-4 shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-gray-500 hidden md:block">
                {isDirty
                  ? "Ada perubahan yang belum disimpan"
                  : "Semua perubahan tersimpan"}
              </p>
              <div className="flex gap-3 w-full md:w-auto">
                <Link
                  href={`/admin/packages/${packageId}`}
                  className="flex-1 md:flex-none"
                >
                  <Button type="button" variant="outline" className="w-full">
                    Batal
                  </Button>
                </Link>
                <Button
                  type="submit"
                  className="flex-1 md:flex-none bg-secondary hover:bg-secondary/90"
                  disabled={
                    updateMutation.isPending || (!isDirty && !uploadingPdf)
                  }
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Simpan Perubahan
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
