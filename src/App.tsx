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
import { PelepasanUploadPortalModal } from './components/pelepasan/PelepasanUploadPortalModal';
import { PelepasanPersyaratanItem } from './types';
import { ShieldAlert } from 'lucide-react';

const AppContent: React.FC = () => {
  const {
    user, activePage, sidebarCollapsed, getRole, booting, classOptions, mustChangePassword,
    pelepasanInformasi, updatePelepasanInformasi, patients
  } = useApp();
  const [dismissedUploadToken, setDismissedUploadToken] = React.useState(false);

  const urlUploadToken = React.useMemo(() => {
    if (typeof window === 'undefined') return '';
    return new URLSearchParams(window.location.search).get('uploadToken') || '';
  }, []);

  const tokenRecord = React.useMemo(() => {
    if (!urlUploadToken || dismissedUploadToken) return null;
    return pelepasanInformasi.find(r => r.uploadToken === urlUploadToken) || null;
  }, [urlUploadToken, dismissedUploadToken, pelepasanInformasi]);

  const handleCloseStandaloneUpload = () => {
    setDismissedUploadToken(true);
    if (typeof window !== 'undefined' && window.location.search.includes('uploadToken')) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('uploadToken');
      window.history.replaceState({}, '', nextUrl.toString());
    }
  };

  if (tokenRecord) {
    const matchedPatient = patients.find(
      p => p.id === tokenRecord.patientId || p.noRM === tokenRecord.patientNoRM
    ) || null;
    return (
      <PelepasanUploadPortalModal
        isOpen={true}
        standaloneMode={true}
        onClose={handleCloseStandaloneUpload}
        record={tokenRecord}
        patient={matchedPatient}
        onUpdatePersyaratan={(recordId: string, updatedItems: PelepasanPersyaratanItem[], actorLabel: string) => {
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
