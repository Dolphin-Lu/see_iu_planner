import type { Semester } from '~/frontend/types/course';

export const CEA_SEMESTERS: Semester[] = [
  {
    semester: "Năm 1 – Học kỳ 1 (Freshman - Sem 1)",
    courses: [
      { code: "MA001IU", name: "Calculus 1", credits: 4, prereq: [], coreq: [] },
      { code: "PH013IU", name: "Physics 1 (Mechanics)", credits: 2, prereq: [], coreq: [] },
      { code: "EN007IU", name: "Writing AE1", credits: 2, prereq: [], coreq: [] },
      { code: "EN008IU", name: "Listening AE1", credits: 2, prereq: [], coreq: [] },
      { code: "EEAC001IU", name: "Materials Science & Engineering", credits: 3, prereq: [], coreq: [] },
      { code: "EE050IU", name: "Intro to Computer for Engineers", credits: 3, prereq: [], coreq: [] },
      { code: "PT001IU", name: "Physical Training 1", credits: 0, nonCredit: true, prereq: [], coreq: [] }
    ]
  },
  {
    semester: "Năm 1 – Học kỳ 2 (Freshman - Sem 2)",
    courses: [
      { code: "MA003IU", name: "Calculus 2", credits: 4, prereq: ["MA001IU"], coreq: [] },
      { code: "PH014IU", name: "Physics 2 (Thermodynamics)", credits: 2, prereq: [], coreq: [] },
      { code: "MA027IU", name: "Applied Linear Algebra", credits: 2, prereq: [], coreq: [] },
      { code: "EN011IU", name: "Writing AE2", credits: 2, prereq: ["EN007IU"], coreq: [] },
      { code: "EN012IU", name: "Speaking AE2", credits: 2, prereq: ["EN008IU"], coreq: [] },
      { code: "EE049IU", name: "Introduction to EE", credits: 3, prereq: [], coreq: [] },
      { code: "PE021IU", name: "General Laws", credits: 3, prereq: [], coreq: [] },
      { code: "PT002IU", name: "Physical Training 2", credits: 0, nonCredit: true, prereq: [], coreq: [] }
    ]
  },
  {
    semester: "Năm 2 – Học kỳ 1 (Sophomore - Sem 1)",
    courses: [
      { code: "PE015IU", name: "Philosophy of Marxism and Leninism", credits: 3, prereq: [], coreq: [] },
      { code: "EEAC021IU", name: "Mathematics for Engineers", credits: 4, prereq: ["MA003IU"], coreq: [] },
      { code: "EE051IU", name: "Principles of EE 1", credits: 3, prereq: ["MA001IU"], coreq: ["EE052IU"] },
      { code: "EE052IU", name: "Principles of EE 1 Lab", credits: 1, prereq: [], coreq: ["EE051IU"] },
      { code: "EE057IU", name: "Programming for Engineers", credits: 3, prereq: ["MA001IU"], coreq: ["EE058IU"] },
      { code: "EE058IU", name: "Programming for Engineers Lab", credits: 1, prereq: [], coreq: ["EE057IU"] },
      { code: "PE016IU", name: "Political Economics of Marxism and Leninism", credits: 2, prereq: [], coreq: ["PE015IU"] }
    ]
  },
  {
    semester: "Năm 2 – Học kỳ 2 (Sophomore - Sem 2)",
    courses: [
      { code: "MA026IU", name: "Probability & Random Process", credits: 3, prereq: ["MA003IU"], coreq: [] },
      { code: "MA024IU", name: "Differential Equations", credits: 4, prereq: ["MA003IU"], coreq: [] },
      { code: "PH012IU", name: "Physics 4 (Optics & Atomics)", credits: 2, prereq: ["PH013IU"], coreq: [] },
      { code: "EE055IU", name: "Principles of EE 2", credits: 3, prereq: ["EE051IU", "EEAC021IU"], coreq: ["EE056IU"] },
      { code: "EE056IU", name: "Principles of EE 2 Lab", credits: 1, prereq: [], coreq: ["EE055IU"] },
      { code: "PE017IU", name: "Scientific Socialism", credits: 2, prereq: ["PE015IU", "PE016IU"], coreq: [] },
      { code: "EE053IU", name: "Digital Logic Design", credits: 3, prereq: [], coreq: ["EE054IU"] },
      { code: "EE054IU", name: "Digital Logic Design Lab", credits: 1, prereq: [], coreq: ["EE053IU"] }
    ]
  },
  {
    semester: "Năm 3 – Học kỳ 1 (Junior - Sem 1)",
    courses: [
      { code: "EE088IU", name: "Signals & Systems", credits: 3, prereq: ["EE055IU"], coreq: ["EE089IU"] },
      { code: "EE089IU", name: "Signals & Systems Lab", credits: 1, prereq: [], coreq: ["EE088IU"] },
      { code: "EE083IU", name: "Micro-processing Systems", credits: 3, prereq: ["EE053IU", "EE057IU"], coreq: ["EE084IU"] },
      { code: "EE084IU", name: "Micro-processing Systems Lab", credits: 1, prereq: ["EE053IU", "EE057IU"], coreq: ["EE083IU"] },
      { code: "EE010IU", name: "Electromagnetic Theory", credits: 3, prereq: ["EEAC021IU"], coreq: [] },
      { code: "EE090IU", name: "Electronics Devices", credits: 3, prereq: ["EE051IU"], coreq: ["EE091IU"] },
      { code: "EE091IU", name: "Electronics Devices Lab", credits: 1, prereq: [], coreq: ["EE090IU"] },
      { code: "PE018IU", name: "History of Vietnamese Communist Party", credits: 2, prereq: ["PE015IU", "PE016IU", "PE017IU"], coreq: [] }
    ]
  },
  {
    semester: "Năm 3 – Học kỳ 2 (Junior - Sem 2)",
    courses: [
      { code: "EEAC010IU", name: "Electric Machine", credits: 3, prereq: ["EE055IU"], coreq: [] },
      { code: "EEAC006IU", name: "Programmable Logic Control (PLC)", credits: 3, prereq: ["EE053IU"], coreq: ["EEAC007IU"] },
      { code: "EEAC007IU", name: "Programmable Logic Control Lab", credits: 1, prereq: ["EE053IU"], coreq: ["EEAC006IU"] },
      { code: "EE130IU", name: "Capstone Design 1", credits: 2, prereq: [], coreq: [] },
      { code: "EEAC020IU", name: "Theory of Automatic Control", credits: 4, prereq: ["MA024IU"], coreq: [] },
      { code: "PE022IU", name: "Engineering Ethics and Critical Thinking", credits: 3, prereq: [], coreq: [] },
      { code: "PE019IU", name: "Ho Chi Minh's Thoughts", credits: 2, prereq: ["PE015IU", "PE016IU", "PE017IU"], coreq: [] }
    ]
  },
  {
    semester: "Năm 4 – Học kỳ 1 (Senior - Sem 1)",
    courses: [
      { code: "EE131IU", name: "Capstone Design 2", credits: 2, prereq: ["EE130IU"], coreq: [] },
      { code: "EEAC-E1", name: "AC Elective Course 01", credits: 4, prereq: [], coreq: [] },
      { code: "EEAC004IU", name: "PC Based Control and SCADA System", credits: 3, prereq: ["EE083IU"], coreq: ["EEAC005IU"] },
      { code: "EEAC005IU", name: "PC Based Control and SCADA System Lab", credits: 1, prereq: ["EE083IU"], coreq: ["EEAC004IU"] },
      { code: "XX---IU", name: "General Elective", credits: 3, prereq: [], coreq: [] },
      { code: "EEAC008IU", name: "Sensors and Instrumentation", credits: 3, prereq: ["EE055IU"], coreq: ["EEAC022IU"] },
      { code: "EEAC022IU", name: "Sensors and Instrumentation Lab", credits: 1, prereq: [], coreq: ["EEAC008IU"] }
    ]
  },
  {
    semester: "Năm 4 – Học kỳ 2 (Senior - Sem 2)",
    courses: [
      { code: "EE107IU", name: "Senior Project", credits: 2, prereq: [], coreq: [] },
      { code: "EE114IU", name: "Entrepreneurship", credits: 3, prereq: [], coreq: [] },
      { code: "EEAC-E2", name: "AC Elective Course 02", credits: 3, prereq: [], coreq: [] },
      { code: "EEAC-E3", name: "AC Elective Course 03", credits: 3, prereq: [], coreq: [] },
      { code: "EEAC-E4", name: "AC Elective Course 04", credits: 3, prereq: [], coreq: [] },
      { code: "EEAC-E5", name: "AC Elective Course 05", credits: 3, prereq: [], coreq: [] }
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
