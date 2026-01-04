/**
 * Forgot Password API
 *
 * POST /api/auth/forgot-password
 * Initiates password reset flow by generating a reset token.
 *
 * Note: In production, this should send an email with the reset link.
 * For now, it generates a token that could be used for testing.
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { passwordResetRequestSchema } from '@/lib/validations/user';
import { ZodError } from 'zod';
import crypto from 'crypto';

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = passwordResetRequestSchema.parse(body);

    // Check if user exists (but don't reveal this to prevent email enumeration)
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, firstName: true },
    });

    if (user) {
      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenHash = crypto
        .createHash('sha256')
        .update(resetToken)
        .digest('hex');

      // Store token in database (you would need to add this field to the User model)
      // For now, we'll just log it for testing purposes
      console.log('Password reset requested for:', email);
      console.log('Reset token (for testing):', resetToken);

      // In production, you would:
      // 1. Store the hashed token in the database with an expiration time
      // 2. Send an email with the reset link containing the unhashed token
      //
      // Example:
      // await prisma.user.update({
      //   where: { id: user.id },
      //   data: {
      //     resetToken: resetTokenHash,
      //     resetTokenExpires: new Date(Date.now() + 3600000), // 1 hour
      //   },
      // });
      //
      // await sendEmail({
      //   to: user.email,
      //   subject: 'Password Reset Request',
      //   html: `Click here to reset your password: ${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}`,
      // });

      // Create audit log
      await prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'UPDATE',
          entityType: 'User',
          entityId: user.id,
          changes: { type: 'password_reset_requested' },
        },
      });
    }

    // Always return success to prevent email enumeration attacks
    return NextResponse.json({
      message: 'If an account exists with this email, a password reset link will be sent.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);

    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'An error occurred. Please try again.' },
      { status: 500 }
    );
  }
}
