// dashboard/src/lib/schemas/user-schema.ts
import { z } from "zod";

export const createUserSchema = z.object({
  fullName: z
    .string()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter"),

  // Kosong hanya untuk jamaah: akun jadi catatan internal admin, tidak ada email terkirim.
  email: z.union([z.literal(""), z.string().email("Format email tidak valid").toLowerCase()]).optional(),

  phone: z
    .string()
    .min(10, "Nomor HP minimal 10 digit")
    .max(15, "Nomor HP maksimal 15 digit")
    .regex(/^[0-9+]+$/, "Nomor HP hanya boleh angka dan tanda +"),

  role: z.enum(["ADMIN", "FINANCE", "STAFF", "AGEN", "JAMAAH", "CALON_JAMAAH"]),

  packageId: z.number().int().positive().optional(),

  familyMembers: z
    .array(
      z.object({
        fullName: z.string().min(2, "Nama anggota minimal 2 karakter").max(255),
        relationship: z.string().min(2, "Hubungan wajib dipilih").max(50),
      }),
    )
    .max(19, "Maksimal 20 jamaah dalam satu akun keluarga")
    .optional(),
}).refine((data) => data.role === "JAMAAH" || Boolean(data.email), {
  message: "Email wajib untuk role selain Jamaah",
  path: ["email"],
});

export const updateUserSchema = z.object({
  fullName: z
    .string()
    .min(3, "Nama minimal 3 karakter")
    .max(100, "Nama maksimal 100 karakter")
    .optional(),

  phone: z
    .string()
    .min(10, "Nomor HP minimal 10 digit")
    .max(15, "Nomor HP maksimal 15 digit")
    .regex(/^[0-9+]+$/, "Nomor HP hanya boleh angka dan tanda +")
    .optional(),

  role: z
    .enum(["ADMIN", "FINANCE", "STAFF", "AGEN", "JAMAAH", "CALON_JAMAAH"])
    .optional(),

  isActive: z.boolean().optional(),

  packageId: z.number().int().positive().optional().nullable(), // TAMBAH .nullable()
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
