import type { Semester } from '~/frontend/types/course';

export const ET_SEMESTERS: Semester[] = [
  {
    semester: "Năm 1 – Học kỳ 1 (Freshman - Sem 1)",
    courses: [
      { code: "MA001IU", name: "Calculus 1", credits: 4, prereq: [], coreq: [] },
      { code: "PH013IU", name: "Physics 1 (Mechanics)", credits: 2, prereq: [], coreq: [] },
      { code: "CH011IU", name: "Chemistry for Engineers", credits: 3, prereq: [], coreq: ["CH012IU"] },
      { code: "CH012IU", name: "Chemistry Laboratory", credits: 1, prereq: [], coreq: ["CH011IU"] },
      { code: "EN007IU", name: "Writing AE1", credits: 2, prereq: [], coreq: [] },
      { code: "EN008IU", name: "Listening AE1", credits: 2, prereq: [], coreq: [] },
      { code: "EE050IU", name: "Intro to Computer for Engineers", credits: 3, prereq: [], coreq: [] },
      { code: "PT001IU", name: "Physical Training 1", credits: 0, nonCredit: true, prereq: [], coreq: [] }
    ]
  },
  {
    semester: "Năm 1 – Học kỳ 2 (Freshman - Sem 2)",
    courses: [
      { code: "MA003IU", name: "Calculus 2", credits: 4, prereq: ["MA001IU"], coreq: [] },
      { code: "MA027IU", name: "Applied Linear Algebra", credits: 2, prereq: [], coreq: [] },
      { code: "PH014IU", name: "Physics 2 (Thermodynamics)", credits: 2, prereq: [], coreq: [] },
      { code: "PE021IU", name: "General Laws", credits: 3, prereq: [], coreq: [] },
      { code: "EN011IU", name: "Writing AE2", credits: 2, prereq: ["EN007IU"], coreq: [] },
      { code: "EN012IU", name: "Speaking AE2", credits: 2, prereq: ["EN008IU"], coreq: [] },
      { code: "EE049IU", name: "Introduction to EE", credits: 3, prereq: [], coreq: [] },
      { code: "PT002IU", name: "Physical Training 2", credits: 0, nonCredit: true, prereq: [], coreq: [] }
    ]
  },
  {
    semester: "Năm 2 – Học kỳ 1 (Sophomore - Sem 1)",
    courses: [
      { code: "MA023IU", name: "Calculus 3", credits: 4, prereq: ["MA003IU"], coreq: [] },
      { code: "PH015IU", name: "Physics 3 (Electricity & Magnetism)", credits: 3, prereq: ["PH013IU"], coreq: ["PH016IU"] },
      { code: "PH016IU", name: "Physics 3 Lab", credits: 1, prereq: [], coreq: ["PH015IU"] },
      { code: "EE051IU", name: "Principles of EE 1", credits: 3, prereq: ["MA001IU"], coreq: ["EE052IU"] },
      { code: "EE052IU", name: "Principles of EE 1 Lab", credits: 1, prereq: [], coreq: ["EE051IU"] },
      { code: "EE057IU", name: "Programming for Engineers", credits: 3, prereq: ["MA001IU"], coreq: ["EE058IU"] },
      { code: "EE058IU", name: "Programming for Engineers Lab", credits: 1, prereq: [], coreq: ["EE057IU"] },
      { code: "PE015IU", name: "Philosophy of Marxism and Leninism", credits: 3, prereq: [], coreq: [] }
    ]
  },
  {
    semester: "Năm 2 – Học kỳ 2 (Sophomore - Sem 2)",
    courses: [
      { code: "MA024IU", name: "Differential Equations", credits: 4, prereq: ["MA003IU"], coreq: [] },
      { code: "MA026IU", name: "Probability & Random Process", credits: 3, prereq: ["MA003IU"], coreq: [] },
      { code: "EE055IU", name: "Principles of EE 2", credits: 3, prereq: ["EE051IU", "MA023IU"], coreq: ["EE056IU"] },
      { code: "EE056IU", name: "Principles of EE 2 Lab", credits: 1, prereq: [], coreq: ["EE055IU"] },
      { code: "EE053IU", name: "Digital Logic Design", credits: 3, prereq: [], coreq: ["EE054IU"] },
      { code: "EE054IU", name: "Digital Logic Design Lab", credits: 1, prereq: [], coreq: ["EE053IU"] },
      { code: "PE016IU", name: "Political Economics of Marxism and Leninism", credits: 2, prereq: [], coreq: ["PE015IU"] }
    ]
  },
  {
    semester: "Năm 3 – Học kỳ 1 (Junior - Sem 1)",
    courses: [
      { code: "EE088IU", name: "Signals & Systems", credits: 3, prereq: ["EE055IU"], coreq: ["EE089IU"] },
      { code: "EE089IU", name: "Signals & Systems Lab", credits: 1, prereq: [], coreq: ["EE088IU"] },
      { code: "EE083IU", name: "Micro-processing Systems", credits: 3, prereq: ["EE053IU", "EE057IU"], coreq: ["EE084IU"] },
      { code: "EE084IU", name: "Micro-processing Systems Lab", credits: 1, prereq: ["EE053IU", "EE057IU"], coreq: ["EE083IU"] },
      { code: "EE010IU", name: "Electromagnetic Theory", credits: 3, prereq: ["MA023IU"], coreq: [] },
      { code: "PE017IU", name: "Scientific Socialism", credits: 2, prereq: ["PE015IU", "PE016IU"], coreq: [] },
      { code: "EE090IU", name: "Electronics Devices", credits: 3, prereq: ["EE051IU"], coreq: ["EE091IU"] },
      { code: "EE091IU", name: "Electronics Devices Lab", credits: 1, prereq: [], coreq: ["EE090IU"] }
    ]
  },
  {
    semester: "Năm 3 – Học kỳ 2 (Junior - Sem 2)",
    courses: [
      { code: "EE092IU", name: "Digital Signal Processing", credits: 3, prereq: ["EE088IU"], coreq: ["EE093IU"] },
      { code: "EE093IU", name: "Digital Signal Processing Lab", credits: 1, prereq: ["EE088IU"], coreq: ["EE092IU"] },
      { code: "EE068IU", name: "Principles of Com. Systems", credits: 3, prereq: ["EE088IU", "MA026IU"], coreq: ["EE115IU"] },
      { code: "EE115IU", name: "Principles of Com. Systems Lab", credits: 1, prereq: [], coreq: ["EE068IU"] },
      { code: "EE130IU", name: "Capstone Design 1", credits: 2, prereq: [], coreq: [] },
      { code: "PH012IU", name: "Physics 4 (Optics & Atomics)", credits: 2, prereq: ["PH013IU"], coreq: [] },
      { code: "PE022IU", name: "Engineering Ethics and Critical Thinking", credits: 3, prereq: [], coreq: [] },
      { code: "PE018IU", name: "History of Vietnamese Communist Party", credits: 2, prereq: ["PE015IU", "PE016IU", "PE017IU"], coreq: [] }
    ]
  },
  {
    semester: "Năm 4 – Học kỳ 1 (Senior - Sem 1)",
    courses: [
      { code: "EE131IU", name: "Capstone Design 2", credits: 2, prereq: ["EE130IU"], coreq: [] },
      { code: "EE079IU", name: "Power Electronics", credits: 3, prereq: ["EE090IU"], coreq: ["EEAC003IU"] },
      { code: "EEAC003IU", name: "Power Electronics Lab", credits: 1, prereq: ["EE090IU"], coreq: ["EE079IU"] },
      { code: "XX---IU", name: "General Elective", credits: 3, prereq: [], coreq: [] },
      { code: "PE019IU", name: "Ho Chi Minh's Thoughts", credits: 2, prereq: ["PE015IU", "PE016IU", "PE017IU"], coreq: [] },
      { code: "EE-E1", name: "EE Elective Course 01", credits: 4, prereq: [], coreq: [] },
      { code: "EE119IU", name: "Telecommunication Network", credits: 3, prereq: ["EE088IU", "EE068IU"], coreq: ["EE120IU"] },
      { code: "EE120IU", name: "Telecommunication Network Lab", credits: 1, prereq: ["EE088IU", "EE068IU"], coreq: ["EE119IU"] }
    ]
  },
  {
    semester: "Năm 4 – Học kỳ 2 (Senior - Sem 2)",
    courses: [
      { code: "EE107IU", name: "Senior Project", credits: 2, prereq: [], coreq: [] },
      { code: "EE-E2", name: "EE Elective Course 02", credits: 4, prereq: [], coreq: [] },
      { code: "EE-E3", name: "EE Elective Course 03", credits: 3, prereq: [], coreq: [] },
      { code: "EE-E4", name: "EE Elective Course 04", credits: 3, prereq: [], coreq: [] },
      { code: "EE114IU", name: "Entrepreneurship", credits: 3, prereq: [], coreq: [] }
    ]
  },
  {
    semester: "Năm 5 – Thực tập & Luận văn (Final Year)",
    courses: [
      { code: "EE112IU", name: "Summer Internship", credits: 3, prereq: [], coreq: [] },
      { code: "EE097IU", name: "Thesis", credits: 10, prereq: ["EE107IU"], coreq: [] }
    ]
  }
];
