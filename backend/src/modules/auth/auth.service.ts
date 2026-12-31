import { pool } from '../../db/pool.js';
import { hash, compare } from 'bcryptjs';

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  universityId: string;
  enrollmentNumber: string;
  program: string;
  admissionYear: number;
  graduationYear: number;
  academicYear: number;
  semester: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthUser {
  studentId: string;
  fullName: string;
  email: string;
}

export async function registerStudent(input: RegisterInput): Promise<AuthUser> {
  const fullName = input.fullName.trim();
  const email = input.email.trim().toLowerCase();
  const universityId = input.universityId.trim();
  const enrollmentNumber = input.enrollmentNumber.trim();
  const program = input.program.trim();

  if (
    !fullName || !email || !input.password ||
    !universityId || !enrollmentNumber || !program
  ) {
    throw new Error('All required fields must be filled.');
  }

  if (fullName.length > 150) throw new Error('Full name cannot exceed 150 characters.');
  if (universityId.length > 50) throw new Error('University ID cannot exceed 50 characters.');
  if (enrollmentNumber.length > 50) throw new Error('Enrollment number cannot exceed 50 characters.');
  if (email.length > 255) throw new Error('Email cannot exceed 255 characters.');
  if (program.length > 100) throw new Error('Program cannot exceed 100 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email.');
  if (input.password.length < 8) throw new Error('Password must contain at least 8 characters.');

  if (
    !Number.isInteger(input.admissionYear) || input.admissionYear < 2000 || input.admissionYear > 2100 ||
    !Number.isInteger(input.graduationYear) || input.graduationYear < input.admissionYear ||
    !Number.isInteger(input.academicYear) || input.academicYear < 1 || input.academicYear > 6 ||
    !Number.isInteger(input.semester) || input.semester < 1 || input.semester > 12
  ) {
    throw new Error('Please provide valid academic details.');
  }

  const passwordHash = await hash(input.password, 10);
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const studentResult = await client.query(
      `INSERT INTO students (
        university_id, enrollment_number, official_email,
        full_name, program, admission_year, graduation_year,
        academic_year, semester
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id`,
      [
        universityId, enrollmentNumber, email, fullName,
        program, input.admissionYear, input.graduationYear,
        input.academicYear, input.semester
      ]
    );

    const studentId = String(studentResult.rows[0].id);

    const userResult = await client.query(
      `INSERT INTO auth_users (student_id, full_name, email, password_hash)
       VALUES ($1,$2,$3,$4)
       RETURNING student_id, full_name, email`,
      [studentId, fullName, email, passwordHash]
    );

    await client.query('COMMIT');

    const user = userResult.rows[0];

    return {
      studentId: String(user.student_id),
      fullName: user.full_name,
      email: user.email
    };
  } catch (error) {
    await client.query('ROLLBACK');

    if (
      error instanceof Error &&
      'code' in error &&
      (error as { code: string }).code === '23505'
    ) {
      throw new Error('This university ID, enrollment number, or email is already registered.');
    }

    throw error;
  } finally {
    client.release();
  }
}

export async function loginStudent(input: LoginInput): Promise<AuthUser> {
  const email = input.email.trim().toLowerCase();

  const result = await pool.query(
    `SELECT student_id, full_name, email, password_hash
     FROM auth_users WHERE LOWER(email) = $1`,
    [email]
  );

  if (result.rows.length === 0) {
    throw new Error('Invalid email or password.');
  }

  const user = result.rows[0];
  const passwordMatches = await compare(input.password, user.password_hash);

  if (!passwordMatches) {
    throw new Error('Invalid email or password.');
  }

  return {
    studentId: String(user.student_id),
    fullName: user.full_name,
    email: user.email
  };
}