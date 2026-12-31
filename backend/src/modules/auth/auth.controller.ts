import { FastifyReply, FastifyRequest } from 'fastify';
import { registerStudent, loginStudent } from './auth.service.js';

interface RegisterBody {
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

interface LoginBody {
  email: string;
  password: string;
}

export async function register(
  request: FastifyRequest<{ Body: RegisterBody }>,
  reply: FastifyReply
) {
  try {
    const user = await registerStudent(request.body);

    const token = await reply.jwtSign({
      studentId: user.studentId,
      email: user.email,
    });

    return reply.code(201).send({
      success: true,
      message: 'Registration successful.',
      user,
      token,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Registration failed.';

    const statusCode = message.includes('already registered') ? 409 : 400;

    return reply.code(statusCode).send({
      success: false,
      message,
    });
  }
}

export async function login(
  request: FastifyRequest<{ Body: LoginBody }>,
  reply: FastifyReply
) {
  try {
    const user = await loginStudent(request.body);

    const token = await reply.jwtSign({
      studentId: user.studentId,
      email: user.email,
    });

    return reply.send({
      success: true,
      message: 'Login successful.',
      user,
      token,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Login failed.';

    return reply.code(401).send({
      success: false,
      message,
    });
  }
}