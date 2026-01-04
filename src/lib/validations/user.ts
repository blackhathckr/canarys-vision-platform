/**
 * User Validation Schemas
 *
 * Zod schemas for user-related operations including
 * registration, login, profile updates, and user management.
 */

import { z } from 'zod';
import { UserRole } from '@prisma/client';

// ============================================================================
// CONSTANTS
// ============================================================================

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 100;
const NAME_MIN_LENGTH = 2;
const NAME_MAX_LENGTH = 50;

// ============================================================================
// BASE SCHEMAS
// ============================================================================

/**
 * Email validation schema
 */
export const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Invalid email address')
  .max(255, 'Email must be less than 255 characters')
  .toLowerCase()
  .trim();

/**
 * Password validation schema
 */
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .max(PASSWORD_MAX_LENGTH, `Password must be less than ${PASSWORD_MAX_LENGTH} characters`)
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain at least one uppercase letter, one lowercase letter, and one number'
  );

/**
 * Simple password schema (less strict, for development)
 */
export const simplePasswordSchema = z
  .string()
  .min(6, 'Password must be at least 6 characters')
  .max(PASSWORD_MAX_LENGTH, `Password must be less than ${PASSWORD_MAX_LENGTH} characters`);

/**
 * Name validation schema
 */
export const nameSchema = z
  .string()
  .min(NAME_MIN_LENGTH, `Name must be at least ${NAME_MIN_LENGTH} characters`)
  .max(NAME_MAX_LENGTH, `Name must be less than ${NAME_MAX_LENGTH} characters`)
  .trim();

/**
 * User role validation schema
 */
export const userRoleSchema = z.nativeEnum(UserRole);

// ============================================================================
// AUTHENTICATION SCHEMAS
// ============================================================================

/**
 * User registration schema
 */
export const registerSchema = z
  .object({
    email: emailSchema,
    password: simplePasswordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    firstName: nameSchema,
    lastName: nameSchema,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterInput = z.infer<typeof registerSchema>;

/**
 * User login schema
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Password reset request schema
 */
export const passwordResetRequestSchema = z.object({
  email: emailSchema,
});

export type PasswordResetRequestInput = z.infer<typeof passwordResetRequestSchema>;

/**
 * Password reset schema
 */
export const passwordResetSchema = z
  .object({
    token: z.string().min(1, 'Reset token is required'),
    password: simplePasswordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type PasswordResetInput = z.infer<typeof passwordResetSchema>;

/**
 * Change password schema
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: simplePasswordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

// ============================================================================
// PROFILE SCHEMAS
// ============================================================================

/**
 * User profile update schema
 */
export const updateProfileSchema = z.object({
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  avatar: z.string().url('Invalid avatar URL').optional().nullable(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

// ============================================================================
// ADMIN USER MANAGEMENT SCHEMAS
// ============================================================================

/**
 * Create user schema (admin only)
 */
export const createUserSchema = z.object({
  email: emailSchema,
  password: simplePasswordSchema,
  firstName: nameSchema,
  lastName: nameSchema,
  role: userRoleSchema.optional().default('MEMBER'),
  isActive: z.boolean().optional().default(true),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

/**
 * Update user schema (admin only)
 */
export const updateUserSchema = z.object({
  email: emailSchema.optional(),
  firstName: nameSchema.optional(),
  lastName: nameSchema.optional(),
  role: userRoleSchema.optional(),
  isActive: z.boolean().optional(),
  avatar: z.string().url('Invalid avatar URL').optional().nullable(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

/**
 * User query parameters schema
 */
export const userQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  search: z.string().optional(),
  role: userRoleSchema.optional(),
  isActive: z
    .string()
    .optional()
    .transform((val) => {
      if (val === 'true') return true;
      if (val === 'false') return false;
      return undefined;
    }),
  sortBy: z.enum(['createdAt', 'firstName', 'lastName', 'email', 'role', 'lastLogin']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

export type UserQueryInput = z.infer<typeof userQuerySchema>;

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Validate and parse user registration data
 */
export function validateRegister(data: unknown): RegisterInput {
  return registerSchema.parse(data);
}

/**
 * Validate and parse user login data
 */
export function validateLogin(data: unknown): LoginInput {
  return loginSchema.parse(data);
}

/**
 * Validate and parse profile update data
 */
export function validateProfileUpdate(data: unknown): UpdateProfileInput {
  return updateProfileSchema.parse(data);
}

/**
 * Validate and parse user creation data (admin)
 */
export function validateCreateUser(data: unknown): CreateUserInput {
  return createUserSchema.parse(data);
}

/**
 * Validate and parse user update data (admin)
 */
export function validateUpdateUser(data: unknown): UpdateUserInput {
  return updateUserSchema.parse(data);
}
