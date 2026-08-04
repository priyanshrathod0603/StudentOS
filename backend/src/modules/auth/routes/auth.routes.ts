import { Router } from 'express';
import { authenticate } from '../../../middleware/auth.middleware';
import { validate } from '../../../middleware/validate.middleware';
import { AuthController } from '../controller/auth.controller';
import { loginSchema, registerSchema, forgotPasswordSchema, recoveryAnswerSchema } from '../validator/auth.validator';

export const authRoutes = Router();
const controller = new AuthController();

authRoutes.post('/register', validate(registerSchema), controller.register);
authRoutes.post('/login', validate(loginSchema), controller.login);
authRoutes.post('/forgot-password', validate(forgotPasswordSchema), controller.forgotPassword);
authRoutes.post('/recovery-answer', authenticate, validate(recoveryAnswerSchema), controller.verifyRecoveryAnswer);
