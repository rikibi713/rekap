import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  UserPen, 
  GraduationCap, 
  SearchCheck, 
  Bell, 
  X, 
  CheckCircle,
  School,
  Heart
} from "lucide-react";

import { StudentRecord, createEmptyGrades } from "./types";
import { getStoredStudents, saveStoredStudents } from "./initialData";
import StudentInputPanel from "./components/StudentInputPanel";
import TeacherPanel from "./components/TeacherPanel";
import CheckDataPanel from "./components/CheckDataPanel";

interface ToastNotification {
  id: string;
  message: string;
  visible: boolean;
}

export default function App() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [activeTab, setActiveTab] = useState<"siswa" | "guru" | "cek">("siswa");
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // Load and subscribe student records to localStorage
  useEffect(() => {
    const data = getStoredStudents();
    setStudents(data);
  }, []);

  const triggerToast = (message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = { id, message, visible: true };
    setToasts((prev) => [...prev, newToast]);

    // Autoclose after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.map(t => t.id === id ? { ...t, visible: false } : t));
    }, 5000);
    
    // Clean up
    setTimeout(() => {
      setToasts((prev) => prev.filter(t => t.id !== id));
    }, 5500);
  };

  const handleAddRecord = (newRecord: Omit<StudentRecord, "id" | "submittedAt" | "updatedAt">) => {
    const completeRecord: StudentRecord = {
      ...newRecord,
      id: "stud-" + Math.random().toString(36).substr(2, 9),
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updated = [completeRecord, ...students];
    setStudents(updated);
    saveStoredStudents(updated);
    
    // Trigger notification
    triggerToast(`Sukses! Data rapor atas nama Siswa "${newRecord.nama}" berhasil tersimpan.`);
  };

  const handleUpdateRecord = (id: string, updatedFields: Partial<StudentRecord>) => {
    const updated = students.map((s) => {
      if (s.id === id) {
        return {
          ...s,
          ...updatedFields,
          updatedAt: new Date().toISOString(),
        };
      }
      return s;
    });

    setStudents(updated);
    saveStoredStudents(updated);

    // Get student name for customized greeting
    const student = students.find(s => s.id === id);
    const name = updatedFields.nama || student?.nama || "Siswa";
    
    triggerToast(`Update Berhasil! Data Nilai "${name}" telah diperbarui secara real-time.`);
  };

  const handleDeleteRecord = (id: string) => {
    const student = students.find(s => s.id === id);
    const name = student?.nama || "Siswa";

    const updated = students.filter((s) => s.id !== id);
    setStudents(updated);
    saveStoredStudents(updated);

    triggerToast(`Data siswa "${name}" berhasil dihapus dari rekapitulasi.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex flex-col selection:bg-blue-100 selection:text-blue-900 pb-12">
      
      {/* Dynamic Toast Notifications (Alert Banner) */}
      <div className="fixed top-4 right-4 z-50 max-w-sm w-full space-y-2 pointer-events-none">
        <AnimatePresence>
          {toasts.filter(t => t.visible).map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="pointer-events-auto bg-slate-900 text-white p-4 rounded-xl shadow-lg border border-slate-800 flex items-start gap-3 relative"
            >
              <div className="bg-emerald-500/10 text-emerald-400 p-1.5 rounded-lg shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div className="flex-1 pr-4">
                <p className="text-xs font-semibold uppercase tracking-wider font-mono text-emerald-400 mb-0.5">NOTIFIKASI UPDATE</p>
                <p className="text-xs text-slate-200 leading-relaxed font-medium">{toast.message}</p>
              </div>
              <button
                onClick={() => {
                  setToasts((prev) => prev.filter(t => t.id !== toast.id));
                }}
                className="absolute top-2.5 right-2.5 p-1 text-slate-400 hover:text-white rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main Header Brand banner */}
      <header className="bg-white border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          {/* Logo & title */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 text-white rounded-xl shadow-md shadow-blue-500/10 shrink-0">
              <School className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 font-sans">Rekap Data Siswa</h1>
              <p className="text-xs text-slate-500 font-medium">Rekapitulasi Mandiri Kelas 4, 5 & 6 SD</p>
            </div>
          </div>

          {/* Core Tab Navigations */}
          <nav className="flex bg-slate-100 p-1 rounded-xl">
            <button
              id="tab-siswa-trigger"
              onClick={() => {
                setActiveTab("siswa");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition duration-200 cursor-pointer ${
                activeTab === "siswa"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-650 hover:text-slate-900"
              }`}
            >
              <UserPen className="w-3.5 h-3.5" />
              <span>1. Data Siswa</span>
            </button>

            <button
              id="tab-guru-trigger"
              onClick={() => {
                setActiveTab("guru");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition duration-200 cursor-pointer ${
                activeTab === "guru"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-650 hover:text-slate-900"
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>2. Panel Guru</span>
            </button>

            <button
              id="tab-cek-trigger"
              onClick={() => {
                setActiveTab("cek");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition duration-200 cursor-pointer ${
                activeTab === "cek"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-650 hover:text-slate-900"
              }`}
            >
              <SearchCheck className="w-3.5 h-3.5" />
              <span>3. Cek Data</span>
            </button>
          </nav>

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        
        {/* Decorative Alert Badge signaling update mechanism active */}
        <div className="mb-6 bg-blue-50/50 border border-blue-100 p-3.5 rounded-2xl flex items-center justify-between text-xs text-blue-800 gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex w-2 h-2 bg-blue-600 rounded-full animate-ping shrink-0"></span>
            <span className="font-medium">Fitur Notifikasi Sistem Aktif. Perubahan nilai dilacak secara instan.</span>
          </div>
          <span className="font-semibold text-blue-650 hidden md:inline-block font-mono bg-blue-100/60 px-2 py-0.5 rounded">TIPE: LOCAL MEMORY STORAGE</span>
        </div>

        {/* Tab contents with smooth framer fade animation */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "siswa" && (
              <StudentInputPanel onSaveRecord={handleAddRecord} />
            )}

            {activeTab === "guru" && (
              <TeacherPanel 
                students={students} 
                onUpdateRecord={handleUpdateRecord} 
                onDeleteRecord={handleDeleteRecord}
                onAddRecord={handleAddRecord}
              />
            )}

            {activeTab === "cek" && (
              <CheckDataPanel 
                students={students} 
                onUpdateRecord={handleUpdateRecord}
                showSuccessToast={triggerToast}
              />
            )}
          </motion.div>
        </AnimatePresence>

      </main>

      {/* Styled Human Footer */}
      <footer className="mt-12 text-center text-xs text-slate-400 font-sans space-y-1 max-w-xl mx-auto px-4 border-t border-slate-200 pt-6">
        <p className="font-semibold text-slate-500">Aplikasi Rekap Data Siswa Mandiri SD</p>
        <p className="text-slate-450 leading-relaxed font-medium">Bantu kelayakan cetak, ekspor data, dan manajemen nilai secara terpadu.</p>
        <p className="text-slate-400 pt-2 flex items-center justify-center gap-1">
          Dibuat dengan <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> untuk Pendidikan Indonesia
        </p>
      </footer>

    </div>
  );
}
