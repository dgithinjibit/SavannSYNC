export enum ComplianceStatus {
  Compliant = 'Compliant',
  NonCompliant = 'Non-Compliant',
  Pending = 'Pending',
}

export enum ResourceType {
    Book = 'Book',
    Furniture = 'Furniture',
    TeachingAid = 'Teaching Aid',
}

export interface Resource {
    id: string;
    name: string;
    type: ResourceType;
    quantity: number;
    subject?: string; // e.g., 'English', 'Mathematics'
}

export interface Student {
  id: string;
  name: string;
}

export interface Class {
    id: string;
    name: string; // e.g., "PP1", "Grade 2"
    students: Student[];
    teacher: string; // Teacher's name
    resources: Resource[];
}

export interface School {
  id: string;
  name: string;
  county: string;
  ward: string;
  enrollment: number;
  teachers: number;
  studentTeacherRatio: number;
  textbookRatio: number;
  infrastructureStatus: 'Good' | 'Fair' | 'Poor';
  complianceStatus: ComplianceStatus;
  location: {
    lat: number;
    lng: number;
  };
  classes: Class[];
}

export enum AlertSeverity {
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export interface Alert {
  id: string;
  schoolId: string;
  schoolName: string;
  type: string;
  severity: AlertSeverity;
  description: string;
  timestamp: string;
}

export enum LedgerEntryType {
  FundDisbursement = 'FUND_DISBURSEMENT',
  Certification = 'CERTIFICATION',
  ResourceAllocation = 'RESOURCE_ALLOCATION',
}

export interface LedgerEntry {
  id: string;
  type: LedgerEntryType;
  details: string;
  amount?: number;
  timestamp: string;
  transactionHash: string;
}

export type ViewType = 'dashboard' | 'schools' | 'alerts' | 'ledger' | 'classes' | 'teacher_dashboard' | 'unassigned_teacher_dashboard';

export interface CountyMetrics {
  totalSchools: number;
  totalStudents: number;
  totalTeachers: number;
  overallCompliance: number; // percentage
}

export enum UserRole {
  SchoolHead = 'School Head',
  CountyOfficer = 'County Officer',
  ClassTeacher = 'Class Teacher',
  Teacher = 'Teacher',
}

export type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
} & (
  {
    role: UserRole.CountyOfficer;
    county: string;
    schoolId?: never;
    classId?: never;
  } | {
    role: UserRole.SchoolHead;
    schoolId: string;
    county?: never;
    classId?: never;
  } | {
    role: UserRole.ClassTeacher;
    schoolId: string;
    classId: string;
    county?: never;
  } | {
    role: UserRole.Teacher;
    schoolId: string;
    classId?: never;
    county?: never;
  }
);

export interface ComplianceRequest {
  id: string;
  schoolId: string;
  schoolName: string;
  requestTimestamp: string;
  status: 'Pending' | 'Approved';
}