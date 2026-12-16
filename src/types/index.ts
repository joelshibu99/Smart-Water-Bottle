/**
 * TypeScript types for LMS Student Mobile App
 * Aligned with backend API response structures per STUDENT_MOBILE_REQUIREMENTS.md
 */

/** Login API user object - used for auth and student lookup */
export interface AuthUser {
  id: string;
  college_id: string;
  name: string;
  email: string;
  role: string;
  avatar: string | null;
  academic_year_id?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
  login_user_details?:any;
}

/** Student details from login API response */
export interface StudentLoginDetails {
  id: string;
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  college_id: string;
  academic_year_id?: string;
  avatar?: string | null;
  [key: string]: unknown;
}

/** Login API response - POST /api/auth/student-login-by-email */
export interface LoginResponse {
  success?: boolean;
  data?: {
    token?: string;
    userId?: string;
    requirePasswordReset?: boolean;
    student_details?: StudentLoginDetails;
  };
  message?: string;
}

/** Student profile from GET /api/students/{id} */
export interface Student {
  id: string;
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  academic_year_name?: string;
  course_id: string;
  course_name: string;
  semester_id: string;
  semester_name: string;
  is_active: boolean;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  guardian_name?: string;
  guardian_phone?: string;
  avatar?: string;
  enrollment_date?: string;
}

/** Marks record from GET /api/marks - matches API snake_case response */
export interface Mark {
  id: string;
  student_id: string;
  semester_id: string;
  academic_year: string;
  internal1?: number | string;
  internal2?: number | string;
  model?: number | string;
  final?: number | string;
  attendance_percentage?: number | string;
  grade?: string;
  assignment?: number | string;
  student_name?: string;
  semester_name?: string;
  entered_at?: string;
  updated_at?: string;
  /** Display: subject name, or semester when no subject */
  subjectName?: string;
}

/** Marks API response - { success, data: { data: [...], pagination } } */
export interface MarksResponse {
  success?: boolean;
  data?: {
    data: Mark[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

/** Attendance record - FULL_DAY | HALF_DAY | ABSENT */
export type AttendanceStatus = 'FULL_DAY' | 'HALF_DAY' | 'ABSENT';

export interface AttendanceRecord {
  studentId: string;
  status: AttendanceStatus;
  date: string;
  subjectId: string;
  subjectName?: string;
}

/** Profile update request - partial, snake_case per API */
export interface ProfileUpdateRequest {
  first_name?: string;
  last_name?: string;
  email?: string;
  password?: string;
  phone?: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  address?: string;
  guardian_name?: string;
  guardian_phone?: string;
}


export interface StudentProfile{
  id: string;
    student_id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
    academic_year_name: string;
    course_id: string;
    course_name: string;
    semester_id: string;
    semester_name: string;
    is_active: boolean;
    date_of_birth: string;
    gender: string;
    address: string;
    guardian_name: string;
    guardian_phone: string;
    avatar: string;
    enrollment_date: string;
}