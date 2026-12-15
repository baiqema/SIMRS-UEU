import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  User, Role, RoleId, Patient, Registration, GeneralConsent, MedicalRecord,
  CPPT, CPPTMedicineInstruction, InformedConsent, Coding, Claim, Billing, PharmacyRecord, LabRecord,
  RadiologyRecord, Bed, AuditEntry, DokumenBerkas, AsuhanKeperawatan,
  ResumeMedis, ResumeMedisStatus, PelepasanInformasiRecord,
  MasterRuangan, MasterBed, MasterDokter, MasterPoli, DoctorPoliMapping, SimClass
} from '../types';
import {
  INITIAL_USERS, INITIAL_ROLES, INITIAL_PATIENTS, INITIAL_REGISTRATIONS,
  INITIAL_GENERAL_CONSENTS, INITIAL_MEDICAL_RECORDS, INITIAL_CPPT,
  INITIAL_INFORMED_CONSENTS, INITIAL_CODING, INITIAL_CLAIMS, INITIAL_BILLING,
  INITIAL_PHARMACY, INITIAL_LAB, INITIAL_RADIOLOGY, INITIAL_BEDS,
  INITIAL_AUDIT_TRAIL, INITIAL_ICD10, INITIAL_ICD9CM,
  INITIAL_DOKUMEN_BERKAS, INITIAL_RESUME_MEDIS, INITIAL_CLASSES
} from '../data/mockData';
import {
  INITIAL_PELEPASAN_INFORMASI,
  applyAutoRejectExpiredPelepasan
} from '../data/pelepasanInformasiData';
import {
  INITIAL_MASTER_RUANGAN, INITIAL_MASTER_POLI, INITIAL_MASTER_DOKTER,
  INITIAL_DOCTOR_POLI_MAPPINGS, INITIAL_MASTER_BEDS
} from '../data/masterDataInit';
import { sanitizePatientList, sanitizeMedicalRecords } from '../data/seedNormalizers';
import { useSlice } from '../data-layer/useSlice';
import { getBackendMode } from '../data-layer/config';
import { useServerSession } from '../data-layer/useServerSession';
import { mergeStaffAndMembers, logNavigate, updateRoleAccess } from '../data-layer/serverQueries';
import { notifyInfo, notifySaveError } from '../data-layer/notify';
import type { BackendMode } from '../data-layer/config';
import type { AccountType, ClassInfo } from '../data-layer/session';
import { EXTENDED_ICD10, EXTENDED_ICD9CM } from '../data/icdDatabase';
import { checkResumeMedisCompleteness, validateDiagnosisMatching, buildAutoResumeFromEncounter } from '../utils/resumeMedisHelper';
import { MASTER_POLIKLINIK } from '../data/poliklinikData';

interface AppContextType {
  user: User | null;
  users: User[];
  roles: Role[];
  patients: Patient[];
  registrations: Registration[];
  generalConsents: GeneralConsent[];
  medicalRecords: MedicalRecord[];
  cppt: CPPT[];
  informedConsents: InformedConsent[];
  coding: Coding[];
  claims: Claim[];
  billing: Billing[];
  pharmacy: PharmacyRecord[];
  lab: LabRecord[];
  radiology: RadiologyRecord[];
  beds: Bed[];
  auditTrail: AuditEntry[];
  dokumenBerkas: DokumenBerkas[];
  asuhanKeperawatan: AsuhanKeperawatan[];
  resumeMedisList: ResumeMedis[];
  pelepasanInformasi: PelepasanInformasiRecord[];
  activePage: string;
  params?: any;
  sidebarCollapsed: boolean;
  
  toggleSidebar: () => void;
  login: (u: string, p: string, selectedRoleId?: RoleId, selectedClassId?: string) => Promise<{ success: boolean; error?: string; needsClassChoice?: boolean }>;
  backendMode: BackendMode;
  booting: boolean;
  accountType: AccountType | null;
  mustChangePassword: boolean;
  classOptions: ClassInfo[] | null;
  activeClass: ClassInfo | null;
  chooseClass: (classId: string) => Promise<{ success: boolean; error?: string }>;
  changePassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  resetActiveClass: () => Promise<{ success: boolean; error?: string }>;
  setMemberActive: (userId: string, active: boolean) => Promise<{ success: boolean; error?: string }>;
  reloadMembers: () => Promise<void>;
  logout: () => void;
  navigate: (page: string, params?: any) => void;
  audit: (action: AuditEntry['action'], entity: string, entityId: string, details?: { field_name?: string; old_value?: any; new_value?: any }) => void;
  logAudit: (entry: { action: AuditEntry['action']; entity: string; entityId: string; field_name?: string; old_value?: any; new_value?: any }) => void;
  
  generateNoRM: () => string;
  addPatient: (patient: Omit<Patient, 'id'>) => Patient;
  updatePatient: (patientId: string, updates: Partial<Patient>) => void;
  addRegistration: (regData: { patientId: string; type: Registration['type']; poli: string; dpjp: string; sepNo?: string; room?: string; bedId?: string; naikKelas?: { isNaik: boolean; dari?: string; ke?: string } }) => Registration;
  cancelRegistration: (regId: string, reason?: string) => void;
  updateRegistration: (regId: string, updates: Partial<Registration>) => void;
  updateBed: (bedId: string, updates: Partial<Bed>) => void;
  addGeneralConsent: (gc: Omit<GeneralConsent, 'id'>) => GeneralConsent;
  updateGeneralConsent: (id: string, updates: Partial<GeneralConsent>) => void;
  addMedicalRecord: (mrData: any) => MedicalRecord;
  updateMedicalRecord: (mrId: string, updates: Partial<MedicalRecord>) => void;
  addCPPT: (cpptData: {
    mrId: string;
    regId?: string;
    date: string;
    time: string;
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
    profession?: string;
    staffName?: string;
    unit?: string;
    verified?: boolean;
    vitalSigns?: CPPT['vitalSigns'];
    instructionPPA?: string;
    medicines?: CPPTMedicineInstruction[];
    implementation?: string;
    criticalValue?: string;
    formatType?: 'SOAP' | 'SBAR' | 'ADIME';
  }) => CPPT;
  addPharmacy: (data: Omit<PharmacyRecord, 'id'>) => PharmacyRecord;
  updatePharmacy: (id: string, updates: Partial<PharmacyRecord>) => void;
  addInformedConsent: (icData: { cpptId: string; action: string; risk: string; complication: string }) => InformedConsent;
  updateInformedConsent: (id: string, updates: Partial<InformedConsent>) => void;
  addCoding: (codData: {
    mrId: string;
    regId?: string;
    icd10Codes?: string[] | string;
    icd10Code?: string;
    icd10?: string[] | string;
    icd10Desc?: string[] | string;
    icd9cmCodes?: string[] | string;
    icd9cmCode?: string;
    icd9cm?: string[] | string;
    icd9cmDesc?: string[] | string;
    note?: string;
    date?: string;
    status?: 'Draft' | 'Locked';
    coderId?: string;
  }) => Coding;
  updateCoding: (codingId: string, updates: Partial<Coding>) => void;
  saveEncounterCoding: (data: {
    regId: string;
    mrId?: string;
    icd10: string[];
    icd10Desc?: string[];
    icd9cm?: string[];
    icd9cmDesc?: string[];
    note?: string;
    status?: 'Draft' | 'Locked';
    date?: string;
  }) => Coding;
  lockCoding: (codingId: string) => void;
  addClaim: (claimData: { codingId: string; groupCode: string; groupDesc: string; tariff: number }) => Claim;
  processPayment: (billingId: string) => void;
  addUser: (userData: { name: string; username: string; password?: string; roleId: any }) => { success: boolean; message?: string };
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => { success: boolean; message?: string };
  updateRolePermissions: (roleId: RoleId, newAccess: string[]) => void;
  addDokumenBerkas: (doc: Omit<DokumenBerkas, 'id'>) => DokumenBerkas;
  deleteDokumenBerkas: (id: string) => void;
  addAsuhanKeperawatan: (data: Omit<AsuhanKeperawatan, 'id'>) => AsuhanKeperawatan;
  updateAsuhanKeperawatan: (id: string, updates: Partial<AsuhanKeperawatan>) => void;
  addResumeMedis: (rmData: Partial<ResumeMedis>) => ResumeMedis;
  updateResumeMedis: (id: string, updates: Partial<ResumeMedis>) => void;
  finalizeResumeMedis: (id: string, doctorSignName?: string) => { success: boolean; message: string };
  syncDiagnosisWithVerification: (id: string) => void;
  autoPullResumeFromEncounter: (regId: string) => ResumeMedis;
  addPelepasanInformasi: (data: Omit<PelepasanInformasiRecord, 'id'>) => PelepasanInformasiRecord;
  updatePelepasanInformasi: (id: string, updates: Partial<PelepasanInformasiRecord>) => void;
  deletePelepasanInformasi: (id: string) => void;
  getPatient: (id: string) => Patient | undefined;
  getReg: (id: string) => Registration | undefined;
  getMR: (id: string) => MedicalRecord | undefined;
  getUser: (id: string) => User | undefined;
  getRole: (id: string) => Role | undefined;
  canEditPage: (pageId?: string) => boolean;

  // Master Data SIMRS (Superadmin R01)
  masterRuangan: MasterRuangan[];
  masterBed: MasterBed[];
  masterDokter: MasterDokter[];
  masterPoli: MasterPoli[];
  doctorPoliMappings: DoctorPoliMapping[];

  addMasterRuangan: (data: Omit<MasterRuangan, 'id' | 'createdAt' | 'updatedAt'>) => { success: boolean; message: string; data?: MasterRuangan };
  updateMasterRuangan: (id: string, updates: Partial<MasterRuangan>) => { success: boolean; message: string };
  deleteMasterRuangan: (id: string) => { success: boolean; message: string };
  toggleMasterRuanganStatus: (id: string) => void;

  addMasterBed: (data: Omit<MasterBed, 'id' | 'createdAt' | 'updatedAt'>) => { success: boolean; message: string; data?: MasterBed };
  updateMasterBed: (id: string, updates: Partial<MasterBed>) => { success: boolean; message: string };
  deleteMasterBed: (id: string) => { success: boolean; message: string };
  toggleMasterBedStatus: (id: string) => { success: boolean; message: string };

  addMasterDokter: (data: Omit<MasterDokter, 'id' | 'createdAt' | 'updatedAt'>) => { success: boolean; message: string; data?: MasterDokter };
  updateMasterDokter: (id: string, updates: Partial<MasterDokter>) => { success: boolean; message: string };
  deleteMasterDokter: (id: string) => { success: boolean; message: string };
  toggleMasterDokterStatus: (id: string) => void;

  addMasterPoli: (data: Omit<MasterPoli, 'id' | 'createdAt' | 'updatedAt'>) => { success: boolean; message: string; data?: MasterPoli };
  updateMasterPoli: (id: string, updates: Partial<MasterPoli>) => { success: boolean; message: string };
  deleteMasterPoli: (id: string) => { success: boolean; message: string };
  toggleMasterPoliStatus: (id: string) => { success: boolean; message: string };

  addDoctorPoliMapping: (data: Omit<DoctorPoliMapping, 'id' | 'createdAt' | 'updatedAt'>) => { success: boolean; message: string; data?: DoctorPoliMapping };
  updateDoctorPoliMapping: (id: string, updates: Partial<DoctorPoliMapping>) => { success: boolean; message: string };
  deleteDoctorPoliMapping: (id: string) => { success: boolean; message: string };
  toggleDoctorPoliMappingStatus: (id: string) => void;

  getDoctorsForPoli: (poliIdOrName: string) => MasterDokter[];

