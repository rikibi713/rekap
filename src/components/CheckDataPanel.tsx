import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  User, 
  ArrowLeft, 
  CheckCircle2, 
  Award, 
  AlertCircle, 
  Edit3, 
  Check, 
  FileText,
  Clock,
  BookOpen,
  HelpCircle,
  TrendingUp,
  X
} from "lucide-react";
import { StudentRecord, SemesterKey, SemesterGrades, SUBJECT_LABELS, SEMESTER_LABELS } from "../types";

interface CheckDataPanelProps {
  students: StudentRecord[];
  onUpdateRecord: (id: string, updated: Partial<StudentRecord>) => void;
  showSuccessToast: (msg: string) => void;
}

export default function CheckDataPanel({ 
  students, 
  onUpdateRecord,
  showSuccessToast 
}: CheckDataPanelProps) {
  const [searchName, setSearchName] = useState("");
  const [verifiedStudent, setVerifiedStudent] = useState<StudentRecord | null>(null);
  const [authError, setAuthError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editGrades, setEditGrades] = useState<Record<SemesterKey, SemesterGrades> | null>(null);
  const [editActiveSemester, setEditActiveSemester] = useState<SemesterKey>("k4s1");
  const [editCatatan, setEditCatatan] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);

  const semesters: SemesterKey[] = ["k4s1", "k4s2", "k5s1", "k5s2", "k6s1"];
  const subjectsKeys = Object.keys(SUBJECT_LABELS) as Array<keyof SemesterGrades>;

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchName.trim()) {
      setAuthError("Harap masukkan nama lengkap Anda!");
      return;
    }

    // Direct case-insensitive whitespace-trimmed matching
    const trimmed = searchName.trim().toLowerCase();
    const match = students.find(s => s.nama.toLowerCase() === trimmed || s.nama.toLowerCase().replace(/\s+/g, '') === trimmed.replace(/\s+/g, ''));

    if (match) {
      setVerifiedStudent(match);
      setEditGrades(JSON.parse(JSON.stringify(match.grades)));
      setEditCatatan(match.catatan || "");
      setAuthError("");
    } else {
      setAuthError("Siswa tidak ditemukan! Pastikan nama lengkap diisikan persis seperti yang didaftarkan di Panel Pertama.");
      setVerifiedStudent(null);
    }
  };

  const calculateAverage = (stud: StudentRecord): number => {
    let sum = 0;
    let count = 0;
    semesters.forEach(sem => {
      subjectsKeys.forEach(sub => {
        const val = stud.grades[sem][sub];
        if (val !== undefined && val !== "") {
          sum += Number(val);
          count++;
        }
      });
    });
    return count > 0 ? parseFloat((sum / count).toFixed(1)) : 0;
  };

  const isSemesterComplete = (stud: StudentRecord, sem: SemesterKey): boolean => {
    return subjectsKeys.every(sub => {
      const val = stud.grades[sem][sub];
      return val !== undefined && val !== "";
    });
  };

  const handleGradeChange = (sem: SemesterKey, subject: keyof SemesterGrades, valueStr: string) => {
    if (!editGrades) return;
    
    let numericValue: number | "" = "";
    if (valueStr !== "") {
      const parsed = parseInt(valueStr, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 100) {
        numericValue = parsed;
      } else {
        return; // clamp
      }
    }

    setEditGrades(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        [sem]: {
          ...prev[sem],
          [subject]: numericValue
        }
      };
    });
  };

  const handleSaveSelfUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedStudent || !editGrades) return;

    setSaveLoading(true);

    // Simulate database saving transition
    setTimeout(() => {
      onUpdateRecord(verifiedStudent.id, {
        grades: editGrades,
        catatan: editCatatan,
        updatedAt: new Date().toISOString()
      });

      // Update current screen state
      const updatedRecord: StudentRecord = {
        ...verifiedStudent,
        grades: editGrades,
        catatan: editCatatan,
        updatedAt: new Date().toISOString()
      };
      
      setVerifiedStudent(updatedRecord);
      setIsEditing(false);
      setSaveLoading(false);
      
      // Call standard global Indonesian notification banner!
      showSuccessToast(`Nilai rapor atas nama ${verifiedStudent.nama} telah BERHASIL DIPERBARUI!`);
    }, 800);
  };

  const handleExitVerification = () => {
    setVerifiedStudent(null);
    setEditGrades(null);
    setSearchName("");
    setIsEditing(false);
  };

  return (
    <div id="check-data-panel-section" className="space-y-6">
      <AnimatePresence mode="wait">
        
        {/* Verification Login View */}
        {!verifiedStudent ? (
          <motion.div 
            key="verify-login"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="max-w-md mx-auto bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden"
          >
            <div className="bg-blue-600 px-6 py-8 text-white text-center space-y-2">
              <div className="inline-flex items-center justify-center p-3 bg-white/10 rounded-full mb-1">
                <Search className="w-6 h-6 text-blue-100" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">Portal Cek Nilai Mandiri</h2>
              <p className="text-xs text-blue-100/85">Cek kelengkapan nilai & edit kembali nilai rapor jika ada kesalahan.</p>
            </div>

            <form onSubmit={handleVerify} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  Nama Lengkap Siswa
                </label>
                <input
                  type="text"
                  value={searchName}
                  onChange={(e) => {
                    setSearchName(e.target.value);
                    setAuthError("");
                  }}
                  required
                  placeholder="Masukkan nama lengkap sesuai inputan pertama"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
                />
                {authError && (
                  <p className="text-xs text-red-500 mt-2 flex items-start gap-1">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
                    <span className="leading-normal">{authError}</span>
                  </p>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-slate-500 text-[11px] leading-relaxed">
                💡 <strong>Petunjuk Cek:</strong> Gunakan nama persis seperti profil demo seperti <code className="bg-slate-200 text-slate-800 px-1 py-0.5 rounded font-bold font-mono">Budi Santoso</code> atau <code className="bg-slate-200 text-slate-800 px-1 py-0.5 rounded font-bold font-mono">Siti Aminah</code> untuk melakukan pencarian uji coba.
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-3 px-4 rounded-xl transition duration-200 cursor-pointer shadow-sm shadow-blue-500/10"
              >
                Cari & Cek Data
              </button>
            </form>
          </motion.div>
        ) : (
          /* Active Student Dashboard Panel */
          <motion.div 
            key="verified-dashboard"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Upper control header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <button
                onClick={handleExitVerification}
                className="self-start text-xs font-semibold text-slate-600 hover:text-slate-800 flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 border border-slate-200 rounded-lg transition shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Kembali ke Pencarian
              </button>

              <div className="text-right text-xs text-slate-400 font-mono">
                Log Masuk Siswa: <strong>{verifiedStudent.nama}</strong>
              </div>
            </div>

            {/* Student Overview Bento */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* Profile Card */}
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white p-6 rounded-2xl shadow-sm space-y-3 relative overflow-hidden">
                <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 shrink-0 opacity-10">
                  <User className="w-44 h-44" />
                </div>
                <div>
                  <span className="text-[10px] font-bold tracking-widest font-mono uppercase bg-white/20 px-2 py-0.5 rounded-full">BIODATA VERIFIKASI</span>
                  <h3 className="text-xl font-bold font-sans tracking-tight mt-1">{verifiedStudent.nama}</h3>
                </div>
                
                <div className="pt-2 border-t border-white/20 text-xs text-blue-100 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Update: {new Date(verifiedStudent.updatedAt).toLocaleString("id-ID")}</span>
                </div>
              </div>

              {/* Rapor Average Score Metric */}
              <div className="bg-white border border-slate-200/60 p-6 rounded-2xl flex items-center justify-between shadow-xs">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-400">RATA-RATA KAPASITAS NILAI</span>
                  <p className="text-3xl font-extrabold text-slate-900 font-sans tracking-tight">
                    {calculateAverage(verifiedStudent)} <span className="text-xs text-slate-400 font-normal">/ 100</span>
                  </p>
                  <p className="text-xs text-emerald-600 flex items-center gap-1 font-medium mt-1">
                    <TrendingUp className="w-3.5 h-3.5" /> Evaluasi Akademik Baik
                  </p>
                </div>
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                  <Award className="w-8 h-8" />
                </div>
              </div>

              {/* Completeness Checklist summary */}
              <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-xs space-y-2">
                <span className="text-[10px] font-bold tracking-wider font-mono uppercase text-slate-400">STATUS KELENGKAPAN SEMESTER</span>
                
                <div className="space-y-1.5 pt-1">
                  {semesters.map(sem => {
                    const ok = isSemesterComplete(verifiedStudent, sem);
                    return (
                      <div key={sem} className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 text-[11px] font-sans font-medium">{SEMESTER_LABELS[sem]}</span>
                        <span className={`inline-flex px-1.5 py-0.5 rounded font-mono font-bold text-[9px] ${
                          ok ? "bg-emerald-100 text-emerald-800" : "bg-orange-100 text-orange-850"
                        }`}>
                          {ok ? "LENGKAP" : "BELUM KELAR"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Displaying Semester score grids or showing editor mode */}
            {!isEditing ? (
              <div className="bg-white rounded-2xl border border-slate-200/65 p-5 md:p-6 shadow-sm space-y-6">
                
                {/* Header card toolbar */}
                <div className="border-b border-dashed border-slate-100 pb-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 font-sans">Daftar Nilai Rapor Terinput</h3>
                    <p className="text-xs text-slate-500">Berikut adalah rincian record nilai Pendidikan Agama hingga Bahasa Daerah.</p>
                  </div>

                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setEditActiveSemester("k4s1");
                    }}
                    className="w-full sm:w-auto text-xs font-semibold px-4.5 py-2.5 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Perbarui / Edit Nilai Saya</span>
                  </button>
                </div>

                {/* Score breakdown grids per semester */}
                <div className="space-y-6">
                  {semesters.map(sem => {
                    const sGrades = verifiedStudent.grades[sem];
                    return (
                      <div key={sem} className="border border-slate-150 rounded-xl overflow-hidden shadow-xs">
                        <div className="bg-slate-50 border-b border-slate-150 px-4 py-3 flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-800 font-sans">{SEMESTER_LABELS[sem]}</span>
                          <span className="text-[10px] text-slate-500 font-mono">8 Mata Pelajaran</span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-x divide-y sm:divide-y-0 divide-slate-100">
                          {subjectsKeys.map(sub => {
                            const val = sGrades?.[sub];
                            const display = val !== undefined && val !== "" ? val : "-";
                            return (
                              <div key={sub} className="p-3 text-center bg-white space-y-1">
                                <p className="text-[10px] text-slate-500 font-medium truncate font-sans" title={SUBJECT_LABELS[sub]}>
                                  {SUBJECT_LABELS[sub]}
                                </p>
                                <p className={`text-sm font-bold font-mono ${
                                  val !== "" && Number(val) < 75 
                                    ? "text-rose-600" 
                                    : "text-slate-900"
                                }`}>
                                  {display}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>



              </div>
            ) : (
              /* STUDENT FORM EDITOR IN CHECK PANEL *
               * Allows students to amend their entries easily */
              <form onSubmit={handleSaveSelfUpdate} className="bg-white rounded-2xl border border-blue-200 p-5 md:p-6 shadow-sm space-y-6">
                
                {/* Header bar edit */}
                <div className="border-b border-dashed border-slate-100 pb-4.5 flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5 font-sans">
                      <span className="w-2.5 h-2.5 bg-blue-600 rounded-full animate-pulse"></span>
                      Mode Edit Mandiri Rapor
                    </h3>
                    <p className="text-xs text-slate-500">Amandemen kekeliruan nilai yang sebelumnya sudah Anda simpan.</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Selected Semester Navigation for edit */}
                <div className="space-y-4">
                  <div className="flex border-b border-slate-200 overflow-x-auto gap-1">
                    {semesters.map((sem) => {
                      const isActive = editActiveSemester === sem;
                      return (
                        <button
                          key={sem}
                          type="button"
                          onClick={() => setEditActiveSemester(sem)}
                          className={`whitespace-nowrap px-4 py-2 border-b-2 text-xs font-semibold transition duration-200 cursor-pointer ${
                            isActive 
                              ? "border-blue-600 text-blue-700" 
                              : "border-transparent text-slate-500 hover:text-slate-700"
                          }`}
                        >
                          {SEMESTER_LABELS[sem]}
                        </button>
                      );
                    })}
                  </div>

                  {/* Input Grid score inputs */}
                  <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-150">
                    <p className="text-xs text-slate-600 font-semibold mb-3 flex items-center gap-1.5 font-sans">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                      Ubah Isian Nilai {SEMESTER_LABELS[editActiveSemester]}
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {subjectsKeys.map((sub) => {
                        const val = editGrades?.[editActiveSemester]?.[sub];
                        return (
                          <div key={sub} className="bg-white p-3.5 rounded-lg border border-slate-200">
                            <label className="block text-[10px] font-bold text-slate-700 mb-1truncate" title={SUBJECT_LABELS[sub]}>
                              {SUBJECT_LABELS[sub]}
                            </label>
                            <input
                              type="number"
                              min={0}
                              max={100}
                              value={val === undefined ? "" : val}
                              onChange={(e) => handleGradeChange(editActiveSemester, sub, e.target.value)}
                              placeholder="Ketik nilai..."
                              className="w-full bg-slate-50 text-slate-900 text-center font-mono text-xs border border-slate-200 rounded py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>



                {/* Action buttons */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 hover:bg-slate-100 border border-slate-205 text-slate-600 text-xs font-semibold rounded-lg"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    disabled={saveLoading}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold text-xs rounded-lg shadow-sm flex items-center gap-1.5"
                  >
                    {saveLoading ? (
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent animate-spin rounded-full"></span>
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>Simpan & Perbarui Rapor</span>
                  </button>
                </div>

              </form>
            )}

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
