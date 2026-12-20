import { COURSE_CATEGORIES } from '~/shared/types/extraction';

const NULLABLE_STRING = { type: 'STRING', nullable: true };
const STRING_LIST = { type: 'ARRAY', items: { type: 'STRING' } };

const COURSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    code: { type: 'STRING' },
    name: { type: 'STRING' },
    credits: { type: 'NUMBER' },
    prerequisites: STRING_LIST,
    corequisites: STRING_LIST,
    category: { type: 'STRING', enum: [...COURSE_CATEGORIES] },
    electiveGroup: NULLABLE_STRING,
    note: NULLABLE_STRING,
  },
  required: ['code', 'name', 'credits', 'prerequisites', 'corequisites', 'category'],
};

const SEMESTER_SCHEMA = {
  type: 'OBJECT',
  properties: {
    label: { type: 'STRING' },
    order: { type: 'INTEGER' },
    courses: { type: 'ARRAY', items: COURSE_SCHEMA },
  },
  required: ['label', 'order', 'courses'],
};

const SESSION_SCHEMA = {
  type: 'OBJECT',
  properties: {
    courseCode: { type: 'STRING' },
    courseName: { type: 'STRING' },
    group: NULLABLE_STRING,
    credits: { type: 'NUMBER', nullable: true },
    classId: NULLABLE_STRING,
    dayOfWeek: { type: 'INTEGER' },
    startPeriod: { type: 'INTEGER' },
    periodCount: { type: 'INTEGER' },
    room: NULLABLE_STRING,
    startDate: NULLABLE_STRING,
    endDate: NULLABLE_STRING,
  },
  required: ['courseCode', 'courseName', 'dayOfWeek', 'startPeriod', 'periodCount'],
};

export const GEMINI_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    kind: { type: 'STRING', enum: ['curriculum', 'timetable', 'unknown'] },
    confidence: { type: 'NUMBER' },
    warnings: STRING_LIST,
    curriculum: {
      type: 'OBJECT',
      nullable: true,
      properties: {
        program: NULLABLE_STRING,
        cohort: NULLABLE_STRING,
        semesters: { type: 'ARRAY', items: SEMESTER_SCHEMA },
      },
      required: ['semesters'],
    },
    timetable: {
      type: 'OBJECT',
      nullable: true,
      properties: {
        term: NULLABLE_STRING,
        sessions: { type: 'ARRAY', items: SESSION_SCHEMA },
      },
      required: ['sessions'],
    },
  },
  required: ['kind', 'confidence', 'warnings'],
};
