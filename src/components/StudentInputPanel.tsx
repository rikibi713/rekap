import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, 
  BookOpen, 
  Sparkles, 
  Send, 
  CheckCircle2, 
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Clock,
  Plus,
  Minus,
  Check,
  PenTool,
  RotateCcw,
  BookMarked,
  Info
} from "lucide-react";
import { 
  StudentRecord, 
  SemesterKey, 
  SemesterGrades, 
  createEmptyRecord, 
  SUBJECT_LABELS, 
  SEMESTER_LABELS 
} from "../types";

interface StudentInputPanelProps {
  onSaveRecord: (record: Omit<StudentRecord, "id" | "submittedAt" | "updatedAt">) => void;
}

// Subject styling & icon configuration
const SUBJECT_DETAILS: Record<keyof SemesterGrades, { icon: string; color: string; bgColor: string; borderColor: string }> = {
  agama: { icon: "🕋", color: "text-amber-600", bgColor: "bg-amber-50", borderColor: "border-amber-200" },
  pkn: { icon: "🏛️", color: "text-red-600", bgColor: "bg-red-50", borderColor: "border-red-200" },
  indonesia: { icon: "📝", color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-200" },
  matematika: { icon: "📐", color: "text-purple-600", bgColor: "bg-purple-50", borderColor: "border-purple-200" },
  ipas: { icon: "🔬", color: "text-emerald-600", bgColor: "bg-emerald-50", borderColor: "border-emerald-200" },
  seniRupa: { icon: "🎨", color: "text-rose-600", bgColor: "bg-rose-50", borderColor: "border-rose-200" },
  pjok: { icon: "⚽", color: "text-orange-600", bgColor: "bg-orange-50", borderColor: "border-orange-200" },
  bahasaDaerah: { icon: "🗣️", color: "text-indigo-600", bgColor: "bg-indigo-50", borderColor: "border-indigo-200" },
};

export default function StudentInputPanel({ onSaveRecord }: StudentInputPanelProps) {
  const [formData, setFormData] = useState(() => createEmptyRecord());
  const [activeSemester, setActiveSemester] = useState<SemesterKey>("k4s1");
  const [nameError, setNameError] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [successAnimation, setSuccessAnimation] = useState(false);

  const semesters: SemesterKey[] = ["k4s1", "k4s2", "k5s1", "k5s2", "k6s1"];
  const subjectsKeys = Object.keys(SUBJECT_LABELS) as Array<keyof SemesterGrades>;

  // Check progress
  const getSemesterProgress = (sem: SemesterKey) => {
    const grades = formData.grades[sem];
    let count = 0;
    subjectsKeys.forEach((k) => {
      const val = grades[k];
      if (val !== undefined && val !== "") count++;
    });
    return { filled: count, total: subjectsKeys.length };
  };

  const handleBaseChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === "nama") {
      setNameError("");
    }
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGradeChange = (sem: SemesterKey, subject: keyof SemesterGrades, valueStr: string) => {
    let errorMsg = "";
    let numericValue: number | "" = "";

    if (valueStr !== "") {
      const parsed = parseInt(valueStr, 10);
      if (isNaN(parsed)) {
        errorMsg = "Wajib angka";
      } else if (parsed < 0 || parsed > 100) {
        errorMsg = "Skala nilai wajib 0 - 100";
      } else {
        numericValue = parsed;
      }
    }

    const key = `${sem}_${subject}`;
    setValidationErrors((prev) => {
      const updated = { ...prev };
      if (errorMsg) {
        updated[key] = errorMsg;
      } else {
        delete updated[key];
      }
      return updated;
    });

    setFormData((prev) => ({
      ...prev,
      grades: {
        ...prev.grades,
        [sem]: {
          ...prev.grades[sem],
          [subject]: numericValue,
        },
      },
    }));
  };

  const adjustGrade = (sem: SemesterKey, subject: keyof SemesterGrades, amount: number) => {
    const currentVal = formData.grades[sem][subject];
    let baseVal = typeof currentVal === "number" ? currentVal : 80;
    let newVal = baseVal + amount;
    if (newVal < 0) newVal = 0;
    if (newVal > 100) newVal = 100;
    handleGradeChange(sem, subject, String(newVal));
  };

  const isFormValid = () => {
    let valid = true;
    if (!formData.nama.trim()) {
      setNameError("Nama Lengkap wajib diisi!");
      valid = false;
    }
    if (Object.keys(validationErrors).length > 0) {
      valid = false;
    }
    return valid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid()) {
      const firstError = Object.keys(validationErrors)[0];
      if (firstError) {
        const [sem] = firstError.split("_") as [SemesterKey, string];
        setActiveSemester(sem);
      }
      return;
    }

    onSaveRecord(formData);
    
    setSuccessAnimation(true);
    setTimeout(() => {
      setSuccessAnimation(false);
      setFormData(createEmptyRecord());
      setActiveSemester("k4s1");
    }, 2800);
  };

  const handleAutoFill = () => {
    const filledGrades = { ...formData.grades };
    semesters.forEach((sem) => {
      subjectsKeys.forEach((sub) => {
        filledGrades[sem][sub] = Math.floor(Math.random() * (98 - 80 + 1)) + 80;
      });
    });
    setFormData((prev) => ({
      ...prev,
      grades: filledGrades,
    }));
    setValidationErrors({});
  };

  const nextSemester = () => {
    const currentIndex = semesters.indexOf(activeSemester);
    if (currentIndex < semesters.length - 1) {
      setActiveSemester(semesters[currentIndex + 1]);
    }
  };

  const prevSemester = () => {
    const currentIndex = semesters.indexOf(activeSemester);
    if (currentIndex > 0) {
      setActiveSemester(semesters[currentIndex - 1]);
    }
  };

  return (
    <div id="student-input-panel-section" className="space-y-6">
      <AnimatePresence>
        {successAnimation && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-4 shadow-sm mx-auto max-w-lg mb-6"
          >
            <div className="flex justify-center">
              <div className="bg-emerald-100 p-3.5 rounded-full text-emerald-600 animate-bounce">
                <CheckCircle2 className="w-12 h-12" />
              </div>
            </div>
            <h3 className="text-xl font-bold text-emerald-950 font-sans">
              Data Nilai Berhasil Dikirim!
            </h3>
            <p className="text-sm text-emerald-800 leading-relaxed font-sans">
              Terima kasih, <strong>{formData.nama}</strong>. Data rapor Anda telah tersimpan dengan aman ke dalam rekapitulasi nilai sistem secara real-time.
            </p>
            <div className="text-xs text-emerald-500 font-mono mt-2">
              Mengembalikan ke formulir penginputan baru...
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!successAnimation && (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-5 md:p-8 shadow-xs space-y-6 md:space-y-8">
          
          {/* Header */}
          <div className="border-b border-slate-100 pb-5">
            <div className="flex items-center gap-1.5 text-blue-600 mb-1">
              <Sparkles className="w-4 h-4 animate-pulse shrink-0" />
              <span className="text-xs font-bold tracking-wider font-mono uppercase bg-blue-50 px-2 py-0.5 rounded text-blue-700">PORTAL INPUT MANDIRI</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight font-sans">Input Nilai Rapor Mandiri</h2>
            <p className="text-xs md:text-sm text-slate-500">Formulir pengisian nilai yang dioptimalkan untuk perangkat mobile dan desktop.</p>
          </div>

          {/* Section 1: Profil Siswa - Beautiful Narrower/Simplified Container */}
          <div className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-120">
            <h3 className="text-xs font-bold text-slate-700 tracking-wider font-sans uppercase flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">1</span>
              Identitas Nama Siswa
            </h3>
            
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5 font-sans">
                <User className="w-3.5 h-3.5 text-slate-400" />
                Nama Lengkap Siswa <span className="text-red-500 font-bold">*</span>
              </label>
              <input
                type="text"
                name="nama"
                value={formData.nama}
                onChange={handleBaseChange}
                required
                placeholder="Tuliskan nama lengkap Anda..."
                className={`w-full bg-white text-slate-900 placeholder:text-slate-400 text-sm border ${
                  nameError ? "border-red-400 focus:ring-red-100" : "border-slate-200 focus:ring-blue-100"
                } rounded-xl px-4 py-3 focus:outline-none focus:ring-4 transition duration-200`}
              />
              {nameError && (
                <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {nameError}
                </p>
              )}
            </div>
          </div>

          {/* Section 2: Input Nilai Per Semester */}
          <div className="space-y-5">
            <h3 className="text-xs font-bold text-slate-700 tracking-wider font-sans uppercase flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold">2</span>
              Isi Nilai Rapor Sesuai Semester
            </h3>

            {/* Visual Steps-based Semester Indicator */}
            <div className="relative">
              {/* Progress Line */}
              <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-200 -translate-y-1/2 z-0 hidden md:block"></div>
              
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4 z-10 relative">
                {semesters.map((sem, index) => {
                  const isActive = activeSemester === sem;
                  const { filled, total } = getSemesterProgress(sem);
                  const isFullyFilled = filled === total;
                  const isStarted = filled > 0;

                  return (
                    <button
                      key={sem}
                      type="button"
                      onClick={() => setActiveSemester(sem)}
                      className={`relative z-10 flex flex-col md:flex-row items-center gap-2.5 p-3 rounded-xl border font-sans text-xs transition duration-200 cursor-pointer ${
                        isActive 
                          ? "bg-blue-600 border-blue-600 text-white shadow-xs shadow-blue-500/20" 
                          : isFullyFilled 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/70"
                            : isStarted
                              ? "bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100/70"
                              : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {/* Step Badge */}
                      <span className={`flex items-center justify-center w-5 h-5 rounded-full shrink-0 text-[10px] font-bold font-mono ${
                        isActive 
                          ? "bg-white text-blue-600" 
                          : isFullyFilled 
                            ? "bg-emerald-500 text-white" 
                            : isStarted
                              ? "bg-amber-500 text-white"
                              : "bg-slate-100 text-slate-500"
                      }`}>
                        {isFullyFilled ? <Check className="w-3 h-3" /> : index + 1}
                      </span>

                      {/* Info label */}
                      <div className="text-center md:text-left min-w-0 flex-1">
                        <div className={`font-semibold truncate leading-none ${isActive ? "text-white" : "text-slate-800"}`}>
                          {SEMESTER_LABELS[sem].replace("Kelas ", "K").replace(" - Semester ", " S")}
                        </div>
                        <div className={`text-[10px] mt-0.5 font-medium ${isActive ? "text-blue-100" : "text-slate-450"}`}>
                          {filled} dari {total} Nilai
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SUBJECT INPUT LIST - Highly mobile optimized row designs */}
            <div className="bg-slate-50/60 rounded-2xl border border-slate-250 p-4 md:p-6 space-y-4">
              
              {/* Semester info bar */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <BookMarked className="w-4 h-4 text-blue-600" />
                  <h4 className="text-xs md:text-sm font-bold text-slate-800 font-sans">
                    Lembar Nilai: {SEMESTER_LABELS[activeSemester]}
                  </h4>
                </div>
                <div className="text-[10px] text-slate-400 font-medium flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-200">
                  <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>Tips: Gunakan tombol angka di bawah untuk mengisi cepat!</span>
                </div>
              </div>

              {/* Subject list columns / rows */}
              <div className="space-y-3">
                {subjectsKeys.map((sub, idx) => {
                  const key = `${activeSemester}_${sub}`;
                  const errorMsg = validationErrors[key];
                  const value = formData.grades[activeSemester][sub];
                  const details = SUBJECT_DETAILS[sub];

                  return (
                    <div 
                      key={sub} 
                      className="bg-white p-3.5 md:p-4 rounded-xl border border-slate-220 shadow-2xs hover:border-slate-300 transition-all duration-150"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        
                        {/* Left: Subject Name & Emojis */}
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 flex items-center justify-center rounded-xl text-lg shrink-0 ${details.bgColor} border ${details.borderColor}`}>
                            {details.icon}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800 leading-tight">
                              {SUBJECT_LABELS[sub]}
                            </p>
                            <p className="text-[10px] text-slate-400 font-medium mt-0.5 mt-0.5">
                              Pelajaran ke-{idx + 1} • Skala 0-100
                            </p>
                          </div>
                        </div>

                        {/* Right: Controller Section */}
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto shrink-0">
                          
                          {/* Stepper Input component */}
                          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80 justify-between sm:justify-start">
                            {/* Minus Button */}
                            <button
                              type="button"
                              onClick={() => adjustGrade(activeSemester, sub, -1)}
                              className="w-10 h-10 flex items-center justify-center rounded-lg bg-white shadow-2xs hover:bg-slate-50 text-slate-600 border border-slate-200 font-bold active:scale-90 transition cursor-pointer shrink-0"
                            >
                              <Minus className="w-3.5 h-3.5 stroke-[3px]" />
                            </button>

                            {/* Center Value box */}
                            <input
                              type="number"
                              min={0}
                              max={100}
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={value}
                              onChange={(e) => handleGradeChange(activeSemester, sub, e.target.value)}
                              placeholder="0"
                              className={`w-16 bg-transparent text-slate-900 font-semibold font-mono text-center text-lg border-0 focus:ring-0 focus:outline-none placeholder:text-slate-300`}
                            />

                            {/* Plus Button */}
                            <button
                              type="button"
                              onClick={() => adjustGrade(activeSemester, sub, 1)}
                              className="w-10 h-10 flex items-center justify-center rounded-lg bg-white shadow-2xs hover:bg-slate-50 text-slate-600 border border-slate-200 font-bold active:scale-90 transition cursor-pointer shrink-0"
                            >
                              <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                            </button>
                          </div>

                          {/* Quick Preset Buttons Row */}
                          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 scroller-hide shrink-0 justify-between sm:justify-start">
                            {[75, 80, 85, 90, 95, 100].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => handleGradeChange(activeSemester, sub, String(preset))}
                                className={`text-[11px] font-bold font-mono px-2.5 py-1.5 rounded-lg border transition duration-150 cursor-pointer ${
                                  value === preset 
                                    ? "bg-blue-600 text-white border-blue-600 shadow-3xs" 
                                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50/50 hover:text-blue-700 hover:border-blue-300"
                                }`}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>

                        </div>

                      </div>

                      {/* Error validations */}
                      {errorMsg && (
                        <p className="text-[10px] text-red-500 mt-2 flex items-center gap-1 bg-red-50 px-2 py-1 rounded border border-red-100">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{errorMsg}</span>
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Bottom Semester Navigation Action Buttons */}
              <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-200 gap-2">
                <button
                  type="button"
                  onClick={prevSemester}
                  disabled={activeSemester === "k4s1"}
                  className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl border border-slate-250 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed cursor-pointer transition"
                >
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>Semester Sebelumnya</span>
                </button>

                <button
                  type="button"
                  onClick={nextSemester}
                  disabled={activeSemester === "k6s1"}
                  className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-xl bg-slate-900 border border-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-slate-900 disabled:cursor-not-allowed cursor-pointer transition"
                >
                  <span>Semester Berikutnya</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </button>
              </div>

            </div>
          </div>



          {/* Submission Panel */}
          <div className="pt-5 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-2.5 text-xs text-slate-500 max-w-sm sm:max-w-md">
              <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>Pastikan seluruh nilai rapor yang Anda inputkan telah sesuai dengan lembar rapor fisik Anda sebelum mengirim data.</span>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl px-6 py-4 transition duration-250 shadow-sm shadow-blue-500/20 active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Kirim Rekap Nilai</span>
            </button>
          </div>

        </form>
      )}
    </div>
  );
}
