import api from "@/lib/axios";

export interface FieldPackage {
  id: number;
  name: string;
  code: string;
  departureDate: string;
}

export interface FieldJamaah {
  id: number;
  bookingNumber: string;
  name: string;
  phone: string | null;
}

export interface EquipmentItem {
  id: number;
  name: string;
  sortOrder: number;
}

export interface EquipmentHandover {
  jamaahDataId: number;
  itemId: number;
  handedAt: string;
  handedByName: string | null;
}

export interface Luggage {
  id: number;
  jamaahDataId: number;
  code: string;
  scannedAt?: string | null;
  scannedByName?: string | null;
}

export interface Checkpoint {
  id: number;
  location: string;
  checkpointAt: string;
  notes: string | null;
  createdByName?: string | null;
  scannedCount?: number;
}

export interface ScanResult {
  luggageId: number;
  code: string;
  name: string;
  alreadyScanned: boolean;
}

const data = <T,>(promise: Promise<{ data: { data: T } }>) => promise.then((res) => res.data.data);

export const fieldOpsService = {
  getEquipment: (packageId: number) =>
    data<{ package: FieldPackage; items: EquipmentItem[]; jamaah: FieldJamaah[]; handovers: EquipmentHandover[] }>(
      api.get(`/field/packages/${packageId}/equipment`),
    ),
  addEquipmentItem: (packageId: number, name: string) => api.post(`/field/packages/${packageId}/equipment/items`, { name }),
  deleteEquipmentItem: (itemId: number) => api.delete(`/field/equipment/items/${itemId}`),
  setHandover: (jamaahDataId: number, itemId: number, handed: boolean) =>
    api.put("/field/equipment/handovers", { jamaahDataId, itemId, handed }),

  getLuggage: (packageId: number) =>
    data<{ package: FieldPackage; jamaah: FieldJamaah[]; luggage: Luggage[] }>(api.get(`/field/packages/${packageId}/luggage`)),
  addLuggage: (packageId: number, jamaahDataId: number, count = 1) =>
    api.post(`/field/packages/${packageId}/luggage`, { jamaahDataId, count }),
  deleteLuggage: (luggageId: number) => api.delete(`/field/luggage/${luggageId}`),

  getCheckpoints: (packageId: number) =>
    data<{ package: FieldPackage; totalLuggage: number; checkpoints: Checkpoint[] }>(
      api.get(`/field/packages/${packageId}/checkpoints`),
    ),
  createCheckpoint: (packageId: number, body: { location: string; checkpointAt: string; notes?: string }) =>
    data<{ id: number }>(api.post(`/field/packages/${packageId}/checkpoints`, body)),
  deleteCheckpoint: (checkpointId: number) => api.delete(`/field/checkpoints/${checkpointId}`),
  getCheckpoint: (checkpointId: number) =>
    data<{ package: FieldPackage; checkpoint: Checkpoint; jamaah: FieldJamaah[]; luggage: Luggage[] }>(
      api.get(`/field/checkpoints/${checkpointId}`),
    ),
  scan: (checkpointId: number, code: string) => data<ScanResult>(api.post(`/field/checkpoints/${checkpointId}/scans`, { code })),
  unscan: (checkpointId: number, luggageId: number) => api.delete(`/field/checkpoints/${checkpointId}/scans/${luggageId}`),
};

export const apiError = (error: unknown, fallback = "Terjadi kesalahan") =>
  (error as { response?: { data?: { message?: string } } })?.response?.data?.message || fallback;
