import { describe, expect, it } from 'vitest';
import {
  applyAutoRejectExpiredPelepasan,
  buildPersyaratanTemplate,
  getPelepasanTimeLimitStatus,
  INITIAL_PELEPASAN_INFORMASI,
  isGoogleFormEditUrl,
  isPatientUnder17,
  normalizeExternalUrl,
  parseStandalonePortalUrl,
  PELEPASAN_MAX_MS,
  toGoogleFormViewUrl,
} from './pelepasanInformasiData';
import { extractDoctorMedicinesFromPlanText, searchKfaObat } from './kfaObatData';

describe('parseStandalonePortalUrl', () => {
  it('returns false on root SIMRS app URL', () => {
    expect(parseStandalonePortalUrl({ pathname: '/', search: '', hash: '' })).toEqual({
      isStandalone: false,
      uploadToken: '',
      pengajuanMode: false,
      classId: '',
    });
  });

  it('recognizes clean /form-pengajuan path with optional token and classId', () => {
    expect(
      parseStandalonePortalUrl({ pathname: '/form-pengajuan', search: '?classId=cls-1', hash: '' })
    ).toEqual({
      isStandalone: true,
      uploadToken: '',
      pengajuanMode: true,
      classId: 'cls-1',
    });

    expect(
      parseStandalonePortalUrl({
        pathname: '/form-pengajuan/UP-PI20260003-SKM18',
        search: '',
        hash: '',
      })
    ).toEqual({
      isStandalone: true,
      uploadToken: 'UP-PI20260003-SKM18',
      pengajuanMode: true,
      classId: '',
    });
  });

  it('keeps backwards compatibility with query parameters and hash routes', () => {
    expect(
      parseStandalonePortalUrl({ pathname: '/', search: '?uploadToken=UP-PI20260003-SKM18', hash: '' })
    ).toMatchObject({ isStandalone: true, uploadToken: 'UP-PI20260003-SKM18' });

    expect(
      parseStandalonePortalUrl({ pathname: '/', search: '?pengajuanPelepasan=1', hash: '' })
    ).toMatchObject({ isStandalone: true, pengajuanMode: true, uploadToken: '' });

    expect(
      parseStandalonePortalUrl({ pathname: '/', search: '', hash: '#/form-pengajuan/UP-TEST-1?classId=c2' })
    ).toEqual({
      isStandalone: true,
      uploadToken: 'UP-TEST-1',
      pengajuanMode: true,
      classId: 'c2',
    });

    expect(
      parseStandalonePortalUrl({ pathname: '/', search: '', hash: '#uploadToken=BARU' })
    ).toEqual({
      isStandalone: true,
      uploadToken: '',
      pengajuanMode: true,
      classId: '',
    });
  });
});

describe('Google Form URL helpers', () => {
  it('normalizes missing protocol and converts /edit to /viewform', () => {
    expect(normalizeExternalUrl('docs.google.com/forms/d/abc/viewform')).toBe(
      'https://docs.google.com/forms/d/abc/viewform'
    );
    expect(isGoogleFormEditUrl('https://docs.google.com/forms/d/abc/edit?usp=sharing')).toBe(true);
    expect(toGoogleFormViewUrl('https://docs.google.com/forms/d/abc/edit?usp=sharing')).toBe(
      'https://docs.google.com/forms/d/abc/viewform?usp=sf_link'
    );
  });
});

describe('Pelepasan persyaratan rules & 7x24 jam deadline', () => {
  it('uses Resume Medis Pasien and excludes Kartu Identitas Berobat / Surat Permohonan Tertulis', () => {
    const skmItems = buildPersyaratanTemplate('SKM');
    const labels = skmItems.map(i => i.label);
    expect(labels).toContain('Resume Medis Pasien');
    expect(labels.some(l => l.includes('Kartu Identitas Berobat'))).toBe(false);
    expect(labels.some(l => l.includes('Surat Permohonan Tertulis'))).toBe(false);
    expect(labels).toContain('Fotokopi KTP Pasien & KTP Pemohon');
  });

  it('switches identity requirement to KK / KIA & KTP Penanggung Jawab when patient is under 17', () => {
    const refDate = new Date('2026-12-12T00:00:00Z');
    expect(isPatientUnder17('2015-05-01', false, refDate)).toBe(true);
    expect(isPatientUnder17('1995-05-01', false, refDate)).toBe(false);
    expect(isPatientUnder17('', true, refDate)).toBe(true);

    const childReq = buildPersyaratanTemplate('SKM', { isPasienAnak: true }).map(i => i.label);
    expect(
      childReq.some(l => l.includes('KK atau KIA') && l.includes('Tanpa KTP Pasien'))
    ).toBe(true);
    expect(childReq.includes('Fotokopi KTP Pasien & KTP Pemohon')).toBe(false);
  });

  it('flags and auto-rejects Menunggu Verifikasi records older than 7x24 hours', () => {
    const base = {
      ...INITIAL_PELEPASAN_INFORMASI[0],
      id: 'TEST-EXP',
      statusPengajuan: 'Menunggu Verifikasi' as const,
      currentStage: 'Pengajuan Masuk' as const,
      tanggalPengajuan: '2026-12-01',
      jamPengajuan: '08:00',
      createdAt: '2026-12-01T08:00:00',
      alasanPenolakan: undefined
    };

    const withinLimitMs = new Date('2026-12-05T08:00:00').getTime();
    expect(getPelepasanTimeLimitStatus(base, withinLimitMs).isExpired).toBe(false);

    const pastLimitMs = new Date('2026-12-01T08:00:00').getTime() + PELEPASAN_MAX_MS + 60_000;
    expect(getPelepasanTimeLimitStatus(base, pastLimitMs).isExpired).toBe(true);

    const { updated, expiredCount } = applyAutoRejectExpiredPelepasan([base], pastLimitMs);
    expect(expiredCount).toBe(1);
    expect(updated[0].statusPengajuan).toBe('Ditolak');
    expect(updated[0].currentStage).toBe('Ditolak');
    expect(updated[0].alasanPenolakan).toContain('7x24 jam');
  });
});

describe('KFA Kemenkes catalog & CPPT plan extraction', () => {
  it('searches KFA catalog by name or code and extracts doctor plan drugs', () => {
    const aml = searchKfaObat('Amlodipine');
    expect(aml.length).toBeGreaterThan(0);
    expect(aml[0].kfaCode).toMatch(/^9\d{7}$/);

    const extracted = extractDoctorMedicinesFromPlanText(
      'R/ Amlodipine 10mg 1x1 tab pagi, Paracetamol 500mg 3x1 k/p'
    );
    expect(extracted.length).toBe(2);
    expect(extracted[0].kfaCode).toBeTruthy();
  });
});

