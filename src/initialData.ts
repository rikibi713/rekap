import { StudentRecord } from "./types";

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: "stud-1",
    nama: "Budi Santoso",
    catatan: "Siswa berprestasi di bidang Matematika.",
    submittedAt: new Date(Date.now() - 3600000 * 48).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
    grades: {
      k4s1: { agama: 85, pkn: 88, indonesia: 82, matematika: 90, ipas: 84, seniRupa: 80, pjok: 85, bahasaDaerah: 78 },
      k4s2: { agama: 86, pkn: 89, indonesia: 85, matematika: 94, ipas: 86, seniRupa: 82, pjok: 87, bahasaDaerah: 80 },
      k5s1: { agama: 88, pkn: 90, indonesia: 86, matematika: 95, ipas: 88, seniRupa: 84, pjok: 88, bahasaDaerah: 82 },
      k5s2: { agama: 90, pkn: 91, indonesia: 88, matematika: 96, ipas: 90, seniRupa: 85, pjok: 90, bahasaDaerah: 83 },
      k6s1: { agama: 92, pkn: 93, indonesia: 90, matematika: 98, ipas: 91, seniRupa: 88, pjok: 92, bahasaDaerah: 85 },
    },
  },
  {
    id: "stud-2",
    nama: "Siti Aminah",
    catatan: "Sangat berbakat dalam Bahasa Indonesia.",
    submittedAt: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    grades: {
      k4s1: { agama: 92, pkn: 90, indonesia: 95, matematika: 80, ipas: 85, seniRupa: 88, pjok: 80, bahasaDaerah: 90 },
      k4s2: { agama: 94, pkn: 91, indonesia: 96, matematika: 82, ipas: 87, seniRupa: 89, pjok: 81, bahasaDaerah: 92 },
      k5s1: { agama: 95, pkn: 93, indonesia: 98, matematika: 84, ipas: 89, seniRupa: 91, pjok: 83, bahasaDaerah: 94 },
      k5s2: { agama: 96, pkn: 94, indonesia: 98, matematika: 85, ipas: 90, seniRupa: 92, pjok: 85, bahasaDaerah: 95 },
      k6s1: { agama: 98, pkn: 96, indonesia: 99, matematika: 88, ipas: 92, seniRupa: 95, pjok: 88, bahasaDaerah: 97 },
    },
  },
  {
    id: "stud-3",
    nama: "Rian Hidayat",
    catatan: "Aktif dalam kegiatan olahraga.",
    submittedAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    grades: {
      k4s1: { agama: 80, pkn: 82, indonesia: 78, matematika: 75, ipas: 80, seniRupa: 82, pjok: 92, bahasaDaerah: 76 },
      k4s2: { agama: 82, pkn: 84, indonesia: 80, matematika: 76, ipas: 82, seniRupa: 84, pjok: 94, bahasaDaerah: 78 },
      k5s1: { agama: 84, pkn: 85, indonesia: 82, matematika: 78, ipas: 84, seniRupa: 85, pjok: 95, bahasaDaerah: 80 },
      k5s2: { agama: 85, pkn: 87, indonesia: 84, matematika: 80, ipas: 85, seniRupa: 87, pjok: 96, bahasaDaerah: 81 },
      k6s1: { agama: 88, pkn: 89, indonesia: 86, matematika: 82, ipas: 88, seniRupa: 90, pjok: 98, bahasaDaerah: 84 },
    },
  },
];

const LOCAL_STORAGE_KEY = "rekap_nilai_siswa_data";

export function getStoredStudents(): StudentRecord[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_STUDENTS));
    return INITIAL_STUDENTS;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    console.error("Error loading student records", e);
    return INITIAL_STUDENTS;
  }
}

export function saveStoredStudents(students: StudentRecord[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(students));
}