  // Multi-Tenant Classes & Roster (SIMRS Edukasi)
  classes: SimClass[];
  activeClassId: string;
  setActiveClassId: (id: string) => void;
  addClass: (cls: Omit<SimClass, 'createdAt'>) => { success: boolean; message?: string };
  importRoster: (classId: string, students: Array<{ nim: string; name: string; roleId?: RoleId; tempPassword?: string }>) => { success: boolean; count: number; duplicates?: number };
  toggleUserActive: (userId: string) => void;
  batchSetUsersActive: (userIds: string[], active: boolean) => void;
  resetClassSimulation: (classId: string) => void;
  createDosenUser: (dosenData: { name: string; username: string; password?: string; classId?: string; nidn?: string }) => { success: boolean; message?: string };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const genId = (prefix: string) => prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase();

const LOCAL_BASELINE_RESTORE_KEY = 'simrs_baseline_pre_superadmin_review_v1';

const ensureCleanLocalBaseline = () => {
  if (typeof window === 'undefined' || getBackendMode() !== 'local') return;
  try {
    if (localStorage.getItem(LOCAL_BASELINE_RESTORE_KEY) === '1') return;

    const keysToReset = [
      'simrs_users',
      'simrs_classes',
      'simrs_active_class_id',
      'simrs_roles',
      'simrs_patients',
      'simrs_registrations',
      'simrs_generalConsents',
      'simrs_medicalRecords',
      'simrs_cppt',
      'simrs_informedConsents',
      'simrs_coding',
      'simrs_claims',
      'simrs_billing',
      'simrs_pharmacy',
      'simrs_lab',
      'simrs_radiology',
      'simrs_beds',
      'simrs_auditTrail',
      'simrs_audit_trail',
      'simrs_dokumenBerkas',
      'simrs_asuhanKeperawatan',
      'simrs_resume_medis',
      'simrs_resumeMedisList',
      'simrs_master_ruangan',
      'simrs_master_bed',
      'simrs_master_dokter',
      'simrs_master_poli',
      'simrs_doctor_poli_mappings',
      'simrs_pelepasan_informasi',
    ];
    keysToReset.forEach(k => localStorage.removeItem(k));

    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key && (key.startsWith('sb-') || key.startsWith('simrs_supabase'))) {
        localStorage.removeItem(key);
      }
    }

    const rawUser = localStorage.getItem('simrs_current_user');
    if (rawUser) {
      try {
        const parsedUser = JSON.parse(rawUser);
        const cleanUser = INITIAL_USERS.find(
          u => u.id === parsedUser?.id || u.username === parsedUser?.username
        );
        if (cleanUser) {
          localStorage.setItem(
            'simrs_current_user',
            JSON.stringify({
              ...cleanUser,
              roleId: parsedUser.roleId || cleanUser.roleId,
            })
          );
        } else {
          localStorage.removeItem('simrs_current_user');
        }
      } catch {
        localStorage.removeItem('simrs_current_user');
      }
    }

