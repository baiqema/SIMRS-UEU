import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LoginView } from './views/LoginView';
import { PilihKelasView } from './views/PilihKelasView';
import { GantiPasswordView } from './views/GantiPasswordView';
import { DashboardView } from './views/DashboardView';
import { PendaftaranView } from './views/PendaftaranView';
import { BedManagementView } from './views/BedManagementView';
import { GeneralConsentView } from './views/GeneralConsentView';
import { RekamMedisView } from './views/RekamMedisView';
import { CPPTView } from './views/CPPTView';
import { InformedConsentView } from './views/InformedConsentView';
import { ResumeMedisView } from './views/ResumeMedisView';
import { CodingView } from './views/CodingView';
import { KlaimView } from './views/KlaimView';
import { BillingView } from './views/BillingView';
import { PembayaranView } from './views/PembayaranView';
import { FarmasiView } from './views/FarmasiView';
import { LaboratoriumView } from './views/LaboratoriumView';
import { RadiologiView } from './views/RadiologiView';
import { ManajemenUserView } from './views/ManajemenUserView';
import { AuditTrailView } from './views/AuditTrailView';
import { LogAktivitasView } from './views/LogAktivitasView';
import { PelaporanView } from './views/PelaporanView';
import { MetadataRmeView } from './views/MetadataRmeView';
import { MasterDataView } from './views/MasterDataView';
import { PelepasanInformasiView } from './views/PelepasanInformasiView';
import { PelepasanUploadPortalModal, SelfPengajuanSubmitPayload } from './components/pelepasan/PelepasanUploadPortalModal';
import { generateUploadToken, getSelfPengajuanLink, parseStandalonePortalUrl } from './data/pelepasanInformasiData';
import { getApiUrl, getBackendMode } from './data-layer/config';
import { PelepasanInformasiRecord, PelepasanPersyaratanItem } from './types';
import { ShieldAlert } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    user, activePage, sidebarCollapsed, getRole, booting, classOptions, mustChangePassword,
    pelepasanInformasi, addPelepasanInformasi, updatePelepasanInformasi, patients
  } = useApp();
  const [urlParams, setUrlParams] = React.useState(() => parseStandalonePortalUrl());
  const [selfCreatedRecordId, setSelfCreatedRecordId] = React.useState<string | null>(null);
  const [publicServerRecord, setPublicServerRecord] = React.useState<PelepasanInformasiRecord | null>(null);
  const [publicServerLoading, setPublicServerLoading] = React.useState(false);

  const backendMode = getBackendMode();

  React.useEffect(() => {
    const syncRoute = () => setUrlParams(parseStandalonePortalUrl());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  React.useEffect(() => {
    if (!urlParams.isStandalone || typeof document === 'undefined') return;
    const prevTitle = document.title;
    document.title = 'Formulir Pengajuan Pelepasan Informasi Medis — RS Universitas Esa Unggul';
    return () => {
      document.title = prevTitle;
    };
  }, [urlParams.isStandalone]);

  // In server mode without a signed-in user, load public token info from /api/public/pelepasan/:token
  React.useEffect(() => {
    if (backendMode !== 'server' || user || !urlParams.isStandalone) return;
    if (!urlParams.uploadToken) return;
    let cancelled = false;
    setPublicServerLoading(true);
    const qs = urlParams.classId ? `?classId=${encodeURIComponent(urlParams.classId)}` : '';
    fetch(`${getApiUrl()}/public/pelepasan/${encodeURIComponent(urlParams.uploadToken)}${qs}`)
      .then(async res => (res.ok ? res.json() : null))
      .then(data => {
        if (!cancelled && data?.record) {
          setPublicServerRecord(data.record as PelepasanInformasiRecord);
        }
      })
      .catch(() => { /* ignore transient fetch errors */ })
      .finally(() => {
        if (!cancelled) setPublicServerLoading(false);
      });
    return () => { cancelled = true; };
  }, [backendMode, user, urlParams.isStandalone, urlParams.uploadToken, urlParams.classId]);

  const tokenRecord = React.useMemo(() => {
    if (!urlParams.isStandalone) return null;
    if (backendMode === 'server' && !user) {
      return publicServerRecord;
    }
    if (selfCreatedRecordId) {
      return pelepasanInformasi.find(r => r.id === selfCreatedRecordId) || null;
    }
    if (!urlParams.uploadToken) return null;
    return pelepasanInformasi.find(r => r.uploadToken === urlParams.uploadToken) || null;
  }, [backendMode, user, publicServerRecord, urlParams.isStandalone, urlParams.uploadToken, pelepasanInformasi, selfCreatedRecordId]);

  const showStandalonePortal = urlParams.isStandalone;

  const handleStartNewStandaloneSubmission = () => {
    setSelfCreatedRecordId(null);
    setPublicServerRecord(null);
    if (typeof window !== 'undefined') {
      const freshUrl = getSelfPengajuanLink(urlParams.classId || undefined);
      window.history.replaceState({}, '', freshUrl);
      setUrlParams(parseStandalonePortalUrl());
    }
  };

  const handleSubmitSelfPengajuan = async (
    payload: SelfPengajuanSubmitPayload,
    existingRecordId?: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (backendMode === 'server' && !user) {
      try {
        const res = await fetch(`${getApiUrl()}/public/pelepasan`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            classId: urlParams.classId || undefined,
            uploadToken: tokenRecord?.uploadToken || urlParams.uploadToken || undefined,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.record) {
          return {
            ok: false,
            error: data?.error || data?.message || 'Gagal mengirim pengajuan. Silakan coba lagi.',
          };
        }
        setPublicServerRecord(data.record as PelepasanInformasiRecord);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Koneksi ke server terganggu. Silakan coba kirim ulang.' };
      }
    }

    const nowIso = new Date().toISOString();
    const todayStr = nowIso.split('T')[0];
    const nowTimeStr = new Date().toTimeString().slice(0, 5);
    const uploadedCount = payload.persyaratan.filter(i => Boolean(i.fileName)).length;

    const matchedPatient = patients.find(
      p =>
        (payload.patientNoRM !== '-' && p.noRM.toLowerCase() === payload.patientNoRM.toLowerCase()) ||
        p.name.toLowerCase() === payload.patientName.toLowerCase()
    );

    if (existingRecordId && tokenRecord) {
      updatePelepasanInformasi(existingRecordId, {
        patientId: matchedPatient?.id || tokenRecord.patientId,
        patientName: payload.patientName,
        patientNoRM: payload.patientNoRM,
        patientDob: payload.patientDob,
        isPasienAnak: payload.isPasienAnak,
        pemohonName: payload.pemohonName,
        pemohonDob: payload.pemohonDob,
        pemohonPhone: payload.pemohonPhone,
        pemohonAddress: payload.pemohonAddress,
        hubunganDenganPasien: payload.hubunganDenganPasien,
        penanggungJawab: payload.penanggungJawab,
        hubunganPenanggungJawab: payload.hubunganPenanggungJawab,
        tujuan: payload.tujuan,
        tujuanLainnya: payload.tujuanLainnya,
        keperluanPermohonan: payload.keperluanPermohonan,
        dokumenDiminta: payload.dokumenDiminta || [],
        alurProses: payload.alurProses,
        durasiTargetMenit: payload.durasiTargetMenit,
        persyaratan: payload.persyaratan,
        gformSubmissionLink: payload.gformSubmissionLink || tokenRecord.gformSubmissionLink,
        pemohonSubmittedAt: nowIso,
        trackingLogs: [
          ...tokenRecord.trackingLogs,
          {
            id: `TRK-${Date.now()}`,
            stage: tokenRecord.currentStage,
            timestamp: nowIso,
            actor: `${payload.pemohonName} (Portal Mandiri Pemohon)`,
            notes: `Pemohon mengisi identitas, penanggung jawab (${payload.penanggungJawab}), tujuan ${payload.tujuan}, dan mengunggah ${uploadedCount}/${payload.persyaratan.length} berkas`
          }
        ]
      });
      return { ok: true };
    }

    const year = new Date().getFullYear();
    const maxSeq = pelepasanInformasi.reduce((max, rec) => {
      const m = rec.noRegister.match(/(\d+)$/);
      return m ? Math.max(max, parseInt(m[1], 10)) : max;
    }, 0);
    const nextReg = `PI-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
    const nextToken =
      urlParams.uploadToken && urlParams.uploadToken.toUpperCase() !== 'BARU'
        ? urlParams.uploadToken
        : generateUploadToken(nextReg);

    const created = addPelepasanInformasi({
      noRegister: nextReg,
      tanggalPengajuan: todayStr,
      jamPengajuan: nowTimeStr,
      patientId: matchedPatient?.id,
      patientNoRM: payload.patientNoRM,
      patientName: payload.patientName,
      patientDob: payload.patientDob,
      isPasienAnak: payload.isPasienAnak,
      pemohonName: payload.pemohonName,
      pemohonDob: payload.pemohonDob,
      pemohonPhone: payload.pemohonPhone,
      pemohonAddress: payload.pemohonAddress,
      hubunganDenganPasien: payload.hubunganDenganPasien,
      penanggungJawab: payload.penanggungJawab,
      hubunganPenanggungJawab: payload.hubunganPenanggungJawab,
      tujuan: payload.tujuan,
      tujuanLainnya: payload.tujuanLainnya,
      keperluanPermohonan: payload.keperluanPermohonan,
      dokumenDiminta: payload.dokumenDiminta || [],
      alurProses: payload.alurProses,
      persyaratan: payload.persyaratan,
      uploadToken: nextToken,
      gformSubmissionLink: payload.gformSubmissionLink,
      pemohonSubmittedAt: nowIso,
      statusPengajuan: 'Menunggu Verifikasi',
      currentStage: 'Pengajuan Masuk',
      durasiTargetMenit: payload.durasiTargetMenit,
      trackingLogs: [
        {
          id: `TRK-${Date.now()}`,
          stage: 'Pengajuan Masuk',
          timestamp: nowIso,
          actor: `${payload.pemohonName} (Portal Mandiri Pemohon)`,
          notes: `Pengajuan mandiri (${payload.tujuan}) dengan Penanggung Jawab: ${payload.penanggungJawab} (${uploadedCount}/${payload.persyaratan.length} berkas diunggah)`
        }
      ],
      createdAt: nowIso,
      updatedAt: nowIso
    });
    setSelfCreatedRecordId(created.id);
    return { ok: true };
  };

  if (showStandalonePortal) {
    if (publicServerLoading) {
      return (
        <div className="min-h-screen bg-[#EEF4FB] flex items-center justify-center text-xs font-bold text-slate-600">
          Memuat Formulir Pengajuan Pemohon…
        </div>
      );
    }
    const matchedPatient = tokenRecord
      ? patients.find(p => p.id === tokenRecord.patientId || p.noRM === tokenRecord.patientNoRM) || null
      : null;
    return (
      <PelepasanUploadPortalModal
        isOpen={true}
        standaloneMode={true}
        newSubmissionMode={!tokenRecord}
        classId={urlParams.classId || undefined}
        onClose={handleStartNewStandaloneSubmission}
        onStartNewSubmission={handleStartNewStandaloneSubmission}
        record={tokenRecord}
        patient={matchedPatient}
        onSubmitSelfPengajuan={handleSubmitSelfPengajuan}
        onUpdatePersyaratan={(recordId: string, updatedItems: PelepasanPersyaratanItem[], actorLabel: string) => {
          if (backendMode === 'server' && !user && tokenRecord) {
            void fetch(`${getApiUrl()}/public/pelepasan`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'updateFiles',
                classId: urlParams.classId || undefined,
                uploadToken: tokenRecord.uploadToken,
                persyaratan: updatedItems,
              }),
            })
              .then(async res => (res.ok ? res.json() : null))
              .then(data => {
                if (data?.record) setPublicServerRecord(data.record as PelepasanInformasiRecord);
              });
            return;
          }
          if (!tokenRecord) return;
          const uploadedCount = updatedItems.filter(i => Boolean(i.fileName)).length;
          updatePelepasanInformasi(recordId, {
            persyaratan: updatedItems,
            trackingLogs: [
              ...tokenRecord.trackingLogs,
              {
                id: `TRK-${Date.now()}`,
                stage: tokenRecord.currentStage,
                timestamp: new Date().toISOString(),
                actor: actorLabel,
                notes: `Mengunggah berkas lewat Link Unggah (${uploadedCount}/${updatedItems.length} file)`
              }
            ]
          });
        }}
        onUpdateGformInfo={(recordId, payload) => {
          if (backendMode === 'server' && !user && tokenRecord) {
            void fetch(`${getApiUrl()}/public/pelepasan`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'updateGform',
                classId: urlParams.classId || undefined,
                uploadToken: tokenRecord.uploadToken,
                gformSubmissionLink: payload.gformSubmissionLink,
              }),
            })
              .then(async res => (res.ok ? res.json() : null))
              .then(data => {
                if (data?.record) setPublicServerRecord(data.record as PelepasanInformasiRecord);
              });
            return;
          }
          if (!tokenRecord) return;
          updatePelepasanInformasi(recordId, {
            ...payload,
            trackingLogs: [
              ...tokenRecord.trackingLogs,
              {
                id: `TRK-${Date.now()}`,
                stage: tokenRecord.currentStage,
                timestamp: new Date().toISOString(),
                actor: `${tokenRecord.pemohonName} (Portal Unggah)`,
                notes: payload.gformSubmissionLink
                  ? `Melampirkan tautan Google Form / Drive: ${payload.gformSubmissionLink}`
                  : 'Memperbarui info Google Form'
              }
            ]
          });
        }}
      />
    );
  }

  if (booting) {
    return (
      <div className="min-h-screen bg-[#EEF4FB] flex items-center justify-center text-xs font-bold text-slate-500">
        Memuat sesi SIMRS…
      </div>
    );
  }

  if (!user) {
    return classOptions ? <PilihKelasView /> : <LoginView />;
  }

  if (mustChangePassword) {
    return <GantiPasswordView />;
  }

  const role = getRole(user.roleId);
  const access = role?.access || [];

  const hasPageAccess = (pageId: string) => {
    if (pageId === 'kunjungan' || pageId === 'indekspasien') return access.includes('all') || access.includes('pendaftaran') || access.includes('kunjungan');
    if (pageId === 'bedmanagement') return access.includes('all') || access.includes('pendaftaran') || access.includes('bedmanagement');
    if (pageId === 'audit') return user.roleId === 'R01' || user.roleId === 'R03';
    if (pageId === 'masterdata') return user.roleId === 'R01';
    return access.includes('all') || access.includes(pageId);
  };

  const renderView = () => {
    if (!hasPageAccess(activePage)) {
      return (
        <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-slate-200 shadow-xs p-8 text-center space-y-3">
          <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-lg font-bold text-slate-800">Akses Ditolak (RBAC Restriction)</h2>
          <p className="text-xs text-slate-500 max-w-md leading-relaxed">
            {activePage === 'audit'
              ? 'Modul Audit Trail dikhususkan hanya untuk Super Administrator (R01) sesuai standar kepatuhan regulasi.'
              : `Peran Anda (${role?.name}) tidak memiliki kewenangan untuk mengakses modul ${activePage}.`}
          </p>
        </div>
      );
    }

    switch (activePage) {
      case 'dashboard':
        return <DashboardView />;
      case 'pendaftaran':
      case 'kunjungan':
      case 'indekspasien':
        return <PendaftaranView />;
      case 'bedmanagement':
        return <BedManagementView />;
      case 'generalconsent':
        return <GeneralConsentView />;
      case 'rekammedis':
        return <RekamMedisView />;
      case 'cppt':
        return <CPPTView />;
      case 'informedconsent':
        return <InformedConsentView />;
      case 'resumemedis':
        return <ResumeMedisView />;
      case 'pelepasaninformasi':
        return <PelepasanInformasiView />;
      case 'coding':
        return <CodingView />;
      case 'klaim':
        return <KlaimView />;
      case 'billing':
        return <BillingView />;
      case 'pembayaran':
        return <PembayaranView />;
      case 'farmasi':
        return <FarmasiView />;
      case 'laboratorium':
        return <LaboratoriumView />;
      case 'radiologi':
        return <RadiologiView />;
      case 'manajemenuser':
        return <ManajemenUserView />;
      case 'audit':
        return <AuditTrailView />;
      case 'masterdata':
        return <MasterDataView />;
      case 'logaktivitas':
        return <LogAktivitasView />;
      case 'pelaporan':
        return <PelaporanView />;
      case 'metadata':
        return <MetadataRmeView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#EEF4FB] print:bg-white text-slate-900 font-sans flex antialiased">
      {/* Persistent Left Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarCollapsed ? 'ml-18' : 'ml-64'} print:ml-0`}>
        {/* Top Header System */}
        <Header />

        {/* View Main Content */}
        <main className={activePage === 'cppt' ? 'flex-1 w-full px-3 sm:px-6 py-4 space-y-6 print:p-0 print:space-y-0' : 'flex-1 p-4 sm:p-7 max-w-7xl w-full mx-auto space-y-6 print:p-0 print:max-w-none print:space-y-0'}>
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
