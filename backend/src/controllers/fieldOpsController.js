import { db } from "../db/index.js";
import {
  jamaahData,
  jamaahEquipmentHandovers,
  jamaahLuggage,
  luggageCheckpoints,
  luggageScans,
  packageEquipmentItems,
  packages,
  users,
} from "../db/schema.js";
import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import {
  createdResponse,
  errorResponse,
  notFoundResponse,
  successResponse,
} from "../utils/response.js";
import { generateLuggageCode, normalizeLuggageCode } from "../utils/luggageCode.js";

const MAX_LUGGAGE_PER_JAMAAH = 10;

const asId = (value) => {
  const n = Number.parseInt(value, 10);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const cleanText = (value, max) => {
  const text = String(value ?? "").trim();
  return text ? text.slice(0, max) : null;
};

const findPackage = async (packageId) => {
  if (!packageId) return null;
  const [pkg] = await db
    .select({ id: packages.id, name: packages.name, code: packages.code, departureDate: packages.departureDate })
    .from(packages)
    .where(eq(packages.id, packageId));
  return pkg ?? null;
};

// Rejected registrations are not travelling, so they get no koper or perlengkapan.
const listPackageJamaah = (packageId) =>
  db
    .select({
      id: jamaahData.id,
      bookingNumber: jamaahData.bookingNumber,
      name: sql`COALESCE(NULLIF(${jamaahData.memberName}, ''), NULLIF(${jamaahData.namaPaspor}, ''), ${users.fullName})`,
      phone: users.phone,
    })
    .from(jamaahData)
    .innerJoin(users, eq(users.id, jamaahData.userId))
    .where(and(eq(jamaahData.packageId, packageId), ne(jamaahData.registrationStatus, "REJECTED")))
    .orderBy(asc(jamaahData.bookingNumber), asc(jamaahData.id));

const findPackageJamaah = async (packageId, jamaahDataId) => {
  if (!jamaahDataId) return null;
  const [row] = await db
    .select({ id: jamaahData.id })
    .from(jamaahData)
    .where(
      and(
        eq(jamaahData.id, jamaahDataId),
        eq(jamaahData.packageId, packageId),
        ne(jamaahData.registrationStatus, "REJECTED"),
      ),
    );
  return row ?? null;
};

// ---------------- Perlengkapan ----------------

export const getEquipment = async (req, res, next) => {
  try {
    const pkg = await findPackage(asId(req.params.packageId));
    if (!pkg) return notFoundResponse(res, "Paket tidak ditemukan");

    const [items, jamaah] = await Promise.all([
      db
        .select()
        .from(packageEquipmentItems)
        .where(eq(packageEquipmentItems.packageId, pkg.id))
        .orderBy(asc(packageEquipmentItems.sortOrder), asc(packageEquipmentItems.id)),
      listPackageJamaah(pkg.id),
    ]);

    const handovers = items.length && jamaah.length
      ? await db
          .select({
            jamaahDataId: jamaahEquipmentHandovers.jamaahDataId,
            itemId: jamaahEquipmentHandovers.itemId,
            handedAt: jamaahEquipmentHandovers.handedAt,
            handedByName: users.fullName,
          })
          .from(jamaahEquipmentHandovers)
          .leftJoin(users, eq(users.id, jamaahEquipmentHandovers.handedBy))
          .where(inArray(jamaahEquipmentHandovers.itemId, items.map((item) => item.id)))
      : [];

    return successResponse(res, { package: pkg, items, jamaah, handovers });
  } catch (error) {
    next(error);
  }
};

export const createEquipmentItem = async (req, res, next) => {
  try {
    const pkg = await findPackage(asId(req.params.packageId));
    if (!pkg) return notFoundResponse(res, "Paket tidak ditemukan");
    const name = cleanText(req.body?.name, 120);
    if (!name) return errorResponse(res, "Nama barang wajib diisi", 400);

    const [{ maxOrder }] = await db
      .select({ maxOrder: sql`COALESCE(MAX(${packageEquipmentItems.sortOrder}), 0)` })
      .from(packageEquipmentItems)
      .where(eq(packageEquipmentItems.packageId, pkg.id));
    const [created] = await db
      .insert(packageEquipmentItems)
      .values({ packageId: pkg.id, name, sortOrder: Number(maxOrder) + 1 })
      .$returningId();
    return createdResponse(res, { id: created.id, name }, "Barang ditambahkan");
  } catch (error) {
    next(error);
  }
};

export const deleteEquipmentItem = async (req, res, next) => {
  try {
    const itemId = asId(req.params.itemId);
    if (!itemId) return notFoundResponse(res, "Barang tidak ditemukan");
    const [result] = await db.delete(packageEquipmentItems).where(eq(packageEquipmentItems.id, itemId));
    if (!result?.affectedRows) return notFoundResponse(res, "Barang tidak ditemukan");
    return successResponse(res, null, "Barang dihapus");
  } catch (error) {
    next(error);
  }
};

export const setEquipmentHandover = async (req, res, next) => {
  try {
    const itemId = asId(req.body?.itemId);
    const jamaahDataId = asId(req.body?.jamaahDataId);
    const [item] = itemId
      ? await db.select().from(packageEquipmentItems).where(eq(packageEquipmentItems.id, itemId))
      : [];
    if (!item) return notFoundResponse(res, "Barang tidak ditemukan");
    if (!(await findPackageJamaah(item.packageId, jamaahDataId))) {
      return errorResponse(res, "Jamaah bukan peserta paket ini", 400);
    }

    const where = and(
      eq(jamaahEquipmentHandovers.jamaahDataId, jamaahDataId),
      eq(jamaahEquipmentHandovers.itemId, itemId),
    );
    if (req.body?.handed === false) {
      await db.delete(jamaahEquipmentHandovers).where(where);
      return successResponse(res, { handed: false }, "Serah terima dibatalkan");
    }
    await db
      .insert(jamaahEquipmentHandovers)
      .values({ jamaahDataId, itemId, handedBy: req.user.userId })
      .onDuplicateKeyUpdate({ set: { id: sql`id` } });
    return successResponse(res, { handed: true }, "Serah terima dicatat");
  } catch (error) {
    next(error);
  }
};

// ---------------- Koper ----------------

export const getLuggage = async (req, res, next) => {
  try {
    const pkg = await findPackage(asId(req.params.packageId));
    if (!pkg) return notFoundResponse(res, "Paket tidak ditemukan");
    const jamaah = await listPackageJamaah(pkg.id);
    const luggage = jamaah.length
      ? await db
          .select({ id: jamaahLuggage.id, jamaahDataId: jamaahLuggage.jamaahDataId, code: jamaahLuggage.code })
          .from(jamaahLuggage)
          .where(inArray(jamaahLuggage.jamaahDataId, jamaah.map((j) => j.id)))
          .orderBy(asc(jamaahLuggage.id))
      : [];
    return successResponse(res, { package: pkg, jamaah, luggage });
  } catch (error) {
    next(error);
  }
};

export const addLuggage = async (req, res, next) => {
  try {
    const packageId = asId(req.params.packageId);
    const jamaahDataId = asId(req.body?.jamaahDataId);
    const amount = Number.parseInt(req.body?.count ?? 1, 10);
    if (!(await findPackageJamaah(packageId, jamaahDataId))) {
      return errorResponse(res, "Jamaah bukan peserta paket ini", 400);
    }
    if (!Number.isInteger(amount) || amount < 1) {
      return errorResponse(res, "Jumlah koper tidak valid", 400);
    }
    const [{ total }] = await db
      .select({ total: count() })
      .from(jamaahLuggage)
      .where(eq(jamaahLuggage.jamaahDataId, jamaahDataId));
    if (Number(total) + amount > MAX_LUGGAGE_PER_JAMAAH) {
      return errorResponse(res, `Maksimal ${MAX_LUGGAGE_PER_JAMAAH} koper per jamaah`, 400);
    }

    const rows = Array.from({ length: amount }, () => ({
      jamaahDataId,
      code: generateLuggageCode(),
      createdBy: req.user.userId,
    }));
    await db.insert(jamaahLuggage).values(rows);
    return createdResponse(res, { codes: rows.map((row) => row.code) }, "Koper ditambahkan");
  } catch (error) {
    next(error);
  }
};

export const deleteLuggage = async (req, res, next) => {
  try {
    const luggageId = asId(req.params.luggageId);
    if (!luggageId) return notFoundResponse(res, "Koper tidak ditemukan");
    const [result] = await db.delete(jamaahLuggage).where(eq(jamaahLuggage.id, luggageId));
    if (!result?.affectedRows) return notFoundResponse(res, "Koper tidak ditemukan");
    return successResponse(res, null, "Koper dihapus");
  } catch (error) {
    next(error);
  }
};

// ---------------- Cekpoin ----------------

export const getCheckpoints = async (req, res, next) => {
  try {
    const pkg = await findPackage(asId(req.params.packageId));
    if (!pkg) return notFoundResponse(res, "Paket tidak ditemukan");

    const [checkpoints, [{ totalLuggage }]] = await Promise.all([
      db
        .select({
          id: luggageCheckpoints.id,
          location: luggageCheckpoints.location,
          checkpointAt: luggageCheckpoints.checkpointAt,
          notes: luggageCheckpoints.notes,
          createdByName: users.fullName,
          scannedCount: sql`(SELECT COUNT(*) FROM luggage_scans s WHERE s.checkpoint_id = ${luggageCheckpoints.id})`,
        })
        .from(luggageCheckpoints)
        .leftJoin(users, eq(users.id, luggageCheckpoints.createdBy))
        .where(eq(luggageCheckpoints.packageId, pkg.id))
        .orderBy(desc(luggageCheckpoints.checkpointAt), desc(luggageCheckpoints.id)),
      db
        .select({ totalLuggage: count() })
        .from(jamaahLuggage)
        .innerJoin(jamaahData, eq(jamaahData.id, jamaahLuggage.jamaahDataId))
        .where(and(eq(jamaahData.packageId, pkg.id), ne(jamaahData.registrationStatus, "REJECTED"))),
    ]);

    return successResponse(res, {
      package: pkg,
      totalLuggage: Number(totalLuggage),
      checkpoints: checkpoints.map((c) => ({ ...c, scannedCount: Number(c.scannedCount) })),
    });
  } catch (error) {
    next(error);
  }
};

export const createCheckpoint = async (req, res, next) => {
  try {
    const pkg = await findPackage(asId(req.params.packageId));
    if (!pkg) return notFoundResponse(res, "Paket tidak ditemukan");
    const location = cleanText(req.body?.location, 160);
    if (!location) return errorResponse(res, "Lokasi cekpoin wajib diisi", 400);
    const checkpointAt = req.body?.checkpointAt ? new Date(req.body.checkpointAt) : new Date();
    if (Number.isNaN(checkpointAt.getTime())) return errorResponse(res, "Waktu cekpoin tidak valid", 400);

    const [created] = await db
      .insert(luggageCheckpoints)
      .values({
        packageId: pkg.id,
        location,
        checkpointAt,
        notes: cleanText(req.body?.notes, 1000),
        createdBy: req.user.userId,
      })
      .$returningId();
    return createdResponse(res, { id: created.id }, "Cekpoin dibuat");
  } catch (error) {
    next(error);
  }
};

export const deleteCheckpoint = async (req, res, next) => {
  try {
    const checkpointId = asId(req.params.checkpointId);
    if (!checkpointId) return notFoundResponse(res, "Cekpoin tidak ditemukan");
    const [result] = await db.delete(luggageCheckpoints).where(eq(luggageCheckpoints.id, checkpointId));
    if (!result?.affectedRows) return notFoundResponse(res, "Cekpoin tidak ditemukan");
    return successResponse(res, null, "Cekpoin dihapus");
  } catch (error) {
    next(error);
  }
};

const findCheckpoint = async (checkpointId) => {
  if (!checkpointId) return null;
  const [row] = await db.select().from(luggageCheckpoints).where(eq(luggageCheckpoints.id, checkpointId));
  return row ?? null;
};

export const getCheckpointDetail = async (req, res, next) => {
  try {
    const checkpoint = await findCheckpoint(asId(req.params.checkpointId));
    if (!checkpoint) return notFoundResponse(res, "Cekpoin tidak ditemukan");
    const pkg = await findPackage(checkpoint.packageId);
    const jamaah = await listPackageJamaah(checkpoint.packageId);
    const luggage = jamaah.length
      ? await db
          .select({
            id: jamaahLuggage.id,
            jamaahDataId: jamaahLuggage.jamaahDataId,
            code: jamaahLuggage.code,
            scannedAt: luggageScans.scannedAt,
            scannedByName: users.fullName,
          })
          .from(jamaahLuggage)
          .leftJoin(
            luggageScans,
            and(eq(luggageScans.luggageId, jamaahLuggage.id), eq(luggageScans.checkpointId, checkpoint.id)),
          )
          .leftJoin(users, eq(users.id, luggageScans.scannedBy))
          .where(inArray(jamaahLuggage.jamaahDataId, jamaah.map((j) => j.id)))
          .orderBy(asc(jamaahLuggage.id))
      : [];
    return successResponse(res, { package: pkg, checkpoint, jamaah, luggage });
  } catch (error) {
    next(error);
  }
};

export const scanLuggage = async (req, res, next) => {
  try {
    const checkpoint = await findCheckpoint(asId(req.params.checkpointId));
    if (!checkpoint) return notFoundResponse(res, "Cekpoin tidak ditemukan");
    const code = normalizeLuggageCode(req.body?.code);
    if (!code) return errorResponse(res, "Kode koper kosong", 400);

    const [luggage] = await db
      .select({
        id: jamaahLuggage.id,
        code: jamaahLuggage.code,
        jamaahDataId: jamaahLuggage.jamaahDataId,
        packageId: jamaahData.packageId,
        registrationStatus: jamaahData.registrationStatus,
        name: sql`COALESCE(NULLIF(${jamaahData.memberName}, ''), NULLIF(${jamaahData.namaPaspor}, ''), ${users.fullName})`,
      })
      .from(jamaahLuggage)
      .innerJoin(jamaahData, eq(jamaahData.id, jamaahLuggage.jamaahDataId))
      .innerJoin(users, eq(users.id, jamaahData.userId))
      .where(eq(jamaahLuggage.code, code));
    if (!luggage) return errorResponse(res, `Kode ${code} tidak terdaftar`, 404, null, "LUGGAGE_NOT_FOUND");
    if (luggage.packageId !== checkpoint.packageId || luggage.registrationStatus === "REJECTED") {
      return errorResponse(res, `Koper ${code} milik ${luggage.name} bukan rombongan paket ini`, 409, null, "LUGGAGE_OTHER_PACKAGE");
    }

    const [existing] = await db
      .select({ id: luggageScans.id })
      .from(luggageScans)
      .where(and(eq(luggageScans.checkpointId, checkpoint.id), eq(luggageScans.luggageId, luggage.id)));
    if (!existing) {
      await db
        .insert(luggageScans)
        .values({ checkpointId: checkpoint.id, luggageId: luggage.id, scannedBy: req.user.userId })
        .onDuplicateKeyUpdate({ set: { id: sql`id` } });
    }
    return successResponse(
      res,
      { luggageId: luggage.id, code: luggage.code, name: luggage.name, alreadyScanned: Boolean(existing) },
      existing ? "Koper sudah discan sebelumnya" : "Koper tercatat",
    );
  } catch (error) {
    next(error);
  }
};

export const unscanLuggage = async (req, res, next) => {
  try {
    const checkpointId = asId(req.params.checkpointId);
    const luggageId = asId(req.params.luggageId);
    if (!checkpointId || !luggageId) return notFoundResponse(res, "Data scan tidak ditemukan");
    await db
      .delete(luggageScans)
      .where(and(eq(luggageScans.checkpointId, checkpointId), eq(luggageScans.luggageId, luggageId)));
    return successResponse(res, null, "Scan dibatalkan");
  } catch (error) {
    next(error);
  }
};