    localStorage.setItem(LOCAL_BASELINE_RESTORE_KEY, '1');
  } catch {
    // Ignore storage access errors
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    if (getBackendMode() === 'server') return null;
    ensureCleanLocalBaseline();
    const saved = localStorage.getItem('simrs_current_user');
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });

  const [users, setUsers] = useSlice<User>('staff', () => {
    const saved = localStorage.getItem('simrs_users');
    if (saved) {
      try {
        const parsed: User[] = JSON.parse(saved);
        const existingIds = new Set(parsed.map(u => u.id));
        const missing = INITIAL_USERS.filter(u => !existingIds.has(u.id));
        return missing.length > 0 ? [...parsed, ...missing] : parsed;
      } catch (e) {
        return INITIAL_USERS;
      }
    }
    return INITIAL_USERS;
  });

  const [classes, setClasses] = useState<SimClass[]>(() => {
    const saved = localStorage.getItem('simrs_classes');
    if (saved) {
      try {
        const parsed: SimClass[] = JSON.parse(saved);
        if (parsed && parsed.length > 0) return parsed;
      } catch (e) {
        return INITIAL_CLASSES;
      }
    }
    return INITIAL_CLASSES;
  });

  const [activeClassId, setActiveClassIdState] = useState<string>(() => {
    return localStorage.getItem('simrs_active_class_id') || 'RMIK-2024-A';
  });

  useEffect(() => {
    if (getBackendMode() === 'local') localStorage.setItem('simrs_classes', JSON.stringify(classes));
  }, [classes]);

  const [roles, setRoles] = useState<Role[]>(() => {
    const saved = localStorage.getItem('simrs_roles');
    return saved ? JSON.parse(saved) : INITIAL_ROLES;
  });

  const [patients, setPatients] = useSlice<Patient>('patients', () => {
    const saved = localStorage.getItem('simrs_patients');
    if (saved) {
      try {
        const parsed: Patient[] = JSON.parse(saved);
        if (parsed.length > 0) {
          const sanitized = sanitizePatientList(parsed);
          localStorage.setItem('simrs_patients', JSON.stringify(sanitized));
          return sanitized;
        }
      } catch (e) {
        return sanitizePatientList(INITIAL_PATIENTS);
      }
    }
    return sanitizePatientList(INITIAL_PATIENTS);
  });

  const [registrations, setRegistrations] = useSlice<Registration>('registrations', () => {
    const saved = localStorage.getItem('simrs_registrations');
    return saved ? JSON.parse(saved) : INITIAL_REGISTRATIONS;
  });

  const [generalConsents, setGeneralConsents] = useSlice<GeneralConsent>('generalConsents', () => {
    const saved = localStorage.getItem('simrs_generalConsents');
    return saved ? JSON.parse(saved) : INITIAL_GENERAL_CONSENTS;
  });

  const [medicalRecords, setMedicalRecords] = useSlice<MedicalRecord>('medicalRecords', () => {
    const saved = localStorage.getItem('simrs_medicalRecords');
    const records = saved ? (() => {
      try { return JSON.parse(saved); } catch { return INITIAL_MEDICAL_RECORDS; }
    })() : INITIAL_MEDICAL_RECORDS;
    const sanitized = sanitizeMedicalRecords(records);
    localStorage.setItem('simrs_medicalRecords', JSON.stringify(sanitized));
    return sanitized;
  });

  const [cppt, setCppt] = useSlice<CPPT>('cppt', () => {
    const saved = localStorage.getItem('simrs_cppt');
    return saved ? JSON.parse(saved) : INITIAL_CPPT;
  });

  const [informedConsents, setInformedConsents] = useSlice<InformedConsent>('informedConsents', () => {
    const saved = localStorage.getItem('simrs_informedConsents');
    return saved ? JSON.parse(saved) : INITIAL_INFORMED_CONSENTS;
  });

  const [coding, setCoding] = useSlice<Coding>('coding', () => {
    const saved = localStorage.getItem('simrs_coding');
    return saved ? JSON.parse(saved) : INITIAL_CODING;
  });

  const [claims, setClaims] = useSlice<Claim>('claims', () => {
    const saved = localStorage.getItem('simrs_claims');
    return saved ? JSON.parse(saved) : INITIAL_CLAIMS;
  });

  const [billing, setBilling] = useSlice<Billing>('billing', () => {
    const saved = localStorage.getItem('simrs_billing');
    return saved ? JSON.parse(saved) : INITIAL_BILLING;
  });

  const [pharmacy, setPharmacy] = useState<PharmacyRecord[]>(() => {
    try {
      const saved = localStorage.getItem('simrs_pharmacy');
      return saved ? JSON.parse(saved) : INITIAL_PHARMACY;
    } catch {
      return INITIAL_PHARMACY;
    }
  });
  const [lab, setLab] = useState<LabRecord[]>(INITIAL_LAB);
  const [radiology, setRadiology] = useState<RadiologyRecord[]>(INITIAL_RADIOLOGY);
  const [beds, setBeds] = useSlice<Bed>('beds', () => {
    const saved = localStorage.getItem('simrs_beds');
    return saved ? JSON.parse(saved) : INITIAL_BEDS;
  });

  const [auditTrail, setAuditTrail] = useState<AuditEntry[]>(() => {
    const saved = localStorage.getItem('simrs_auditTrail');
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_TRAIL;
  });

  const [dokumenBerkas, setDokumenBerkas] = useSlice<DokumenBerkas>('dokumenBerkas', () => {
    const saved = localStorage.getItem('simrs_dokumenBerkas');
    return saved ? JSON.parse(saved) : INITIAL_DOKUMEN_BERKAS;
  });

  const [asuhanKeperawatan, setAsuhanKeperawatan] = useSlice<AsuhanKeperawatan>('asuhanKeperawatan', () => {
    const saved = localStorage.getItem('simrs_asuhanKeperawatan');
    return saved ? JSON.parse(saved) : [];
  });

  const [resumeMedisList, setResumeMedisList] = useSlice<ResumeMedis>('resumeMedisList', () => {
    const saved = localStorage.getItem('simrs_resume_medis');
    return saved ? JSON.parse(saved) : INITIAL_RESUME_MEDIS;
  });

  const [pelepasanInformasi, setPelepasanInformasi] = useSlice<PelepasanInformasiRecord>('pelepasanInformasi', () => {
    const saved = localStorage.getItem('simrs_pelepasan_informasi');
    const parsed = saved ? JSON.parse(saved) : INITIAL_PELEPASAN_INFORMASI;
    return applyAutoRejectExpiredPelepasan(parsed).updated;
  });

  // MASTER DATA SIMRS (SUPERADMIN R01)
  const [masterRuangan, setMasterRuangan] = useSlice<MasterRuangan>('masterRuangan', () => {
    const saved = localStorage.getItem('simrs_master_ruangan');
    return saved ? JSON.parse(saved) : INITIAL_MASTER_RUANGAN;
  });

  const [masterBed, setMasterBed] = useSlice<MasterBed>('masterBed', () => {
    const saved = localStorage.getItem('simrs_master_bed');
    return saved ? JSON.parse(saved) : INITIAL_MASTER_BEDS;
  });

  const [masterDokter, setMasterDokter] = useSlice<MasterDokter>('masterDokter', () => {
    const saved = localStorage.getItem('simrs_master_dokter');
    return saved ? JSON.parse(saved) : INITIAL_MASTER_DOKTER;
  });

  const [masterPoli, setMasterPoli] = useSlice<MasterPoli>('masterPoli', () => {
    const saved = localStorage.getItem('simrs_master_poli');
    return saved ? JSON.parse(saved) : INITIAL_MASTER_POLI;
  });

  const [doctorPoliMappings, setDoctorPoliMappings] = useSlice<DoctorPoliMapping>('doctorPoliMappings', () => {
    const saved = localStorage.getItem('simrs_doctor_poli_mappings');
    return saved ? JSON.parse(saved) : INITIAL_DOCTOR_POLI_MAPPINGS;
  });

  const [activePage, setActivePage] = useState<string>('dashboard');
  const [params, setParams] = useState<any>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const backendMode = getBackendMode();
  const sb = useServerSession({
    setUser, setRoles, setAuditTrail,
    onExit: () => setActivePage('dashboard'),
  });
  const exposedUsers = useMemo(
    () => (backendMode === 'server' ? mergeStaffAndMembers(users, sb.members) : users),
    [backendMode, users, sb.members],
  );

  // Persistence effects (persisted list slices are written by useSlice)
  useEffect(() => { if (backendMode === 'local') localStorage.setItem('simrs_roles', JSON.stringify(roles)); }, [backendMode, roles]);
  useEffect(() => { if (backendMode === 'local') localStorage.setItem('simrs_auditTrail', JSON.stringify(auditTrail)); }, [backendMode, auditTrail]);
  useEffect(() => {
    try {
      localStorage.setItem('simrs_pharmacy', JSON.stringify(pharmacy));
    } catch {
      /* ignore storage quota error */
    }
  }, [pharmacy]);
  useEffect(() => {
    if (backendMode !== 'local') return;
    if (user) localStorage.setItem('simrs_current_user', JSON.stringify(user));
    else localStorage.removeItem('simrs_current_user');
  }, [backendMode, user]);

  // Auto-reject Pelepasan Informasi yang melewati batas waktu 7x24 jam (168 jam)
  useEffect(() => {
    const runSweep = () => {
      setPelepasanInformasi(prev => {
        const { updated, expiredCount } = applyAutoRejectExpiredPelepasan(prev);
        return expiredCount > 0 ? updated : prev;
      });
    };
    runSweep();
    const timer = setInterval(runSweep, 60 * 1000);
    return () => clearInterval(timer);
  }, [setPelepasanInformasi]);

  const audit = (
    action: AuditEntry['action'],
    entity: string,
    entityId: string,
    details?: { field_name?: string; old_value?: any; new_value?: any }
  ) => {
    if (backendMode === 'server') {
      // CREATE/UPDATE/DELETE are written by database triggers; LOGIN/LOGOUT by session RPCs.
      if (action === 'NAVIGATE') logNavigate(entityId);
      return;
    }
    const newEntry: AuditEntry = {
      id: genId('AT'),
      timestamp: new Date().toISOString(),
      userId: user?.id || 'SYSTEM',
      userName: user?.name || 'System',
      action,
      entity,
      entityId,
      field_name: details?.field_name || null,
      old_value: details?.old_value !== undefined ? String(details.old_value) : null,
      new_value: details?.new_value !== undefined ? String(details.new_value) : null,
      ip: '192.168.1.' + Math.floor(Math.random() * 255),
      device: navigator.userAgent.substring(0, 80),
      module: activePage,
      classId: activeClassId
    };
    // Strictly append-only: prepends to immutable audit trail
    setAuditTrail(prev => {
      const updated = [newEntry, ...prev.slice(0, 999)];
      localStorage.setItem('simrs_audit_trail', JSON.stringify(updated));
      return updated;
    });
  };

  const logAudit = (entry: { action: AuditEntry['action']; entity: string; entityId: string; field_name?: string; old_value?: any; new_value?: any }) => {
    audit(entry.action, entry.entity, entry.entityId, { field_name: entry.field_name, old_value: entry.old_value, new_value: entry.new_value });
  };

  const setActiveClassId = (id: string) => {
    setActiveClassIdState(id);
    localStorage.setItem('simrs_active_class_id', id);
    audit('NAVIGATE', 'SimClass', id, { field_name: 'activeClassId', new_value: id });
  };

  const addClass = (cls: Omit<SimClass, 'createdAt'>) => {
    if (backendMode === 'server') return { success: false, message: 'Dalam mode database, kelola kelas dan roster melalui tab Kelas & Roster.' };
    const cleanId = cls.id.trim().toUpperCase();
    if (classes.some(c => c.id.toUpperCase() === cleanId)) {
      return { success: false, message: `Kode Kelas "${cleanId}" sudah digunakan.` };
    }
    const newCls: SimClass = {
      ...cls,
      id: cleanId,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setClasses(prev => [...prev, newCls]);
    audit('CREATE', 'SimClass', newCls.id, { field_name: 'name', new_value: newCls.name });
    return { success: true };
  };

  const importRoster = (classId: string, students: Array<{ nim: string; name: string; roleId?: RoleId; tempPassword?: string }>) => {
    if (backendMode === 'server') { notifyInfo('Dalam mode database, kelola kelas dan roster melalui tab Kelas & Roster.'); return { success: false, count: 0 }; }
    let count = 0;
    let duplicates = 0;
    setUsers(prev => {
      const existingUsernames = new Set(prev.map(u => u.username.toLowerCase()));
      const newUsers: User[] = [];

      students.forEach(st => {
        const cleanNim = st.nim.trim();
        const cleanName = st.name.trim();
        if (!cleanNim || !cleanName) return;

        if (existingUsernames.has(cleanNim.toLowerCase())) {
          duplicates++;
          return;
        }

        const tempPass = st.tempPassword || ('ueu' + cleanNim.slice(-4));
        const newUser: User = {
          id: 'U_' + cleanNim,
          username: cleanNim,
          password: tempPass,
          tempPassword: tempPass,
          name: cleanName,
          roleId: st.roleId || 'R04', // default R04 Mahasiswa (All Modul)
          classId: classId,
          nim: cleanNim,
          active: true,
          isFirstLogin: true
        };
        newUsers.push(newUser);
        existingUsernames.add(cleanNim.toLowerCase());
        count++;
      });

      return [...prev, ...newUsers];
    });

    audit('CREATE', 'RosterImport', classId, {
      field_name: 'roster_import',
      new_value: `${count} mahasiswa diimpor ke kelas ${classId}`
    });

    return { success: true, count, duplicates };
  };

  const toggleUserActive = (userId: string) => {
    if (backendMode === 'server') { notifyInfo('Dalam mode database, kelola kelas dan roster melalui tab Kelas & Roster.'); return; }
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const newActive = !u.active;
        audit('UPDATE', 'User', userId, {
          field_name: 'active',
          old_value: String(u.active),
          new_value: String(newActive)
        });
        return { ...u, active: newActive };
      }
      return u;
    }));
  };

  const batchSetUsersActive = (userIds: string[], active: boolean) => {
    if (backendMode === 'server') { notifyInfo('Dalam mode database, kelola kelas dan roster melalui tab Kelas & Roster.'); return; }
    const idSet = new Set(userIds);
    setUsers(prev => prev.map(u => {
      if (idSet.has(u.id)) {
        return { ...u, active };
      }
      return u;
    }));
    audit('UPDATE', 'UserBatch', activeClassId, {
      field_name: 'batch_active',
      new_value: `${userIds.length} mahasiswa diset active=${active}`
    });
  };

  const resetClassSimulation = (classId: string) => {
    if (backendMode === 'server') {
      sb.resetActiveClass().then(r => { if (!r.success) notifyInfo(r.error || 'Reset kelas gagal.'); }).catch(notifySaveError);
      return;
    }
    setPatients(INITIAL_PATIENTS);
    setRegistrations(INITIAL_REGISTRATIONS);
    setGeneralConsents(INITIAL_GENERAL_CONSENTS);
    setMedicalRecords(INITIAL_MEDICAL_RECORDS);
    setCppt(INITIAL_CPPT);
    setInformedConsents(INITIAL_INFORMED_CONSENTS);
    setCoding(INITIAL_CODING);
    setClaims(INITIAL_CLAIMS);
    setBilling(INITIAL_BILLING);
    setPharmacy(INITIAL_PHARMACY);
    setLab(INITIAL_LAB);
    setRadiology(INITIAL_RADIOLOGY);
    setBeds(INITIAL_BEDS);
    setResumeMedisList(INITIAL_RESUME_MEDIS);
    setPelepasanInformasi(INITIAL_PELEPASAN_INFORMASI);

    localStorage.setItem('simrs_patients', JSON.stringify(INITIAL_PATIENTS));
    localStorage.setItem('simrs_registrations', JSON.stringify(INITIAL_REGISTRATIONS));
    localStorage.setItem('simrs_generalConsents', JSON.stringify(INITIAL_GENERAL_CONSENTS));
    localStorage.setItem('simrs_medicalRecords', JSON.stringify(INITIAL_MEDICAL_RECORDS));
    localStorage.setItem('simrs_cppt', JSON.stringify(INITIAL_CPPT));
    localStorage.setItem('simrs_informedConsents', JSON.stringify(INITIAL_INFORMED_CONSENTS));
    localStorage.setItem('simrs_coding', JSON.stringify(INITIAL_CODING));
    localStorage.setItem('simrs_claims', JSON.stringify(INITIAL_CLAIMS));
    localStorage.setItem('simrs_billing', JSON.stringify(INITIAL_BILLING));
    localStorage.setItem('simrs_pharmacy', JSON.stringify(INITIAL_PHARMACY));
    localStorage.setItem('simrs_lab', JSON.stringify(INITIAL_LAB));
    localStorage.setItem('simrs_radiology', JSON.stringify(INITIAL_RADIOLOGY));
    localStorage.setItem('simrs_beds', JSON.stringify(INITIAL_BEDS));
    localStorage.setItem('simrs_resumeMedisList', JSON.stringify(INITIAL_RESUME_MEDIS));
    localStorage.setItem('simrs_pelepasan_informasi', JSON.stringify(INITIAL_PELEPASAN_INFORMASI));

    audit('UPDATE', 'SimClass', classId, {
      field_name: 'reset_simulation',
      new_value: `Simulasi data kelas ${classId} telah di-reset ke benchmark awal oleh ${user?.name || 'Dosen'}`
    });
  };

  const createDosenUser = (dosenData: { name: string; username: string; password?: string; classId?: string; nidn?: string }) => {
    if (backendMode === 'server') return { success: false, message: 'Dalam mode database, kelola kelas dan roster melalui tab Kelas & Roster.' };
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang berwenang membuat akun Dosen.' };
    }
    const cleanU = dosenData.username.trim().toLowerCase();
    if (users.some(u => u.username.toLowerCase() === cleanU)) {
      return { success: false, message: 'Username sudah digunakan oleh akun lain.' };
    }
    const newDosen: User = {
      id: genId('U_DSN'),
      username: cleanU,
      password: dosenData.password || 'dosen123',
      tempPassword: dosenData.password || 'dosen123',
      name: dosenData.name.trim(),
      roleId: 'R03', // Dosen
      classId: dosenData.classId || activeClassId,
      active: true
    };
    setUsers(prev => [...prev, newDosen]);
    audit('CREATE', 'User', newDosen.id, {
      field_name: 'create_dosen',
      new_value: `Akun Dosen ${newDosen.name} (${newDosen.username}) dibuat untuk kelas ${newDosen.classId}`
    });
    return { success: true };
  };

  const toggleSidebar = () => setSidebarCollapsed(prev => !prev);

  const loginLocal = (u: string, p: string, selectedRoleId?: RoleId, selectedClassId?: string) => {
    const cleanU = u.trim();
    const cleanP = p.trim();

    // 1. Search exact user match
    let found = users.find(x => x.username.toLowerCase() === cleanU.toLowerCase() && x.password === cleanP);

    // 2. Fallback search by username
    if (!found) {
      found = users.find(x => x.username.toLowerCase() === cleanU.toLowerCase());
    }

    // 3. Fallback auto-provision for student NIM (e.g. 20240306044) or custom username
    if (!found && cleanU.length > 0) {
      const isNim = /^\d+$/.test(cleanU);
      const assignedRole = selectedRoleId || 'R04';
      const targetClass = selectedClassId || activeClassId;
      const newStudentUser: User = {
        id: 'U_' + cleanU,
        username: cleanU,
        password: cleanP || 'mhs123',
        tempPassword: cleanP || 'mhs123',
        name: isNim ? `Mahasiswa RMIK (${cleanU})` : cleanU,
        roleId: assignedRole,
        classId: targetClass,
        nim: isNim ? cleanU : undefined,
        active: true
      };
      setUsers(prev => [...prev, newStudentUser]);
      found = newStudentUser;
    }

    if (!found) {
      return { success: false, error: 'Username/NIM atau password salah.' };
    }

    // Protection: Inactive user cannot log in
    if (!found.active) {
      return {
        success: false,
        error: 'Akun Anda berstatus NON-AKTIF. Silakan hubungi Dosen Pengampu atau Administrator untuk aktivasi.'
      };
    }

    // Protection: Students cannot self-promote to Admin (R01) or Dosen (R03)
    const isBaseStudent = found.roleId !== 'R01' && found.roleId !== 'R03';
    if (isBaseStudent && (selectedRoleId === 'R01' || selectedRoleId === 'R03')) {
      return {
        success: false,
        error: 'Akses Ditolak: Mahasiswa tidak memiliki wewenang untuk masuk sebagai Admin atau Dosen!'
      };
    }

    const effectiveClass = selectedClassId || found.classId || activeClassId;
    setActiveClassIdState(effectiveClass);
    localStorage.setItem('simrs_active_class_id', effectiveClass);

    // Assign selected role for active session (R04 stays "all modules", or practice role)
    const sessionUser: User = {
      ...found,
      roleId: selectedRoleId || found.roleId,
      classId: effectiveClass
    };

    setUser(sessionUser);
    localStorage.setItem('simrs_current_user', JSON.stringify(sessionUser));
    audit('LOGIN', 'User', sessionUser.id, {
      field_name: 'roleId',
      new_value: `${sessionUser.roleId} (Kelas: ${effectiveClass})`
    });
    return { success: true };
  };

  const login = async (u: string, p: string, selectedRoleId?: RoleId, selectedClassId?: string) => {
    if (backendMode === 'server') return sb.login(u, p, selectedRoleId ?? 'R04');
    return loginLocal(u, p, selectedRoleId, selectedClassId);
  };

  const logoutLocal = () => {
    if (user) {
      audit('LOGOUT', 'User', user.id, { field_name: 'status', old_value: 'online', new_value: 'offline' });
    }
    setUser(null);
    setActivePage('dashboard');
  };

  const logout = () => {
    if (backendMode === 'server') { sb.logout().catch(notifySaveError); return; }
    logoutLocal();
  };

  const navigate = (page: string, newParams?: any) => {
    setActivePage(page);
    setParams(newParams || null);
    audit('NAVIGATE', 'Page', page);
  };

  const getPatient = (id: string) => patients.find(p => p.id === id);
  const getReg = (id: string) => registrations.find(r => r.id === id);
  const getMR = (id: string) => medicalRecords.find(m => m.id === id);
  const getUser = (id: string) => {
    const found = exposedUsers.find(u => u.id === id || u.name === id);
    if (found) return found;
    for (const p of MASTER_POLIKLINIK) {
      const doc = p.doctors.find(d => d.id === id || d.name === id);
      if (doc) {
        return {
          id: doc.id,
          username: doc.id.toLowerCase(),
          name: doc.name,
          roleId: 'R05' as RoleId,
          active: true
        };
      }
    }
    return undefined;
  };
  const getRole = (id: string) => roles.find(r => r.id === id) || INITIAL_ROLES.find(r => r.id === id);

  const generateNoRM = (): string => {
    let maxNum = 0;
    patients.forEach(p => {
      if (!p.noRM) return;
      const digitsOnly = p.noRM.replace(/\D/g, '');
      if (digitsOnly.length > 0) {
        // Exclude legacy 2024 / 24 numbers from maximum calculation
        if (digitsOnly.startsWith('2024') || digitsOnly.startsWith('24') || p.noRM.includes('2024')) return;
        const num = parseInt(digitsOnly, 10);
        if (!isNaN(num) && num > maxNum && num < 100000) {
          maxNum = num;
        }
      }
    });

    const nextNum = maxNum > 0 ? maxNum + 1 : (patients.length + 1);
    return String(nextNum).padStart(6, '0');
  };

  const addPatient = (patientData: Omit<Patient, 'id'>) => {
    let cleanNoRM = patientData.noRM ? patientData.noRM.replace(/\D/g, '') : '';
    if (!cleanNoRM || cleanNoRM.startsWith('2024') || cleanNoRM.startsWith('24') || cleanNoRM.length > 6) {
      cleanNoRM = generateNoRM();
    } else {
      cleanNoRM = cleanNoRM.padStart(6, '0');
    }
    let rawName = (patientData.name || '').trim();
    rawName = rawName.replace(/^(tn\.|ny\.|nn\.|sdr\.|sdri\.|an\.|bpk\.|ibu\.|dr\.|dra\.|drs\.|h\.|hj\.|tuan|nyonya|nona|saudara|saudari|anak|bapak|ibu)\s+/i, '');
    const cleanName = rawName.toUpperCase().trim();
    const newPatient: Patient = {
      ...patientData,
      name: cleanName,
      noRM: cleanNoRM,
      id: genId('P')
    };
    setPatients(prev => {
      const updated = [...prev, newPatient];
      return updated.sort((a, b) => {
        const nA = parseInt(a.noRM.replace(/\D/g, '') || '0', 10);
        const nB = parseInt(b.noRM.replace(/\D/g, '') || '0', 10);
        return nA - nB;
      });
    });
    audit('CREATE', 'Pasien', newPatient.id, { field_name: 'name', new_value: newPatient.name });
    return newPatient;
  };

  const updatePatient = (patientId: string, updates: Partial<Patient>) => {
    let oldName = '';
    const normalizedUpdates = updates.name 
      ? { 
          ...updates, 
          name: updates.name.replace(/^(tn\.|ny\.|nn\.|sdr\.|sdri\.|an\.|bpk\.|ibu\.|dr\.|dra\.|drs\.|h\.|hj\.|tuan|nyonya|nona|saudara|saudari|anak|bapak|ibu)\s+/i, '').toUpperCase().trim() 
        } 
      : updates;

    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        oldName = p.name;
        audit('UPDATE', 'Pasien', patientId, { 
          field_name: normalizedUpdates.name && normalizedUpdates.name !== p.name ? 'name' : 'patient_identity_update', 
          old_value: p.name,
          new_value: JSON.stringify(normalizedUpdates) 
        });
        return { ...p, ...normalizedUpdates };
      }
      return p;
    }));

    if (normalizedUpdates.name && oldName && normalizedUpdates.name !== oldName) {
      setGeneralConsents(prev => prev.map(gc => {
        const reg = registrations.find(r => r.id === gc.regId);
        if (reg?.patientId === patientId && (gc.patientSign === oldName || gc.patientSign === 'Pasien / Wali')) {
          return { ...gc, patientSign: normalizedUpdates.name };
        }
        return gc;
      }));
    }
  };

  const addRegistration = (regData: { patientId: string; type: Registration['type']; poli: string; dpjp: string; sepNo?: string; room?: string; bedId?: string; naikKelas?: { isNaik: boolean; dari?: string; ke?: string } }) => {
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.');
    const newReg: Registration = {
      id: genId('REG'),
      patientId: regData.patientId,
      date: today,
      registrationTime: nowTime,
      type: regData.type,
      poli: regData.poli,
      dpjp: regData.dpjp,
      status: 'Siap Diperiksa',
      examinationStatus: 'Siap Diperiksa',
      sepNo: regData.sepNo || '-',
      room: regData.room || null,
      bedId: regData.bedId,
      naikKelas: regData.naikKelas
    };

    setRegistrations(prev => [newReg, ...prev]);

    // Update bed if room or bedId assigned (auto-decrement available beds)
    if (regData.bedId) {
      setBeds(prev => prev.map(b => b.id === regData.bedId ? { ...b, status: 'Occupied', patientId: regData.patientId } : b));
    } else if (regData.room) {
      setBeds(prev => prev.map(b => {
        if (b.id === regData.room || regData.room?.includes(b.id) || (b.roomName && regData.room?.includes(b.roomName) && regData.room?.includes(b.bedNumber || ''))) {
          return { ...b, status: 'Occupied', patientId: regData.patientId };
        }
        return b;
      }));
    }

    // Business Rule: Auto General Consent on registration
    const p = getPatient(regData.patientId);
    const newGC: GeneralConsent = {
      id: genId('GC'),
      regId: newReg.id,
      date: today,
      patientSign: p?.name || 'Pasien',
      witnessSign: user?.name || 'Petugas Pendaftaran',
      status: 'Signed'
    };
    setGeneralConsents(prev => [newGC, ...prev]);

    audit('CREATE', 'Pendaftaran', newReg.id, { field_name: 'type', new_value: newReg.type });
    audit('CREATE', 'GeneralConsent', newGC.id, { field_name: 'status', new_value: 'Signed' });

    return newReg;
  };

  const cancelRegistration = (regId: string, reason?: string) => {
    setRegistrations(prev => prev.map(r => {
      if (r.id === regId) {
        audit('UPDATE', 'Registration', regId, { field_name: 'status', old_value: r.status, new_value: 'Batal' });
        // Release bed if occupied
        if (r.room || r.patientId) {
          setBeds(bedsPrev => bedsPrev.map(b => b.patientId === r.patientId ? { ...b, status: 'Available', patientId: null } : b));
        }
        return { ...r, status: 'Batal' };
      }
      return r;
    }));
  };

  const updateRegistration = (regId: string, updates: Partial<Registration>) => {
    setRegistrations(prev => prev.map(r => {
      if (r.id === regId) {
        // Release bed when discharged
        if (updates.status === 'Selesai' && r.status === 'Dirawat') {
          setBeds(bedsPrev => bedsPrev.map(b => b.patientId === r.patientId ? { ...b, status: 'Available', patientId: null } : b));
        }
        audit('UPDATE', 'Registration', regId, { field_name: 'details', new_value: JSON.stringify(updates) });
        return { ...r, ...updates };
      }
      return r;
    }));
  };

  const updateBed = (bedId: string, updates: Partial<Bed>) => {
    setBeds(prev => prev.map(b => b.id === bedId ? { ...b, ...updates } : b));
  };

  const addGeneralConsent = (gcData: Omit<GeneralConsent, 'id'>) => {
    const gc: GeneralConsent = { ...gcData, id: genId('GC') };
    setGeneralConsents(prev => [gc, ...prev]);
    audit('CREATE', 'GeneralConsent', gc.id, { field_name: 'status', new_value: gc.status });
    return gc;
  };

  const updateGeneralConsent = (id: string, updates: Partial<GeneralConsent>) => {
    setGeneralConsents(prev => prev.map(gc => gc.id === id ? { ...gc, ...updates, updatedAt: new Date().toISOString() } : gc));
    audit('UPDATE', 'GeneralConsent', id, { field_name: 'TandaTanganElektronik', new_value: updates.patientSign || 'TTD Digital Diperbarui' });
  };

  const addMedicalRecord = (mrData: any) => {
    const r = getReg(mrData.regId);
    const p = r ? getPatient(r.patientId) : undefined;
    const icd = mrData.diagnosisCode ? INITIAL_ICD10.find(i => i.code === mrData.diagnosisCode) : null;

    const mr: MedicalRecord = {
      id: mrData.id || genId('MR'),
      regId: mrData.regId,
      noRM: mrData.noRM || (p?.noRM ? p.noRM.replace(/\D/g, '').padStart(6, '0') : '000000'),
      anamnesis: mrData.anamnesis,
      physicalExam: mrData.physicalExam,
      diagnosis: mrData.diagnosis || (icd ? `${icd.code} - ${icd.desc}` : '-'),
      plan: mrData.plan || '',
      nurseNotes: mrData.nurseNotes || '',
      diagnosisStatus: mrData.diagnosisStatus || (icd ? 'Verified' : 'Pending'),
      doctorId: mrData.doctorId || user?.id || 'U002',
      doctorName: mrData.doctorName || '',
      doctorSignature: mrData.doctorSignature || '',
      nurseId: mrData.nurseId || '',
      nurseName: mrData.nurseName || '',
      nurseSignature: mrData.nurseSignature || '',
      date: mrData.date || new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString()
    };

    setMedicalRecords(prev => [mr, ...prev]);
    audit('CREATE', 'RekamMedis', mr.id, { field_name: 'diagnosis', new_value: mr.diagnosis });

    // Auto create initial billing for consultation
    const newBilling: Billing = {
      id: genId('BIL'),
      regId: mrData.regId,
      services: [
        { name: 'Konsultasi Dokter Spesialis', qty: 1, price: 150000 },
        { name: 'Pemeriksaan Fisik & TTV', qty: 1, price: 35000 }
      ],
      total: 185000,
      paid: 0,
      status: 'Unpaid'
    };
    setBilling(prev => [newBilling, ...prev]);

    return mr;
  };

  const updateMedicalRecord = (mrId: string, updates: Partial<MedicalRecord>) => {
    setMedicalRecords(prev => prev.map(m => m.id === mrId ? { ...m, ...updates, updatedAt: new Date().toISOString() } : m));
    audit('UPDATE', 'RekamMedis', mrId, { field_name: 'SOAP', new_value: 'Pemeriksaan Medis & TTD diperbarui' });
  };

  const addCPPT = (cpptData: {
    mrId: string;
    regId?: string;
    date: string;
    time: string;
    subjective: string;
    objective: string;
    assessment: string;
    plan: string;
    profession?: string;
    staffName?: string;
    unit?: string;
    verified?: boolean;
    vitalSigns?: CPPT['vitalSigns'];
    instructionPPA?: string;
    medicines?: CPPTMedicineInstruction[];
    implementation?: string;
    criticalValue?: string;
    formatType?: 'SOAP' | 'SBAR' | 'ADIME';
  }) => {
    const defaultProf = user?.roleId === 'R05' ? 'Dokter' : user?.roleId === 'R06' ? 'Perawat' : 'Tenaga Kesehatan';
    const linkedMr = getMR(cpptData.mrId);
    const newCPPT: CPPT = {
      id: genId('CPPT'),
      mrId: cpptData.mrId,
      regId: cpptData.regId || linkedMr?.regId,
      date: cpptData.date,
      time: cpptData.time,
      subjective: cpptData.subjective,
      objective: cpptData.objective,
      assessment: cpptData.assessment,
      plan: cpptData.plan,
      doctorId: user?.id || 'U002',
      nurseId: null,
      profession: cpptData.profession || defaultProf,
      staffName: cpptData.staffName || user?.name || 'Petugas Medis',
      unit: cpptData.unit || 'Poliklinik / Rawat Inap',
      verified: cpptData.verified ?? true,
      vitalSigns: cpptData.vitalSigns,
      instructionPPA: cpptData.instructionPPA,
      medicines: cpptData.medicines,
      implementation: cpptData.implementation,
      criticalValue: cpptData.criticalValue,
      formatType: cpptData.formatType,
    };
    setCppt(prev => [newCPPT, ...prev]);
    audit('CREATE', 'CPPT', newCPPT.id, { field_name: 'assessment', new_value: cpptData.assessment });
    return newCPPT;
  };

  const addPharmacy = (data: Omit<PharmacyRecord, 'id'>): PharmacyRecord => {
    const newRecord: PharmacyRecord = {
      ...data,
      id: genId('RESEP'),
    };
    setPharmacy(prev => [newRecord, ...prev]);
    audit('CREATE', 'Farmasi', newRecord.id, {
      field_name: 'regId',
      new_value: `${newRecord.regId} (${newRecord.items.length} obat)`,
    });
    return newRecord;
  };

  const updatePharmacy = (id: string, updates: Partial<PharmacyRecord>) => {
    setPharmacy(prev => prev.map(item => (item.id === id ? { ...item, ...updates } : item)));
    audit('UPDATE', 'Farmasi', id, {
      field_name: 'status',
      new_value: updates.status || 'Diperbarui',
    });
  };

  const addInformedConsent = (icData: { cpptId: string; action: string; risk: string; complication: string }) => {
    const ic: InformedConsent = {
      id: genId('IC'),
      cpptId: icData.cpptId,
      action: icData.action,
      risk: icData.risk,
      complication: icData.complication,
      doctorId: user?.id || 'U002',
      date: new Date().toISOString().split('T')[0],
      status: 'Approved'
    };
    setInformedConsents(prev => [ic, ...prev]);
    audit('CREATE', 'InformedConsent', ic.id, { field_name: 'action', new_value: icData.action });
    return ic;
  };

  const updateInformedConsent = (id: string, updates: Partial<InformedConsent>) => {
    setInformedConsents(prev => prev.map(ic => ic.id === id ? { ...ic, ...updates, updatedAt: new Date().toISOString() } : ic));
    audit('UPDATE', 'InformedConsent', id, { field_name: 'TandaTanganElektronik', new_value: updates.action || 'TTD Informed Consent Diperbarui' });
  };

  const addCoding = (codData: {
    mrId: string;
    regId?: string;
    icd10Codes?: string[] | string;
    icd10Code?: string;
    icd10?: string[] | string;
    icd10Desc?: string[] | string;
    icd9cmCodes?: string[] | string;
    icd9cmCode?: string;
    icd9cm?: string[] | string;
    icd9cmDesc?: string[] | string;
    note?: string;
    date?: string;
    status?: 'Draft' | 'Locked';
    coderId?: string;
  }) => {
    const mr = getMR(codData.mrId);
    const r = mr ? getReg(mr.regId) : undefined;
    const finalRegId = codData.regId || r?.id;

    let rawIcd10: string[] = [];
    if (Array.isArray(codData.icd10)) rawIcd10 = codData.icd10;
    else if (Array.isArray(codData.icd10Codes)) rawIcd10 = codData.icd10Codes;
    else if (typeof codData.icd10Codes === 'string' && codData.icd10Codes.trim()) rawIcd10 = [codData.icd10Codes];
    else if (codData.icd10Code) rawIcd10 = [codData.icd10Code];

    let rawIcd9: string[] = [];
    if (Array.isArray(codData.icd9cm)) rawIcd9 = codData.icd9cm;
    else if (Array.isArray(codData.icd9cmCodes)) rawIcd9 = codData.icd9cmCodes;
    else if (typeof codData.icd9cmCodes === 'string' && codData.icd9cmCodes.trim()) rawIcd9 = [codData.icd9cmCodes];
    else if (codData.icd9cmCode) rawIcd9 = [codData.icd9cmCode];

    let icd10Desc: string[] = [];
    if (Array.isArray(codData.icd10Desc)) {
      icd10Desc = codData.icd10Desc;
    } else {
      icd10Desc = rawIcd10.map(code => {
        const found = EXTENDED_ICD10.find(i => i.code === code) || INITIAL_ICD10.find(i => i.code === code);
        return found ? found.desc : code;
      });
    }

    let icd9cmDesc: string[] = [];
    if (Array.isArray(codData.icd9cmDesc)) {
      icd9cmDesc = codData.icd9cmDesc;
    } else {
      icd9cmDesc = rawIcd9.map(code => {
        const found = EXTENDED_ICD9CM.find(i => i.code === code) || INITIAL_ICD9CM.find(i => i.code === code);
        return found ? found.desc : code;
      });
    }

    const newCod: Coding = {
      id: genId('COD'),
      mrId: codData.mrId,
      regId: finalRegId,
      icd10: rawIcd10.length > 0 ? rawIcd10 : ['-'],
      icd10Desc: icd10Desc.length > 0 ? icd10Desc : ['-'],
      icd9cm: rawIcd9.length > 0 ? rawIcd9 : [],
      icd9cmDesc: icd9cmDesc.length > 0 ? icd9cmDesc : [],
      coderId: codData.coderId || user?.id || 'U006',
      date: codData.date || new Date().toISOString().split('T')[0],
      status: codData.status || 'Draft',
      note: codData.note
    };

    setCoding(prev => [newCod, ...prev]);
    audit('CREATE', 'Coding', newCod.id, { field_name: 'status', new_value: newCod.status });
    return newCod;
  };

  const updateCoding = (codingId: string, updates: Partial<Coding>) => {
    setCoding(prev => prev.map(c => {
      if (c.id === codingId) {
        const updated = { ...c, ...updates };
        audit('UPDATE', 'Coding', codingId, { field_name: 'status', old_value: c.status, new_value: updated.status });
        return updated;
      }
      return c;
    }));
  };

  /**
   * Pengelolaan Riwayat Pengkodean (Per-Kunjungan / Per-Encounter ID):
   * Setiap transaksi pengkodean terikat pada ID Kunjungan (Encounter ID).
   * Sistem DILARANG MENIMPA (overwritten) atau MENGHAPUS riwayat pengkodean dari
   * kunjungan-kunjungan pasien sebelumnya saat pengkodean kunjungan baru disimpan.
   */
  const saveEncounterCoding = (data: {
    regId: string;
    mrId?: string;
    icd10: string[];
    icd10Desc?: string[];
    icd9cm?: string[];
    icd9cmDesc?: string[];
    note?: string;
    status?: 'Draft' | 'Locked';
    date?: string;
  }): Coding => {
    // Cari apakah sudah ada record koding KHUSUS untuk Encounter ID ini
    const existing = coding.find(c => c.regId === data.regId);

    const resolvedIcd10Desc = data.icd10Desc && data.icd10Desc.length === data.icd10.length
      ? data.icd10Desc
      : data.icd10.map(code => {
          const found = EXTENDED_ICD10.find(i => i.code === code) || INITIAL_ICD10.find(i => i.code === code);
          return found ? found.desc : code;
        });

    const safeIcd9 = data.icd9cm || [];
    const resolvedIcd9Desc = data.icd9cmDesc && data.icd9cmDesc.length === safeIcd9.length
      ? data.icd9cmDesc
      : safeIcd9.map(code => {
          const found = EXTENDED_ICD9CM.find(i => i.code === code) || INITIAL_ICD9CM.find(i => i.code === code);
          return found ? found.desc : code;
        });

    if (existing) {
      // HANYA perbarui record milik Encounter ID ini saja! Riwayat kunjungan lain tetap aman.
      const updatedRecord: Coding = {
        ...existing,
        icd10: data.icd10.length > 0 ? data.icd10 : ['-'],
        icd10Desc: resolvedIcd10Desc.length > 0 ? resolvedIcd10Desc : ['-'],
        icd9cm: safeIcd9,
        icd9cmDesc: resolvedIcd9Desc,
        note: data.note !== undefined ? data.note : existing.note,
        status: data.status || existing.status,
        date: data.date || existing.date,
        coderId: user?.id || existing.coderId || 'U006'
      };

      setCoding(prev => prev.map(c => c.id === existing.id ? updatedRecord : c));
      audit('UPDATE', 'Coding', existing.id, { field_name: 'regId', new_value: data.regId });
      return updatedRecord;
    } else {
      // Buat record baru khusus untuk Encounter ID ini
      const reg = getReg(data.regId);
      const mr = data.mrId ? getMR(data.mrId) : medicalRecords.find(m => m.regId === data.regId);

      const newRecord: Coding = {
        id: genId('COD'),
        regId: data.regId,
        mrId: data.mrId || mr?.id || `MR-${data.regId}`,
        icd10: data.icd10.length > 0 ? data.icd10 : ['-'],
        icd10Desc: resolvedIcd10Desc.length > 0 ? resolvedIcd10Desc : ['-'],
        icd9cm: safeIcd9,
        icd9cmDesc: resolvedIcd9Desc,
        coderId: user?.id || 'U006',
        date: data.date || reg?.date || new Date().toISOString().split('T')[0],
        status: data.status || 'Draft',
        note: data.note || ''
      };

      // Tambahkan ke daftar tanpa menghapus data kunjungan manapun
      setCoding(prev => [newRecord, ...prev]);
      audit('CREATE', 'Coding', newRecord.id, { field_name: 'regId', new_value: data.regId });
      return newRecord;
    }
  };

  const lockCoding = (codingId: string) => {
    setCoding(prev => prev.map(c => {
      if (c.id === codingId) {
        audit('UPDATE', 'Coding', codingId, { field_name: 'status', old_value: c.status, new_value: 'Locked' });
        return { ...c, status: 'Locked' };
      }
      return c;
    }));
  };

  const addClaim = (claimData: { codingId: string; groupCode: string; groupDesc: string; tariff: number }) => {
    const cod = coding.find(c => c.id === claimData.codingId);
    const mr = cod ? getMR(cod.mrId) : undefined;
    const r = mr ? getReg(mr.regId) : undefined;

    const newClaim: Claim = {
      id: genId('KLAIM'),
      regId: r?.id || 'REG001',
      codingId: claimData.codingId,
      sepNo: r?.sepNo || 'SEP-GENERATED',
      groupCode: claimData.groupCode,
      description: claimData.groupDesc,
      tariff: claimData.tariff,
      dateSubmitted: new Date().toISOString().split('T')[0],
      status: 'Submitted'
    };

    setClaims(prev => [newClaim, ...prev]);
    audit('CREATE', 'KlaimBPJS', newClaim.id, { field_name: 'tariff', new_value: claimData.tariff });
    return newClaim;
  };

  const processPayment = (billingId: string) => {
    setBilling(prev => prev.map(b => {
      if (b.id === billingId) {
        audit('UPDATE', 'Billing', billingId, { field_name: 'status', old_value: b.status, new_value: 'Paid' });
        return { ...b, status: 'Paid', paid: b.total };
      }
      return b;
    }));
  };

  const addUser = (userData: { name: string; username: string; password?: string; roleId: any }) => {
    if (users.some(u => u.username === userData.username)) {
      return { success: false, message: 'Username sudah digunakan' };
    }
    const newUser: User = {
      id: genId('U'),
      name: userData.name,
      username: userData.username,
      password: userData.password || 'password123',
      roleId: userData.roleId,
      active: true
    };
    if (backendMode === 'server') {
      // staff_directory never stores passwords (spec §6.1); staff entries are directory records only.
      delete newUser.password;
    }
    setUsers(prev => [...prev, newUser]);
    audit('CREATE', 'User', newUser.id, { field_name: 'name', new_value: newUser.name });
    return { success: true };
  };

  const isClassMember = (id: string) => backendMode === 'server' && sb.members.some(m => m.id === id);

  const updateUser = (id: string, updates: Partial<User>) => {
    if (isClassMember(id)) {
      // Class members are real accounts: only their class membership status is editable here.
      const member = sb.members.find(m => m.id === id)!;
      const otherEdits = (updates.name !== undefined && updates.name !== member.name)
        || (updates.roleId !== undefined && updates.roleId !== member.roleId);
      const wantsToggle = typeof updates.active === 'boolean' && updates.active !== member.active;
      (wantsToggle ? sb.setMemberActive(id, updates.active as boolean) : Promise.resolve({ success: true } as { success: boolean; error?: string }))
        .then(res => {
          if (!res.success) notifySaveError(new Error(res.error));
          else if (otherEdits) notifyInfo('Nama/peran akun dikelola lewat roster kelas');
        })
        .catch(notifySaveError);
      return;
    }
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    audit('UPDATE', 'User', id);
  };

  const deleteUser = (id: string) => {
    if (isClassMember(id)) {
      const message = 'Akun mahasiswa/dosen tidak dihapus dari sini. Nonaktifkan anggota sebagai gantinya.';
      notifyInfo(message);
      return { success: false, message };
    }
    if (id === 'U001') {
      return { success: false, message: 'Super Administrator utama tidak dapat dihapus!' };
    }
    setUsers(prev => prev.filter(u => u.id !== id));
    audit('DELETE', 'User', id);
    return { success: true };
  };

  const updateRolePermissions = (roleId: RoleId, newAccess: string[]) => {
    if (backendMode === 'server') {
      updateRoleAccess(roleId, newAccess)
        .then(() => setRoles(prev => prev.map(r => r.id === roleId ? { ...r, access: newAccess } : r)))
        .catch(notifySaveError);
      return;
    }
    setRoles(prev => prev.map(r => r.id === roleId ? { ...r, access: newAccess } : r));
    audit('UPDATE', 'Role', roleId, { field_name: 'access', new_value: newAccess.join(',') });
  };

  const addDokumenBerkas = (docData: Omit<DokumenBerkas, 'id'>) => {
    const newDoc: DokumenBerkas = {
      ...docData,
      id: genId('DOC'),
    };
    setDokumenBerkas(prev => [newDoc, ...prev]);
    audit('CREATE', 'DokumenBerkas', newDoc.id, { field_name: 'title', new_value: newDoc.title });
    return newDoc;
  };

  const deleteDokumenBerkas = (id: string) => {
    setDokumenBerkas(prev => prev.filter(d => d.id !== id));
    audit('DELETE', 'DokumenBerkas', id);
  };

  const addAsuhanKeperawatan = (data: Omit<AsuhanKeperawatan, 'id'>) => {
    const newAskep: AsuhanKeperawatan = {
      ...data,
      id: genId('ASKEP'),
    };
    setAsuhanKeperawatan(prev => [newAskep, ...prev]);
    audit('CREATE', 'AsuhanKeperawatan', newAskep.id, { field_name: 'status', new_value: newAskep.status });
    return newAskep;
  };

  const updateAsuhanKeperawatan = (id: string, updates: Partial<AsuhanKeperawatan>) => {
    setAsuhanKeperawatan(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
    audit('UPDATE', 'AsuhanKeperawatan', id);
  };

  const addResumeMedis = (rmData: Partial<ResumeMedis>): ResumeMedis => {
    const id = genId('RMED-');
    const base: ResumeMedis = {
      id,
      regId: rmData.regId || '',
      noRM: rmData.noRM || '',
      patientId: rmData.patientId || '',
      doctorId: rmData.doctorId || user?.id || 'U002',
      doctorName: rmData.doctorName || user?.name || 'dr. DPJP',
      admissionDate: rmData.admissionDate || new Date().toISOString().split('T')[0],
      dischargeDate: rmData.dischargeDate || new Date().toISOString().split('T')[0],
      lengthOfStay: rmData.lengthOfStay || 1,
      admissionPoliRoom: rmData.admissionPoliRoom || 'Rawat Inap',
      dischargeRoom: rmData.dischargeRoom || 'Rawat Inap',
      dischargeType: rmData.dischargeType || 'Persetujuan Dokter',
      dischargeCondition: rmData.dischargeCondition || 'Membaik',
      chiefComplaint: rmData.chiefComplaint || '',
      historyOfPresentIllness: rmData.historyOfPresentIllness || '',
      pastMedicalHistory: rmData.pastMedicalHistory || '',
      vitalSignsAdmission: rmData.vitalSignsAdmission,
      vitalSignsDischarge: rmData.vitalSignsDischarge,
      physicalExamSummary: rmData.physicalExamSummary || '',
      labResultsSummary: rmData.labResultsSummary || '',
      radiologySummary: rmData.radiologySummary || '',
      admissionDiagnosis: rmData.admissionDiagnosis || '',
      primaryDiagnosisForm: rmData.primaryDiagnosisForm || '',
      primaryDiagnosisVerified: rmData.primaryDiagnosisVerified || '',
      isDiagnosisMatched: rmData.isDiagnosisMatched || false,
      diagnosisDiscrepancyNotes: rmData.diagnosisDiscrepancyNotes,
      secondaryDiagnoses: rmData.secondaryDiagnoses || [],
      secondaryDiagnosesVerified: rmData.secondaryDiagnosesVerified || [],
      procedures: rmData.procedures || [],
      therapyDuringHospitalization: rmData.therapyDuringHospitalization || [],
      homeMedications: rmData.homeMedications || [],
      dischargeInstructions: rmData.dischargeInstructions || '',
      followUpPlan: rmData.followUpPlan || {},
      dietRecommendation: rmData.dietRecommendation,
      activityRecommendation: rmData.activityRecommendation,
      status: 'Belum Lengkap',
      missingFields: [],
      reminderDeadline: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().replace('T', ' ').substring(0, 16),
      createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      ...rmData
    };

    const { missingFields, isDiagnosisMatched, status } = checkResumeMedisCompleteness(base);
    base.missingFields = missingFields;
    base.isDiagnosisMatched = isDiagnosisMatched;
    base.status = status;

    setResumeMedisList(prev => [base, ...prev]);
    audit('CREATE', 'ResumeMedis', base.id, { field_name: 'status', new_value: base.status });
    return base;
  };

  const updateResumeMedis = (id: string, updates: Partial<ResumeMedis>) => {
    setResumeMedisList(prev => prev.map(item => {
      if (item.id !== id) return item;
      const merged = { ...item, ...updates, updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16) };

      if (updates.primaryDiagnosisForm !== undefined || updates.primaryDiagnosisVerified !== undefined) {
        const val = validateDiagnosisMatching(
          merged.primaryDiagnosisForm,
          merged.primaryDiagnosisVerified
        );
        merged.isDiagnosisMatched = val.isMatched;
        merged.diagnosisDiscrepancyNotes = val.notes;
      }

      const { missingFields, isDiagnosisMatched, status } = checkResumeMedisCompleteness(merged);
      merged.missingFields = missingFields;
      merged.isDiagnosisMatched = isDiagnosisMatched;

      if (item.status !== 'Final' || updates.status) {
        merged.status = updates.status || status;
      }

      return merged;
    }));
    audit('UPDATE', 'ResumeMedis', id, { field_name: 'DataResumeMedis', new_value: 'Diperbarui' });
  };

  const syncDiagnosisWithVerification = (id: string) => {
    setResumeMedisList(prev => prev.map(item => {
      if (item.id !== id) return item;
      const targetVerified = item.primaryDiagnosisVerified;
      const updated = {
        ...item,
        primaryDiagnosisForm: targetVerified,
        isDiagnosisMatched: true,
        diagnosisDiscrepancyNotes: `✅ Diagnosis telah disinkronkan dan disesuaikan oleh ${user?.name || 'DPJP'} sesuai dokumen verifikasi koding (${targetVerified}).`,
        updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
      };
      const { missingFields, status } = checkResumeMedisCompleteness(updated);
      updated.missingFields = missingFields;
      if (item.status !== 'Final') {
        updated.status = status;
      }
      return updated;
    }));
    audit('UPDATE', 'ResumeMedis', id, { field_name: 'DiagnosisSync', new_value: 'Disinkronkan dengan Dokumen Verifikasi' });
  };

  const finalizeResumeMedis = (id: string, doctorSignName?: string): { success: boolean; message: string } => {
    const item = resumeMedisList.find(r => r.id === id);
    if (!item) {
      return { success: false, message: 'Data Resume Medis tidak ditemukan!' };
    }

    const { missingFields, isDiagnosisMatched } = checkResumeMedisCompleteness(item);
    if (missingFields.length > 0 || !isDiagnosisMatched) {
      return {
        success: false,
        message: `Resume Medis belum dapat difinalisasi karena masih ada data wajib yang belum lengkap: ${missingFields.join(', ')}.`
      };
    }

    const signName = doctorSignName || user?.name || item.doctorName || 'dr. DPJP';
    const finalDate = new Date().toISOString().replace('T', ' ').substring(0, 16);

    setResumeMedisList(prev => prev.map(r => {
      if (r.id !== id) return r;
      return {
        ...r,
        status: 'Final' as ResumeMedisStatus,
        missingFields: [],
        isDiagnosisMatched: true,
        doctorSignature: signName,
        doctorSignatureDate: finalDate.split(' ')[0],
        finalizedAt: finalDate,
        finalizedBy: `${signName} (${user?.username || 'DPJP'})`,
        updatedAt: finalDate
      };
    }));

    audit('UPDATE', 'ResumeMedis', id, { field_name: 'status', old_value: item.status, new_value: 'Final' });
    return { success: true, message: 'Resume Medis berhasil difinalisasi dan berstatus FINAL.' };
  };

  const autoPullResumeFromEncounter = (regId: string): ResumeMedis => {
    const existing = resumeMedisList.find(r => r.regId === regId);
    if (existing) return existing;

    const reg = registrations.find(r => r.id === regId);
    if (!reg) throw new Error(`Pendaftaran ${regId} tidak ditemukan.`);
    const patient = patients.find(p => p.id === reg.patientId);
    if (!patient) throw new Error(`Data Pasien untuk pendaftaran ${regId} tidak ditemukan.`);

    const mr = medicalRecords.find(m => m.regId === regId);
    const doctorUser = users.find(u => u.id === reg.dpjp);

    const generated = buildAutoResumeFromEncounter(
      reg,
      patient,
      mr,
      cppt,
      lab,
      radiology,
      pharmacy,
      coding,
      doctorUser
    );

    setResumeMedisList(prev => [generated, ...prev]);
    audit('CREATE', 'ResumeMedis', generated.id, { field_name: 'AutoPull', new_value: `Tarik Otomatis dari ${reg.id}` });
    return generated;
  };

  const addPelepasanInformasi = (data: Omit<PelepasanInformasiRecord, 'id'>): PelepasanInformasiRecord => {
    const record: PelepasanInformasiRecord = {
      ...data,
      id: genId('PI'),
    };
    setPelepasanInformasi(prev => [record, ...prev]);
    audit('CREATE', 'PelepasanInformasi', record.id, {
      field_name: 'tujuan',
      new_value: `${record.noRegister} — ${record.tujuan} (${record.patientName})`,
    });
    return record;
  };

  const updatePelepasanInformasi = (id: string, updates: Partial<PelepasanInformasiRecord>) => {
    setPelepasanInformasi(prev => prev.map(item => {
      if (item.id !== id) return item;
      return {
        ...item,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
    }));
    audit('UPDATE', 'PelepasanInformasi', id, {
      field_name: 'statusPengajuan',
      new_value: updates.statusPengajuan || updates.currentStage || 'Diperbarui',
    });
  };

  const deletePelepasanInformasi = (id: string) => {
    const existing = pelepasanInformasi.find(p => p.id === id);
    setPelepasanInformasi(prev => prev.filter(p => p.id !== id));
    audit('DELETE', 'PelepasanInformasi', id, {
      field_name: 'noRegister',
      old_value: existing?.noRegister || id,
    });
  };

  const canEditPage = (pageId?: string): boolean => {
    if (!user) return false;
    const targetPage = pageId || activePage;
    if (targetPage === 'dashboard' || targetPage === 'audit' || targetPage === 'logaktivitas') return true;
    const role = getRole(user.roleId);
    if (!role) return false;

    // RBAC: Coder / Koding can view all clinical data, but CANNOT edit clinical data!
    const isCoder =
      role.id === 'R09' ||
      role.name.toLowerCase().includes('coding') ||
      role.name.toLowerCase().includes('coder') ||
      role.name.toLowerCase().includes('koding');

    if (isCoder) {
      // Clinical & medical recording pages are strictly View-Only for Coder
      const clinicalPages = [
        'rekammedis',
        'cppt',
        'resumemedis',
        'informedconsent',
        'generalconsent',
        'laboratorium',
        'radiologi',
        'farmasi',
        'pendaftaran',
        'bedmanagement'
      ];
      if (clinicalPages.includes(targetPage)) {
        return false; // Strictly View-Only for Coder!
      }
      if (['coding', 'klaim', 'eklaim'].includes(targetPage)) {
        return true; // Coder can edit coding and claims
      }
    }

    if (role.access.includes('all')) return true;
    if (targetPage === 'bedmanagement') {
      return role.access.includes('all') || role.access.includes('pendaftaran') || role.access.includes('bedmanagement');
    }
    if (targetPage === 'masterdata') {
      return user?.roleId === 'R01';
    }
    return role.access.includes(targetPage);
  };

  // ========================================================
  // MASTER DATA MANAGEMENT METHODS (ROLE SUPERADMIN R01)
  // ========================================================

  // --- 1. RUANGAN ---
  const addMasterRuangan = (data: Omit<MasterRuangan, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const cleanKode = data.kode.trim().toUpperCase();
    if (!cleanKode || !data.nama.trim()) {
      return { success: false, message: 'Kode dan Nama Ruangan wajib diisi!' };
    }
    if (masterRuangan.some(r => r.kode.toUpperCase() === cleanKode)) {
      return { success: false, message: `Kode ruangan "${cleanKode}" sudah digunakan! Harap gunakan kode unik lain.` };
    }
    if (Number(data.kapasitas) < 0) {
      return { success: false, message: 'Kapasitas ruangan tidak boleh bernilai negatif!' };
    }

    const newRuangan: MasterRuangan = {
      ...data,
      id: genId('RNG'),
      kode: cleanKode,
      nama: data.nama.trim(),
      kapasitas: Number(data.kapasitas) || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setMasterRuangan(prev => [...prev, newRuangan]);
    audit('CREATE', 'MasterRuangan', newRuangan.id, { field_name: 'nama', new_value: newRuangan.nama });
    return { success: true, message: `Ruangan "${newRuangan.nama}" berhasil ditambahkan.`, data: newRuangan };
  };

  const updateMasterRuangan = (id: string, updates: Partial<MasterRuangan>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    if (updates.kode) {
      const cleanKode = updates.kode.trim().toUpperCase();
      if (masterRuangan.some(r => r.id !== id && r.kode.toUpperCase() === cleanKode)) {
        return { success: false, message: `Kode ruangan "${cleanKode}" sudah digunakan ruangan lain!` };
      }
    }
    if (updates.kapasitas !== undefined && Number(updates.kapasitas) < 0) {
      return { success: false, message: 'Kapasitas ruangan tidak boleh bernilai negatif!' };
    }

    setMasterRuangan(prev => prev.map(r => {
      if (r.id === id) {
        const updated = {
          ...r,
          ...updates,
          kode: updates.kode ? updates.kode.trim().toUpperCase() : r.kode,
          nama: updates.nama ? updates.nama.trim() : r.nama,
          updatedAt: new Date().toISOString()
        };
        audit('UPDATE', 'MasterRuangan', id, { field_name: 'ruangan_update', new_value: updated.nama });
        return updated;
      }
      return r;
    }));
    return { success: true, message: 'Informasi ruangan berhasil diperbarui.' };
  };

  const deleteMasterRuangan = (id: string) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const targetRoom = masterRuangan.find(r => r.id === id);
    if (!targetRoom) return { success: false, message: 'Ruangan tidak ditemukan.' };

    const occupiedBed = masterBed.find(b => 
      (b.ruanganId === id || b.ruanganNama === targetRoom.nama) && 
      (b.statusOperasional === 'Terisi' || b.patientId)
    );
    if (occupiedBed) {
      return { 
        success: false, 
        message: `Ruangan "${targetRoom.nama}" tidak dapat dihapus karena bed "${occupiedBed.nama}" sedang ditempati oleh pasien aktif!` 
      };
    }

    setMasterRuangan(prev => prev.filter(r => r.id !== id));
    setMasterBed(prev => prev.filter(b => b.ruanganId !== id && b.ruanganNama !== targetRoom.nama));
    setBeds(prev => prev.filter(b => !b.room.includes(targetRoom.nama)));
    audit('DELETE', 'MasterRuangan', id, { field_name: 'nama', old_value: targetRoom.nama });
    return { success: true, message: `Ruangan "${targetRoom.nama}" berhasil dihapus.` };
  };

  const toggleMasterRuanganStatus = (id: string) => {
    if (user?.roleId !== 'R01') return;
    setMasterRuangan(prev => prev.map(r => {
      if (r.id === id) {
        const nextStatus = r.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        audit('UPDATE', 'MasterRuangan', id, { field_name: 'status', old_value: r.status, new_value: nextStatus });
        return { ...r, status: nextStatus, updatedAt: new Date().toISOString() };
      }
      return r;
    }));
  };

  // --- 2. BED / TEMPAT TIDUR ---
  const addMasterBed = (data: Omit<MasterBed, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const cleanKode = data.kode.trim().toUpperCase();
    if (!cleanKode || !data.nama.trim() || !data.ruanganId) {
      return { success: false, message: 'Kode bed, nama bed, dan ruangan penempatan wajib diisi!' };
    }
    if (masterBed.some(b => b.kode.toUpperCase() === cleanKode || b.id.toUpperCase() === cleanKode)) {
      return { success: false, message: `Kode bed "${cleanKode}" sudah terdaftar!` };
    }

    const room = masterRuangan.find(r => r.id === data.ruanganId);
    if (!room) {
      return { success: false, message: 'Ruangan yang dipilih tidak valid.' };
    }

    const currentBedsInRoom = masterBed.filter(b => b.ruanganId === data.ruanganId && b.status !== 'Nonaktif').length;
    if (room.kapasitas > 0 && currentBedsInRoom >= room.kapasitas) {
      return { 
        success: false, 
        message: `Peringatan Kapasitas: Ruangan "${room.nama}" sudah mencapai kapasitas maksimal (${room.kapasitas} bed). Perbesar kapasitas ruangan terlebih dahulu.` 
      };
    }

    const newBed: MasterBed = {
      ...data,
      id: cleanKode,
      kode: cleanKode,
      nama: data.nama.trim(),
      ruanganNama: room.nama,
      statusOperasional: data.statusOperasional || 'Tersedia',
      patientId: null,
      pasienNama: null,
      status: 'Aktif',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setMasterBed(prev => [...prev, newBed]);

    const mappedBedStatus: Bed['status'] = newBed.statusOperasional === 'Terisi' ? 'Occupied' 
      : newBed.statusOperasional === 'Dalam Perbaikan' ? 'Maintenance' 
      : newBed.statusOperasional === 'Dibersihkan' ? 'Cleaning' 
      : 'Available';

    const simrsBed: Bed = {
      id: newBed.id,
      room: room.nama,
      floor: room.lokasi.includes('Lantai') ? room.lokasi.replace(/.*Lantai\s*/i, '').trim().charAt(0) : '2',
      class: (newBed.kelas as any) || 'Kelas 1',
      status: mappedBedStatus,
      patientId: null,
      roomName: newBed.nama.split('-')[0]?.trim() || room.nama,
      bedNumber: newBed.nama.split('-')[1]?.trim() || newBed.nama,
      note: newBed.catatan
    };
    setBeds(prev => [...prev.filter(b => b.id !== newBed.id), simrsBed]);

    audit('CREATE', 'MasterBed', newBed.id, { field_name: 'kode', new_value: newBed.kode });
    return { success: true, message: `Bed "${newBed.nama}" berhasil ditambahkan ke ruangan ${room.nama}.`, data: newBed };
  };

  const updateMasterBed = (id: string, updates: Partial<MasterBed>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const current = masterBed.find(b => b.id === id);
    if (!current) return { success: false, message: 'Data bed tidak ditemukan.' };

    if (current.statusOperasional === 'Terisi' && updates.statusOperasional && updates.statusOperasional !== 'Terisi') {
      if (current.patientId) {
        return { 
          success: false, 
          message: 'Validasi SIMRS: Bed sedang ditempati oleh pasien aktif. Status "Terisi" tidak boleh diubah manual tanpa melalui alur discharge atau mutasi pasien di Bed Management!' 
        };
      }
    }

    if ((current.statusOperasional === 'Terisi' || current.patientId) && updates.status === 'Nonaktif') {
      return {
        success: false,
        message: 'Bed yang sedang ditempati pasien tidak boleh dinonaktifkan! Selesaikan admisi atau pindahkan pasien terlebih dahulu.'
      };
    }

    let targetRoomName = current.ruanganNama;
    if (updates.ruanganId && updates.ruanganId !== current.ruanganId) {
      const room = masterRuangan.find(r => r.id === updates.ruanganId);
      if (room) targetRoomName = room.nama;
    }

    setMasterBed(prev => prev.map(b => {
      if (b.id === id) {
        return {
          ...b,
          ...updates,
          ruanganNama: targetRoomName,
          updatedAt: new Date().toISOString()
        };
      }
      return b;
    }));

    if (updates.statusOperasional || updates.nama || updates.kelas || updates.ruanganId) {
      setBeds(prev => prev.map(b => {
        if (b.id === id) {
          const mappedStatus: Bed['status'] = updates.statusOperasional === 'Terisi' ? 'Occupied'
            : updates.statusOperasional === 'Dalam Perbaikan' ? 'Maintenance'
            : updates.statusOperasional === 'Dibersihkan' ? 'Cleaning'
            : 'Available';
          return {
            ...b,
            room: targetRoomName,
            class: (updates.kelas as any) || b.class,
            status: updates.statusOperasional ? mappedStatus : b.status,
            roomName: updates.nama ? updates.nama.split('-')[0]?.trim() : b.roomName,
            bedNumber: updates.nama ? updates.nama.split('-')[1]?.trim() || updates.nama : b.bedNumber,
            note: updates.catatan !== undefined ? updates.catatan : b.note
          };
        }
        return b;
      }));
    }

    audit('UPDATE', 'MasterBed', id, { field_name: 'bed_update', new_value: updates.statusOperasional || updates.nama });
    return { success: true, message: 'Data bed berhasil diperbarui.' };
  };

  const deleteMasterBed = (id: string) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const target = masterBed.find(b => b.id === id);
    if (!target) return { success: false, message: 'Bed tidak ditemukan.' };

    if (target.statusOperasional === 'Terisi' || target.patientId) {
      return {
        success: false,
        message: 'DILARANG MENGHAPUS: Bed ini sedang ditempati oleh pasien aktif! Lakukan discharge atau mutasi pasien terlebih dahulu.'
      };
    }

    setMasterBed(prev => prev.filter(b => b.id !== id));
    setBeds(prev => prev.filter(b => b.id !== id));
    audit('DELETE', 'MasterBed', id, { field_name: 'kode', old_value: target.kode });
    return { success: true, message: `Bed "${target.nama}" berhasil dihapus.` };
  };

  const toggleMasterBedStatus = (id: string) => {
    if (user?.roleId !== 'R01') return { success: false, message: 'Akses terbatas untuk Superadmin.' };
    const target = masterBed.find(b => b.id === id);
    if (!target) return { success: false, message: 'Bed tidak ditemukan.' };

    if (target.status === 'Aktif' && (target.statusOperasional === 'Terisi' || target.patientId)) {
      return {
        success: false,
        message: 'Bed yang sedang ditempati pasien tidak boleh dinonaktifkan sebelum pemindahan pasien dilakukan!'
      };
    }

    const nextStatus = target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    setMasterBed(prev => prev.map(b => b.id === id ? { ...b, status: nextStatus, updatedAt: new Date().toISOString() } : b));
    audit('UPDATE', 'MasterBed', id, { field_name: 'status', old_value: target.status, new_value: nextStatus });
    return { success: true, message: `Status bed "${target.nama}" berhasil diubah menjadi ${nextStatus}.` };
  };

  // --- 3. DOKTER ---
  const addMasterDokter = (data: Omit<MasterDokter, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const cleanName = data.nama.trim();
    const cleanNik = data.nik.trim();
    if (!cleanName || !data.spesialisasi) {
      return { success: false, message: 'Nama dokter dan spesialisasi wajib diisi!' };
    }

    if (cleanNik && masterDokter.some(d => d.nik === cleanNik)) {
      return { success: false, message: `Dokter dengan NIK "${cleanNik}" sudah terdaftar!` };
    }
    if (masterDokter.some(d => d.nama.toLowerCase() === cleanName.toLowerCase())) {
      return { success: false, message: `Dokter dengan nama "${cleanName}" sudah ada dalam master data!` };
    }

    const newId = `DOC_${Date.now().toString(36).toUpperCase()}`;
    const newDokter: MasterDokter = {
      ...data,
      id: newId,
      nama: cleanName,
      nik: cleanNik || `317405${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      strSip: data.strSip || `STR-${Math.floor(1000000000 + Math.random() * 9000000000)}/2026`,
      telepon: data.telepon || '0812' + Math.floor(10000000 + Math.random() * 90000000),
      status: 'Aktif',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setMasterDokter(prev => [newDokter, ...prev]);
    audit('CREATE', 'MasterDokter', newDokter.id, { field_name: 'nama', new_value: newDokter.nama });
    return { success: true, message: `Dokter ${newDokter.nama} berhasil ditambahkan ke Master Data.`, data: newDokter };
  };

  const updateMasterDokter = (id: string, updates: Partial<MasterDokter>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    setMasterDokter(prev => prev.map(d => {
      if (d.id === id) {
        const updated = { ...d, ...updates, updatedAt: new Date().toISOString() };
        audit('UPDATE', 'MasterDokter', id, { field_name: 'nama', new_value: updated.nama });
        return updated;
      }
      return d;
    }));

    if (updates.nama) {
      setDoctorPoliMappings(prev => prev.map(m => m.doctorId === id ? { ...m, doctorName: updates.nama! } : m));
    }
    return { success: true, message: 'Data dokter berhasil diperbarui.' };
  };

  const deleteMasterDokter = (id: string) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const target = masterDokter.find(d => d.id === id);
    if (!target) return { success: false, message: 'Dokter tidak ditemukan.' };

    setDoctorPoliMappings(prev => prev.filter(m => m.doctorId !== id));
    setMasterDokter(prev => prev.filter(d => d.id !== id));
    audit('DELETE', 'MasterDokter', id, { field_name: 'nama', old_value: target.nama });
    return { success: true, message: `Dokter "${target.nama}" berhasil dihapus beserta seluruh penugasannya.` };
  };

  const toggleMasterDokterStatus = (id: string) => {
    if (user?.roleId !== 'R01') return;
    setMasterDokter(prev => prev.map(d => {
      if (d.id === id) {
        const nextStatus = d.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        audit('UPDATE', 'MasterDokter', id, { field_name: 'status', old_value: d.status, new_value: nextStatus });
        return { ...d, status: nextStatus, updatedAt: new Date().toISOString() };
      }
      return d;
    }));
  };

  // --- 4. POLI / KLINIK ---
  const addMasterPoli = (data: Omit<MasterPoli, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const cleanKode = data.kode.trim().toUpperCase();
    if (!cleanKode || !data.nama.trim()) {
      return { success: false, message: 'Kode poli dan Nama Poli wajib diisi!' };
    }
    if (masterPoli.some(p => p.kode.toUpperCase() === cleanKode || p.id.toUpperCase() === cleanKode)) {
      return { success: false, message: `Kode poli "${cleanKode}" sudah terdaftar!` };
    }

    const newPoli: MasterPoli = {
      ...data,
      id: cleanKode,
      kode: cleanKode,
      nama: data.nama.trim(),
      status: 'Aktif',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setMasterPoli(prev => [...prev, newPoli]);
    audit('CREATE', 'MasterPoli', newPoli.id, { field_name: 'nama', new_value: newPoli.nama });
    return { success: true, message: `Poli "${newPoli.nama}" berhasil ditambahkan.`, data: newPoli };
  };

  const updateMasterPoli = (id: string, updates: Partial<MasterPoli>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    setMasterPoli(prev => prev.map(p => {
      if (p.id === id) {
        const updated = { ...p, ...updates, updatedAt: new Date().toISOString() };
        audit('UPDATE', 'MasterPoli', id, { field_name: 'nama', new_value: updated.nama });
        return updated;
      }
      return p;
    }));

    if (updates.nama) {
      setDoctorPoliMappings(prev => prev.map(m => m.poliId === id ? { ...m, poliName: updates.nama! } : m));
    }
    return { success: true, message: 'Data poli berhasil diperbarui.' };
  };

  const deleteMasterPoli = (id: string) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const target = masterPoli.find(p => p.id === id);
    if (!target) return { success: false, message: 'Poli tidak ditemukan.' };

    const hasActiveVisits = registrations.some(r => r.poli.toLowerCase() === target.nama.toLowerCase() || r.poli.toLowerCase().includes(target.nama.toLowerCase()));
    const hasActiveMappings = doctorPoliMappings.some(m => m.poliId === id && m.status === 'Aktif');

    if (hasActiveVisits || hasActiveMappings) {
      return {
        success: false,
        message: `Poli "${target.nama}" memiliki riwayat kunjungan pasien atau jadwal aktif. Sesuai standar tata kelola SIMRS, gunakan fitur "Nonaktifkan Poli" untuk melindungi integritas transaksi!`
      };
    }

    setMasterPoli(prev => prev.filter(p => p.id !== id));
    setDoctorPoliMappings(prev => prev.filter(m => m.poliId !== id));
    audit('DELETE', 'MasterPoli', id, { field_name: 'nama', old_value: target.nama });
    return { success: true, message: `Poli "${target.nama}" berhasil dihapus.` };
  };

  const toggleMasterPoliStatus = (id: string) => {
    if (user?.roleId !== 'R01') return { success: false, message: 'Akses terbatas untuk Superadmin.' };
    const target = masterPoli.find(p => p.id === id);
    if (!target) return { success: false, message: 'Poli tidak ditemukan.' };

    const nextStatus = target.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
    setMasterPoli(prev => prev.map(p => p.id === id ? { ...p, status: nextStatus, updatedAt: new Date().toISOString() } : b => b));
    audit('UPDATE', 'MasterPoli', id, { field_name: 'status', old_value: target.status, new_value: nextStatus });
    return { success: true, message: `Status poli "${target.nama}" berhasil diubah menjadi ${nextStatus}.` };
  };

  // --- 5. PENEMPATAN DOKTER KE POLI (MAPPING MANY-TO-MANY) ---
  const addDoctorPoliMapping = (data: Omit<DoctorPoliMapping, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    if (!data.doctorId || !data.poliId) {
      return { success: false, message: 'Dokter dan Poli wajib dipilih!' };
    }

    const doc = masterDokter.find(d => d.id === data.doctorId);
    const poli = masterPoli.find(p => p.id === data.poliId);
    if (!doc || !poli) {
      return { success: false, message: 'Dokter atau Poli tidak valid!' };
    }

    const requestedDays = data.hariPraktik || [];
    const requestedStart = data.jamMulai || '08:00';
    const requestedEnd = data.jamSelesai || '12:00';

    const conflict = doctorPoliMappings.find(m => {
      if (m.doctorId !== data.doctorId || m.status !== 'Aktif') return false;
      const commonDay = m.hariPraktik.find(d => requestedDays.includes(d));
      if (!commonDay) return false;
      const isOverlap = !(requestedEnd <= m.jamMulai || requestedStart >= m.jamSelesai);
      return isOverlap;
    });

    if (conflict) {
      return {
        success: false,
        message: `VALIDASI BENTROK JADWAL: Dokter ${doc.nama} sudah memiliki jadwal di ${conflict.poliName} (${conflict.jadwalPraktik}) pada waktu yang sama. Dokter tidak dapat melayani 2 poli secara bersamaan!`
      };
    }

    const newMapping: DoctorPoliMapping = {
      ...data,
      id: `MAP-${Date.now().toString(36).toUpperCase()}`,
      doctorName: doc.nama,
      poliName: poli.nama,
      jadwalPraktik: data.jadwalPraktik || `${requestedDays.join(', ')} (${requestedStart} - ${requestedEnd} WIB)`,
      hariPraktik: requestedDays,
      jamMulai: requestedStart,
      jamSelesai: requestedEnd,
      status: 'Aktif',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setDoctorPoliMappings(prev => [...prev, newMapping]);
    audit('CREATE', 'DoctorPoliMapping', newMapping.id, { field_name: 'mapping', new_value: `${doc.nama} -> ${poli.nama}` });
    return { success: true, message: `Penugasan dokter ${doc.nama} pada ${poli.nama} berhasil disimpan.`, data: newMapping };
  };

  const updateDoctorPoliMapping = (id: string, updates: Partial<DoctorPoliMapping>) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const current = doctorPoliMappings.find(m => m.id === id);
    if (!current) return { success: false, message: 'Data penempatan tidak ditemukan.' };

    const targetDoctorId = updates.doctorId || current.doctorId;
    const requestedDays = updates.hariPraktik || current.hariPraktik;
    const requestedStart = updates.jamMulai || current.jamMulai;
    const requestedEnd = updates.jamSelesai || current.jamSelesai;

    if (updates.hariPraktik || updates.jamMulai || updates.jamSelesai) {
      const conflict = doctorPoliMappings.find(m => {
        if (m.id === id || m.doctorId !== targetDoctorId || m.status !== 'Aktif') return false;
        const commonDay = m.hariPraktik.find(d => requestedDays.includes(d));
        if (!commonDay) return false;
        const isOverlap = !(requestedEnd <= m.jamMulai || requestedStart >= m.jamSelesai);
        return isOverlap;
      });

      if (conflict) {
        return {
          success: false,
          message: `VALIDASI BENTROK JADWAL: Jadwal bertabrakan dengan penugasan di ${conflict.poliName} (${conflict.jadwalPraktik})!`
        };
      }
    }

    setDoctorPoliMappings(prev => prev.map(m => {
      if (m.id === id) {
        const updated = {
          ...m,
          ...updates,
          jadwalPraktik: updates.jadwalPraktik || `${requestedDays.join(', ')} (${requestedStart} - ${requestedEnd} WIB)`,
          updatedAt: new Date().toISOString()
        };
        audit('UPDATE', 'DoctorPoliMapping', id, { field_name: 'jadwal', new_value: updated.jadwalPraktik });
        return updated;
      }
      return m;
    }));
    return { success: true, message: 'Pengaturan penempatan dokter berhasil diperbarui.' };
  };

  const deleteDoctorPoliMapping = (id: string) => {
    if (user?.roleId !== 'R01') {
      return { success: false, message: 'Hanya Super Administrator (R01) yang memiliki wewenang mengelola Master Data!' };
    }
    const target = doctorPoliMappings.find(m => m.id === id);
    if (!target) return { success: false, message: 'Data penempatan tidak ditemukan.' };

    setDoctorPoliMappings(prev => prev.filter(m => m.id !== id));
    audit('DELETE', 'DoctorPoliMapping', id, { field_name: 'mapping', old_value: `${target.doctorName} - ${target.poliName}` });
    return { success: true, message: `Penugasan dokter ${target.doctorName} pada ${target.poliName} berhasil dihapus.` };
  };

  const toggleDoctorPoliMappingStatus = (id: string) => {
    if (user?.roleId !== 'R01') return;
    setDoctorPoliMappings(prev => prev.map(m => {
      if (m.id === id) {
        const nextStatus = m.status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        audit('UPDATE', 'DoctorPoliMapping', id, { field_name: 'status', old_value: m.status, new_value: nextStatus });
        return { ...m, status: nextStatus, updatedAt: new Date().toISOString() };
      }
      return m;
    }));
  };

  const getDoctorsForPoli = (poliIdOrName: string): MasterDokter[] => {
    if (!poliIdOrName) return [];
    const activeMappings = doctorPoliMappings.filter(m => 
      m.status === 'Aktif' && 
      (m.poliId.toLowerCase() === poliIdOrName.toLowerCase() || 
       m.poliName.toLowerCase() === poliIdOrName.toLowerCase() ||
       poliIdOrName.toLowerCase().includes(m.poliName.toLowerCase()) ||
       m.poliName.toLowerCase().includes(poliIdOrName.toLowerCase()))
    );

    if (activeMappings.length > 0) {
      const docIds = new Set(activeMappings.map(m => m.doctorId));
      return masterDokter.filter(d => docIds.has(d.id) && d.status === 'Aktif');
    }

    const fallbackPoli = MASTER_POLIKLINIK.find(p => 
      p.name.toLowerCase() === poliIdOrName.toLowerCase() || 
      poliIdOrName.toLowerCase().includes(p.name.toLowerCase()) ||
      p.name.toLowerCase().includes(poliIdOrName.toLowerCase())
    );
    if (fallbackPoli) {
      const fallbackIds = new Set(fallbackPoli.doctors.map(d => d.id));
      const foundInMaster = masterDokter.filter(d => fallbackIds.has(d.id) && d.status === 'Aktif');
      if (foundInMaster.length > 0) return foundInMaster;
      return fallbackPoli.doctors.map(d => ({
        id: d.id,
        nama: d.name,
        nik: '3174051000000000',
        strSip: 'STR-KONSIL-2026',
        spesialisasi: d.specialty,
        telepon: '081280001000',
        status: 'Aktif'
      }));
    }

    return masterDokter.filter(d => d.status === 'Aktif').slice(0, 3);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        users: exposedUsers,
        roles,
        patients,
        registrations,
        generalConsents,
        medicalRecords,
        cppt,
        informedConsents,
        coding,
        claims,
        billing,
        pharmacy,
        lab,
        radiology,
        beds,
        auditTrail,
        dokumenBerkas,
        asuhanKeperawatan,
        resumeMedisList,
        pelepasanInformasi,
        activePage,
        params,
        sidebarCollapsed,
        toggleSidebar,
        login,
        logout,
        navigate,
        audit,
        generateNoRM,
        addPatient,
        updatePatient,
        addRegistration,
        cancelRegistration,
        updateRegistration,
        updateBed,
        addGeneralConsent,
        updateGeneralConsent,
        addMedicalRecord,
        updateMedicalRecord,
        addCPPT,
        addPharmacy,
        updatePharmacy,
        addInformedConsent,
        updateInformedConsent,
        addResumeMedis,
        updateResumeMedis,
        finalizeResumeMedis,
        syncDiagnosisWithVerification,
        autoPullResumeFromEncounter,
        addPelepasanInformasi,
        updatePelepasanInformasi,
        deletePelepasanInformasi,
        addCoding,
        updateCoding,
        saveEncounterCoding,
        lockCoding,
        addClaim,
        processPayment,
        addUser,
        updateUser,
        deleteUser,
        updateRolePermissions,
        addDokumenBerkas,
        deleteDokumenBerkas,
        addAsuhanKeperawatan,
        updateAsuhanKeperawatan,
        getPatient,
        getReg,
        getMR,
        getUser,
        getRole,
        canEditPage,
        backendMode,
        booting: sb.booting,
        accountType: sb.accountType,
        mustChangePassword: sb.mustChangePassword,
        classOptions: sb.classOptions,
        activeClass: sb.activeClass,
        chooseClass: sb.chooseClass,
        changePassword: sb.changePassword,
        resetActiveClass: sb.resetActiveClass,
        setMemberActive: sb.setMemberActive,
        reloadMembers: sb.reloadMembers,
        // Master Data SIMRS
        masterRuangan,
        masterBed,
        masterDokter,
        masterPoli,
        doctorPoliMappings,
        addMasterRuangan,
        updateMasterRuangan,
        deleteMasterRuangan,
        toggleMasterRuanganStatus,
        addMasterBed,
        updateMasterBed,
        deleteMasterBed,
        toggleMasterBedStatus,
        addMasterDokter,
        updateMasterDokter,
        deleteMasterDokter,
        toggleMasterDokterStatus,
        addMasterPoli,
        updateMasterPoli,
        deleteMasterPoli,
        toggleMasterPoliStatus,
        addDoctorPoliMapping,
        updateDoctorPoliMapping,
        deleteDoctorPoliMapping,
        toggleDoctorPoliMappingStatus,
        getDoctorsForPoli,
        logAudit,
        classes,
        activeClassId,
        setActiveClassId,
        addClass,
        importRoster,
        toggleUserActive,
        batchSetUsersActive,
        resetClassSimulation,
        createDosenUser
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
