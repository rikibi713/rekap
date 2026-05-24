import React, { useState } from "react";
import { 
  Lock, 
  Search, 
  FileSpreadsheet, 
  Edit, 
  Trash2, 
  UserPlus, 
  ArrowLeft,
  X,
  Plus,
  ArrowUpDown,
  CheckCircle,
  FileText,
  AlertTriangle,
  ChevronRight,
  ShieldCheck,
  ChevronDown,
  BookOpen
} from "lucide-react";
import { StudentRecord, SemesterKey, SemesterGrades, SUBJECT_LABELS, SEMESTER_LABELS, createEmptyGrades } from "../types";
import { exportToExcel } from "../excelUtils";

interface TeacherPanelProps {
  students: StudentRecord[];
  onUpdateRecord: (id: string, updated: Partial<StudentRecord>) => void;
  onDeleteRecord: (id: string) => void;
  onAddRecord: (newRecord: Omit<StudentRecord, "id" | "submittedAt" | "updatedAt">) => void;
}

export default function TeacherPanel({ 
  students, 
  onUpdateRecord, 
  onDeleteRecord,
  onAddRecord 
}: TeacherPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    // Basic session persistence for convenience during testing
    return sessionStorage.getItem("is_teacher_authenticated") === "true";
  });
  const [passwordInput, setPasswordInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [activeEditSemester, setActiveEditSemester] = useState<SemesterKey>("k4s1");
  const [isAddingNew, setIsAddingNew] = useState(false);
  
  // State for quick adding new student profile
  const [newStudentName, setNewStudentName] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === "guru123") {
      setIsAuthenticated(true);
      setErrorMsg("");
      sessionStorage.setItem("is_teacher_authenticated", "true");
    } else {
      setErrorMsg("Password salah!");
      setPasswordInput("");
    }
  };

  const [filterCompleteness, setFilterCompleteness] = useState<"all" | "incomplete">("all");

  const isStudentIncomplete = (student: StudentRecord): boolean => {
    const semestersKey = Object.keys(student.grades) as SemesterKey[];
    const subjectsKeys = Object.keys(SUBJECT_LABELS) as Array<keyof SemesterGrades>;
    for (const sem of semestersKey) {
      for (const sub of subjectsKeys) {
        if (student.grades[sem][sub] === "" || student.grades[sem][sub] === undefined) {
          return true;
        }
      }
    }
    return false;
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("is_teacher_authenticated");
  };

  // Filter students
  const filteredStudents = students.filter(student => {
    const q = searchQuery.toLowerCase();
    const matchesSearch = student.nama.toLowerCase().includes(q);
    if (!matchesSearch) return false;

    if (filterCompleteness === "incomplete") {
      return isStudentIncomplete(student);
    }
    return true;
  });

  // Calculate some analytics
  const totalStudents = students.length;
  
  // Calculate average score per student
  const getStudentAverage = (student: StudentRecord): number => {
    let sum = 0;
    let count = 0;
    const semestersKey = Object.keys(student.grades) as SemesterKey[];
    const subjectsKeys = Object.keys(SUBJECT_LABELS) as Array<keyof SemesterGrades>;

    semestersKey.forEach(sem => {
      subjectsKeys.forEach(sub => {
        const val = student.grades[sem][sub];
        if (val !== undefined && val !== "") {
          sum += Number(val);
          count++;
        }
      });
    });

    return count > 0 ? parseFloat((sum / count).toFixed(1)) : 0;
  };

  // Find overall class top scorer
  const bestScorer = students.reduce<{ student: StudentRecord | null, avg: number }>((acc, curr) => {
    const avg = getStudentAverage(curr);
    if (avg > acc.avg) {
      return { student: curr, avg };
    }
    return acc;
  }, { student: null, avg: 0 });

  // Count records that have empty slots in grades
  const incompleteCount = students.filter(isStudentIncomplete).length;

  // Handle saving the edited student
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    if (!editingStudent.nama.trim()) {
      alert("Nama wajib diisi!");
      return;
    }

    onUpdateRecord(editingStudent.id, {
      nama: editingStudent.nama,
      catatan: editingStudent.catatan,
      grades: editingStudent.grades
    });
    setEditingStudent(null);
  };

  const handleEditGradeChange = (sem: SemesterKey, sub: keyof SemesterGrades, valStr: string) => {
    if (!editingStudent) return;
    
    let numericVal: number | "" = "";
    if (valStr !== "") {
      const parsed = parseInt(valStr, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 100) {
        numericVal = parsed;
      } else {
        return; // Reject invalid range edits
      }
    }

    setEditingStudent({
      ...editingStudent,
      grades: {
        ...editingStudent.grades,
        [sem]: {
          ...editingStudent.grades[sem],
          [sub]: numericVal
        }
      }
    });
  };

  const handleAddNewStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    onAddRecord({
      nama: newStudentName,
      catatan: "Ditambahkan manual oleh Guru.",
      grades: {
        k4s1: createEmptyGrades(),
        k4s2: createEmptyGrades(),
        k5s1: createEmptyGrades(),
        k5s2: createEmptyGrades(),
        k6s1: createEmptyGrades(),
      }
    });

    // Reset fields
    setNewStudentName("");
    setIsAddingNew(false);
  };

  // Login view layout
  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-8 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-slate-900 px-6 py-8 text-white text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-white/10 rounded-full mb-2">
            <Lock className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">Login Portal Guru</h2>
          <p className="text-xs text-slate-400">Masukkan kata sandi guru untuk memverifikasi wewenang akses.</p>
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kata Sandi Akses</label>
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setErrorMsg("");
              }}
              required
              placeholder="••••••••"
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl px-4 py-3 focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition"
            />
            {errorMsg && (
              <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {errorMsg}
              </p>
            )}
          </div>



          <button
            type="submit"
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm py-3 px-4 rounded-xl transition duration-200 cursor-pointer text-center"
          >
            Masuk Portal
          </button>
        </form>
      </div>
    );
  }

  // Logged-in dashboard view layout
  return (
    <div id="teacher-panel-section" className="space-y-6">
      
      {/* Upper bar with logout and actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-900 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <h2 className="text-2xl font-bold tracking-tight font-sans">Panel Rekapitulasi Guru</h2>
          </div>
          <p className="text-sm text-slate-500">Kumpulan biodata mandiri & rekap total nilai rapor yang diinput siswa.</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button 
            onClick={() => setIsAddingNew(true)}
            className="text-xs font-semibold px-4 py-2.5 bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 rounded-xl transition duration-200 flex items-center gap-1.5 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Tambah Siswa</span>
          </button>
          <button 
            onClick={handleLogout}
            className="text-xs font-semibold px-4 py-2.5 bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 rounded-xl transition duration-200 cursor-pointer"
          >
            LOGOUT
          </button>
        </div>
      </div>

      {/* Analytics Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl flex items-center gap-4.5 shadow-xs">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Siswa Terdaftar</p>
            <p className="text-2xl font-bold text-slate-950 font-sans">{totalStudents}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl flex items-center gap-4.5 shadow-xs">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium font-sans">Rata-Rata Tertinggi</p>
            <p className="text-2xl font-bold text-slate-950 font-sans">
              {bestScorer.student ? `${bestScorer.avg} / 100` : "0"}
            </p>
            {bestScorer.student && (
              <p className="text-[10px] text-slate-400 line-clamp-1">{bestScorer.student.nama}</p>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl flex items-center gap-4.5 shadow-xs">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-medium font-sans">Isian Nilai Belum Lengkap</p>
            <p className="text-2xl font-bold text-slate-950 font-sans">{incompleteCount}</p>
          </div>
        </div>
      </div>

      {/* Main Table & Filter Tools card */}
      <div className="bg-white rounded-2xl border border-slate-200/70 p-5 md:p-6 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
            {/* Search box */}
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama siswa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50/50 text-slate-900 placeholder:text-slate-400 text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-blue-100 transition"
              />
            </div>

            {/* Incomplete Filter Badges */}
            <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 justify-start">
              <button
                type="button"
                onClick={() => setFilterCompleteness("all")}
                className={`text-xs font-semibold px-4 py-2 rounded-lg transition-all cursor-pointer ${
                  filterCompleteness === "all"
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                Semua ({students.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterCompleteness("incomplete")}
                className={`text-xs font-semibold px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  filterCompleteness === "incomplete"
                    ? "bg-amber-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Belum Lengkap ({students.filter(isStudentIncomplete).length})
              </button>
            </div>
          </div>

          {/* Excel Export triggered with stylish button */}
          <button
            onClick={() => exportToExcel(filteredStudents)}
            className="w-full lg:w-auto bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl px-4 py-2.5 flex items-center justify-center gap-2 transition duration-200 shadow-sm cursor-pointer shrink-0"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Ekspor Data ke Excel (.XLS)</span>
          </button>
        </div>

        {/* List Table Container (Scroll wrapper for high responsiveness) */}
        {filteredStudents.length === 0 ? (
          <div className="text-center py-12 bg-slate-50/50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-sm">
            <Search className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            Tidak ada data siswa ditemukan.
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 text-slate-600 border-b border-slate-150 font-medium font-sans">
                    <th className="py-3 px-4 text-center w-12">No</th>
                    <th className="py-3 px-4 leading-tight text-left">Identitas Siswa</th>
                    <th className="py-3 px-4 text-center w-32">Rerata Nilai</th>
                    <th className="py-3 px-4 text-center w-36">Status Isian</th>
                    <th className="py-3 px-4 text-center w-32">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {filteredStudents.map((stud, idx) => {
                    const avg = getStudentAverage(stud);
                    const isIncomplete = isStudentIncomplete(stud);
                    return (
                      <tr key={stud.id} className="hover:bg-slate-50/20 transition">
                        <td className="py-3 px-4 text-center font-mono text-xs text-slate-400">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900 font-sans text-sm">{stud.nama}</p>
                          <p className="text-[10px] text-slate-400 font-mono">Dibuat: {new Date(stud.submittedAt).toLocaleDateString("id-ID")}</p>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-flex px-2.5 py-1 text-xs font-semibold rounded-full font-mono ${
                            avg >= 85 
                              ? "bg-emerald-50 text-emerald-800" 
                              : avg >= 75 
                                ? "bg-blue-50 text-blue-800"
                                : "bg-amber-50 text-amber-800"
                          }`}>
                            {avg}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {isIncomplete ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              Belum Lengkap
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Lengkap
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingStudent(JSON.parse(JSON.stringify(stud))); // deep clone
                                setActiveEditSemester("k4s1");
                              }}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition"
                              title="Edit Data & Nilai"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Apakah Anda yakin ingin menghapus data atas nama ${stud.nama}?`)) {
                                  onDeleteRecord(stud.id);
                                }
                              }}
                              className="p-1.5 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition"
                              title="Hapus Data"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block md:hidden space-y-3">
              {filteredStudents.map((stud, idx) => {
                const avg = getStudentAverage(stud);
                const isIncomplete = isStudentIncomplete(stud);
                return (
                  <div key={stud.id} className="border border-slate-200 bg-white p-4 rounded-xl space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900 text-sm flex items-center gap-1.5 leading-tight">
                          <span className="text-[10px] bg-slate-100 text-slate-500 font-mono px-1 rounded">{idx + 1}</span>
                          {stud.nama}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {isIncomplete ? (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                              Belum Lengkap
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              Lengkap
                            </span>
                          )}
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 text-xs font-bold rounded-full font-mono shrink-0 ${
                        avg >= 85 
                          ? "bg-emerald-50 text-emerald-700" 
                          : avg >= 75 
                            ? "bg-blue-50 text-blue-700"
                            : "bg-amber-50 text-amber-700"
                      }`}>
                        {avg} Avg
                      </span>
                    </div>



                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                      <span className="text-[10px] text-slate-400 font-mono">Diperbarui: {new Date(stud.updatedAt).toLocaleDateString("id-ID")}</span>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingStudent(JSON.parse(JSON.stringify(stud)));
                            setActiveEditSemester("k4s1");
                          }}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition text-[11px] font-semibold"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Hapus data ${stud.nama}?`)) {
                              onDeleteRecord(stud.id);
                            }
                          }}
                          className="p-1.5 bg-red-50 text-red-600 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* MODAL overlay: Adding New Student Manual Entry */}
      {isAddingNew && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-100 overflow-hidden shadow-xl animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="font-bold text-sm tracking-wider uppercase font-mono">Profil Siswa Baru</h3>
              <button 
                onClick={() => setIsAddingNew(false)}
                className="p-1 hover:bg-white/15 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddNewStudent} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Nama Lengkap Siswa</label>
                <input
                  type="text"
                  required
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="Contoh: Muhammad Akhyar"
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-xl px-4.5 py-3 focus:outline-none focus:ring-4 focus:ring-blue-100 transition"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-4 py-2.5 hover:bg-slate-50 border border-slate-200 font-semibold text-xs rounded-xl text-slate-600 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2.5 bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs rounded-xl flex items-center gap-1 shadow-sm shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Simpan Profil Siswa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL overlay: Full Edit Student Record & Grades Panel */}
      {editingStudent && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full border border-slate-100 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Edit className="w-4 h-4 text-blue-400" />
                <h3 className="font-bold text-sm tracking-wide font-sans md:text-base">MENGUPDATE DATA & NILAI RAPOR</h3>
              </div>
              <button 
                onClick={() => setEditingStudent(null)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Scrollable Content Container */}
            <form onSubmit={handleSaveEdit} className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Row 1: Profile metadata */}
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    value={editingStudent.nama}
                    onChange={(e) => setEditingStudent({ ...editingStudent, nama: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Row 2: Semester Navigation inside Edit Form */}
              <div className="space-y-4">
                <div className="flex border-b border-slate-200 overflow-x-auto gap-1">
                  {(["k4s1", "k4s2", "k5s1", "k5s2", "k6s1"] as SemesterKey[]).map((sem) => {
                    const isActive = activeEditSemester === sem;
                    return (
                      <button
                        key={sem}
                        type="button"
                        onClick={() => setActiveEditSemester(sem)}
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

                {/* Subject Inputs based on selected edit semester */}
                <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                  <p className="text-xs text-slate-600 font-medium mb-3 flex items-center gap-1.5 font-sans">
                    <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                    Input Nilai {SEMESTER_LABELS[activeEditSemester]}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {(Object.keys(SUBJECT_LABELS) as Array<keyof SemesterGrades>).map((sub) => {
                      const val = editingStudent.grades[activeEditSemester]?.[sub];
                      return (
                        <div key={sub} className="bg-white p-3 rounded-lg border border-slate-200/80">
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1 truncate" title={SUBJECT_LABELS[sub]}>
                            {SUBJECT_LABELS[sub]}
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={val === undefined ? "" : val}
                            onChange={(e) => handleEditGradeChange(activeEditSemester, sub, e.target.value)}
                            placeholder="Mampir nilai..."
                            className="w-full bg-slate-50 text-slate-900 text-center font-mono text-xs border border-slate-200 rounded py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-150 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 hover:bg-slate-50 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 text-white hover:bg-blue-700 font-semibold text-xs rounded-lg shadow-sm"
                >
                  Simpan Perubahan
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
