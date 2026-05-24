import { StudentRecord, SUBJECT_LABELS, SEMESTER_LABELS } from "./types";

export function exportToExcel(students: StudentRecord[]) {
  const semestersOrder = ["k4s1", "k4s2", "k5s1", "k5s2", "k6s1"] as const;
  const subjectsOrder = ["agama", "pkn", "indonesia", "matematika", "ipas", "seniRupa", "pjok", "bahasaDaerah"] as const;

  // Build HTML Content for excel compatibility
  let html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">`;
  html += `
  <head>
    <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
    <style>
      table { border-collapse: collapse; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; font-size: 11pt; }
      th { border: 1px solid #94A3B8; padding: 10px; text-align: center; }
      td { border: 1px solid #CBD5E1; padding: 8px 10px; text-align: left; }
      .header-main { background-color: #0F172A; color: #FFFFFF; font-weight: bold; font-size: 12pt; }
      .header-semester { background-color: #1E3A8A; color: #FFFFFF; font-weight: bold; text-align: center; }
      .header-subject { background-color: #F1F5F9; color: #334155; font-weight: bold; font-size: 10pt; }
      .student-name { font-weight: bold; color: #0F172A; }
      .score-cell { text-align: right; font-family: Consolas, monospace; }
      .meta-cell { color: #64748B; font-size: 9pt; }
      .text-center { text-align: center; }
      h2 { font-family: 'Segoe UI', sans-serif; color: #0F172A; margin-bottom: 5px; }
      h4 { font-family: 'Segoe UI', sans-serif; color: #475569; margin-top: 0; margin-bottom: 20px; }
    </style>
  </head>
  <body>
    <h2>REKAPITULASI DATA DAN NILAI RAPOR SISWA</h2>
    <h4>Tanggal Unduh: ${new Date().toLocaleDateString("id-ID", { dateStyle: "long" })}</h4>
    
    <table>
      <thead>
        <!-- Row 1: Main Headers and Semesters Merge -->
        <tr>
          <th rowspan="2" class="header-main">No</th>
          <th rowspan="2" class="header-main">Nama Lengkap</th>
          ${semestersOrder
            .map(
              (sem) =>
                `<th colspan="${subjectsOrder.length}" class="header-semester">${SEMESTER_LABELS[sem]}</th>`
            )
            .join("")}
          <th rowspan="2" class="header-main">Catatan</th>
          <th rowspan="2" class="header-main">Terakhir Diperbarui</th>
        </tr>
        
        <!-- Row 2: Subjects Under Each Semester -->
        <tr>
          ${semestersOrder
            .map(() =>
              subjectsOrder
                .map((sub) => `<th class="header-subject">${SUBJECT_LABELS[sub]}</th>`)
                .join("")
            )
            .join("")}
        </tr>
      </thead>
      <tbody>
  `;

  students.forEach((student, index) => {
    html += `<tr>`;
    html += `<td class="text-center">${index + 1}</td>`;
    html += `<td class="student-name">${student.nama}</td>`;

    // Add subject scores per semester
    semestersOrder.forEach((sem) => {
      const semGrades = student.grades[sem];
      subjectsOrder.forEach((sub) => {
        const score = semGrades?.[sub];
        const displayScore = score !== undefined && score !== "" ? score : "-";
        html += `<td class="score-cell">${displayScore}</td>`;
      });
    });

    html += `<td>${student.catatan || "-"}</td>`;
    html += `<td class="meta-cell">${new Date(student.updatedAt).toLocaleString("id-ID")}</td>`;
    html += `</tr>`;
  });

  html += `
      </tbody>
    </table>
  </body>
  </html>
  `;

  // Create document download trigger
  const blob = new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  
  // Format filename cleanly: rekap_nilai_siswa_YYYY-MM-DD.xls
  const dateStr = new Date().toISOString().split("T")[0];
  link.download = `rekap_nilai_siswa_${dateStr}.xls`;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
