import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .min(1, "E-posta adresi zorunludur.")
  .max(254, "E-posta adresi en fazla 254 karakter olabilir.")
  .email("Geçerli bir e-posta adresi girin.")
  .transform((value) => value.toLowerCase());

export const strongPasswordSchema = z
  .string()
  .min(8, "Parola en az 8 karakter olmalıdır.")
  .max(128, "Parola en fazla 128 karakter olabilir.")
  .regex(/[A-Z]/, "Parola en az bir büyük harf içermelidir.")
  .regex(/[a-z]/, "Parola en az bir küçük harf içermelidir.")
  .regex(/[0-9]/, "Parola en az bir rakam içermelidir.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, "Parola zorunludur.")
    .max(128, "Parola en fazla 128 karakter olabilir."),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Ad Soyad en az 2 karakter olmalıdır.")
      .max(120, "Ad Soyad en fazla 120 karakter olabilir."),
    email: emailSchema,
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Parola tekrarı zorunludur."),
    kvkkConsent: z
      .boolean()
      .refine(
        (value) => value === true,
        "Devam etmek için KVKK ve gizlilik aydınlatmasını onaylamalısınız.",
      ),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Parolalar birbiriyle eşleşmiyor.",
    path: ["confirmPassword"],
  });

export const resetPasswordRequestSchema = z.object({
  email: emailSchema,
});

export const updatePasswordSchema = z
  .object({
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, "Parola tekrarı zorunludur."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Parolalar birbiriyle eşleşmiyor.",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ResetPasswordRequestInput = z.infer<
  typeof resetPasswordRequestSchema
>;
export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;
