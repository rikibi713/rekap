export interface SemesterGrades {
  agama: number | "";
  pkn: number | "";
  indonesia: number | "";
  matematika: number | "";
  ipas: number | "";
  seniRupa: number | "";
  pjok: number | "";
  bahasaDaerah: number | "";
}

export type SemesterKey = "k4s1" | "k4s2" | "k5s1" | "k5s2" | "k6s1";

export interface StudentRecord {
  id: string;
  nama: string;
  catatan?: string;
  submittedAt: string;
  updatedAt: string;
  grades: Record<SemesterKey, SemesterGrades>;
}

export const SUBJECT_LABELS: Record<keyof SemesterGrades, string> = {
  agama: "Pendidikan Agama",
  pkn: "Pendidikan Pancasila (PKN)",
  indonesia: "Bahasa Indonesia",
  matematika: "Matematika",
  ipas: "IPAS (IPA & IPS)",
  seniRupa: "Seni Rupa",
  pjok: "PJOK",
  bahasaDaerah: "Bahasa Daerah",
};

export const SEMESTER_LABELS: Record<SemesterKey, string> = {
  k4s1: "Kelas 4 - Semester 1",
  k4s2: "Kelas 4 - Semester 2",
  k5s1: "Kelas 5 - Semester 1",
  k5s2: "Kelas 5 - Semester 2",
  k6s1: "Kelas 6 - Semester 1",
};

export function createEmptyGrades(): SemesterGrades {
  return {
    agama: "",
    pkn: "",
    indonesia: "",
    matematika: "",
    ipas: "",
    seniRupa: "",
    pjok: "",
    bahasaDaerah: "",
  };
}

export function createEmptyRecord(): Omit<StudentRecord, "id" | "submittedAt" | "updatedAt"> {
  return {
    nama: "",
    catatan: "",
    grades: {
      k4s1: createEmptyGrades(),
      k4s2: createEmptyGrades(),
      k5s1: createEmptyGrades(),
      k5s2: createEmptyGrades(),
      k6s1: createEmptyGrades(),
    },
  };
}
