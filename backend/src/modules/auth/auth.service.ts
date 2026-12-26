import { pool } from '../../db/pool.js';
import { hash, compare } from 'bcryptjs';

export interface RegisterInput {
  fullName: string;
  studentId?: string;
  email: string;
  password: string;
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

  if (!fullName || !email || !input.password) {
    throw new Error('All required fields must be filled.');
  }

  if (fullName.length > 150) {
    throw new Error('Full name cannot exceed 150 characters.');
  }

  if (input.password.length < 8) {
    throw new Error('Password must contain at least 8 characters.');
  }

  const existingUser = await pool.query(
    'SELECT student_id FROM auth_users WHERE LOWER(email) = $1',
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new Error('This email is already registered.');
  }

  const passwordHash = await hash(input.password, 10);

  const result = await pool.query(
    `INSERT INTO auth_users (full_name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING student_id, full_name, email`,
    [fullName, email, passwordHash]
  );

  const user = result.rows[0];

  return {
    studentId: user.student_id,
    fullName: user.full_name,
    email: user.email,
  };
}

export async function loginStudent(input: LoginInput): Promise<AuthUser> {
  const email = input.email.trim().toLowerCase();

  const result = await pool.query(
    `SELECT student_id, full_name, email, password_hash
     FROM auth_users
     WHERE LOWER(email) = $1`,
    [email]
  );

  if (result.rows.length === 0) {
    throw new Error('Invalid email or password.');
  }

  const user = result.rows[0];

  const passwordMatches = await compare(
    input.password,
    user.password_hash
  );

  if (!passwordMatches) {
    throw new Error('Invalid email or password.');
  }

  return {
    studentId: user.student_id,
    fullName: user.full_name,
    email: user.email,
  };
}