import { Router, Request, Response } from "express";
import { pool } from "./db.js"; // sesuaikan dengan nama export di server/src/db.ts

export const pelepasanInformasiRouter = Router();

pelepasanInformasiRouter.post("/gform-sync", async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization || "";
    const expectedToken = `Bearer ${process.env.GFORM_WEBHOOK_SECRET || ""}`;

    if (!process.env.GFORM_WEBHOOK_SECRET || authHeader !== expectedToken) {
      return res.status(401).json({ ok: false, message: "Unauthorized webhook" });
    }

    const {
      upload_token,
      no_rm,
      nama_pemohon,
      hubungan_pasien,
      tgl_lahir_pemohon,
      no_hp_pemohon,
      alamat_pemohon,
      nama_pasien,
      nama_penanggung_jawab,
      tujuan_permohonan,
      jenis_informasi,
      keterangan_tambahan,
      link_berkas_gform,
      pernyataan_disetujui,
    } = req.body || {};

    if (!nama_pemohon || !nama_pasien) {
      return res.status(400).json({
        ok: false,
        message: "Nama pemohon dan nama pasien wajib diisi",
      });
    }

    const query = `
      INSERT INTO pelepasan_informasi_medis (
        upload_token, no_rm, nama_pemohon, hubungan_pasien,
        tgl_lahir_pemohon, no_hp_pemohon, alamat_pemohon,
        nama_pasien, nama_penanggung_jawab, tujuan_permohonan,
        jenis_informasi, keterangan_tambahan, link_berkas_gform,
        pernyataan_disetujui, sumber_input, status_pengajuan
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,'GFORM','MENUNGGU_VERIFIKASI')
      ON CONFLICT (upload_token) DO UPDATE SET
        no_rm = COALESCE(EXCLUDED.no_rm, pelepasan_informasi_medis.no_rm),
        nama_pemohon = EXCLUDED.nama_pemohon,
        hubungan_pasien = EXCLUDED.hubungan_pasien,
        tgl_lahir_pemohon = EXCLUDED.tgl_lahir_pemohon,
        no_hp_pemohon = EXCLUDED.no_hp_pemohon,
        alamat_pemohon = EXCLUDED.alamat_pemohon,
        nama_pasien = EXCLUDED.nama_pasien,
        nama_penanggung_jawab = EXCLUDED.nama_penanggung_jawab,
        tujuan_permohonan = EXCLUDED.tujuan_permohonan,
        jenis_informasi = EXCLUDED.jenis_informasi,
        keterangan_tambahan = EXCLUDED.keterangan_tambahan,
        link_berkas_gform = EXCLUDED.link_berkas_gform,
        pernyataan_disetujui = EXCLUDED.pernyataan_disetujui,
        status_pengajuan = 'MENUNGGU_VERIFIKASI'
      RETURNING *;
    `;

    const values = [
      upload_token || null,
      no_rm || null,
      nama_pemohon,
      hubungan_pasien || null,
      tgl_lahir_pemohon || null,
      no_hp_pemohon || null,
      alamat_pemohon || null,
      nama_pasien,
      nama_penanggung_jawab || nama_pemohon,
      tujuan_permohonan || null,
      jenis_informasi || null,
      keterangan_tambahan || null,
      link_berkas_gform || null,
      pernyataan_disetujui || null,
    ];

    const result = await pool.query(query, values);

    return res.status(201).json({
      ok: true,
      message: "Data dari Google Form berhasil masuk ke database SIMRS",
      data: result.rows[0],
    });
  } catch (err) {
    console.error("Error gform-sync:", err);
    return res.status(500).json({ ok: false, message: "Internal server error" });
  }
});