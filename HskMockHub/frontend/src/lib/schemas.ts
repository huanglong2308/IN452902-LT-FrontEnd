import { z } from "zod";

export const UserSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  role: z.enum(["Student", "Teacher", "Admin"]),
});

export type User = z.infer<typeof UserSchema>;

export const AuthResponseSchema = z.object({
  accessToken: z.string(),
  accessTokenExpiresAtUtc: z.string(),
  refreshToken: z.string(),
  refreshTokenExpiresAtUtc: z.string(),
  user: UserSchema,
});

export const HskLevelSchema = z.object({
  id: z.string(),
  levelNumber: z.number(),
  name: z.string(),
  description: z.string(),
  defaultPassPercent: z.number(),
});

export type HskLevel = z.infer<typeof HskLevelSchema>;

export const QuestionOptionSchema = z.object({
  id: z.string(),
  content: z.string(),
  isCorrect: z.boolean(),
  displayOrder: z.number(),
});

export const PracticeQuestionSchema = z.object({
  id: z.string(),
  hskLevelId: z.string(),
  skill: z.string(),
  hanziPrompt: z.string(),
  pinyin: z.string().nullable(),
  explanation: z.string(),
  options: z.array(QuestionOptionSchema),
});

export type PracticeQuestion = z.infer<typeof PracticeQuestionSchema>;

export const QuestionDtoSchema = z.object({
  id: z.string(),
  hskLevelId: z.string(),
  skill: z.string(),
  hanziPrompt: z.string(),
  pinyin: z.string(),
  explanation: z.string(),
  isActive: z.boolean(),
  options: z.array(QuestionOptionSchema),
});

export type QuestionDto = z.infer<typeof QuestionDtoSchema>;

export const ExamSessionSchema = z.object({
  id: z.string(),
  examId: z.string(),
  examTitle: z.string(),
  accessCode: z.string(),
  startTimeUtc: z.string(),
  endTimeUtc: z.string(),
  maxAttempts: z.number(),
  durationMinutes: z.number(),
  isOpenNow: z.boolean(),
});

export type ExamSession = z.infer<typeof ExamSessionSchema>;

export const AttemptSessionViewSchema = z.object({
  attemptId: z.string(),
  examSessionId: z.string(),
  examTitle: z.string(),
  startedAtUtc: z.string(),
  deadlineAtUtc: z.string(),
  sessionEndTimeUtc: z.string(),
  status: z.string(),
  questions: z.array(
    z.object({
      questionId: z.string(),
      orderIndex: z.number(),
      points: z.number(),
      skill: z.string(),
      hanziPrompt: z.string(),
      pinyin: z.string(),
      options: z.array(
        z.object({
          id: z.string(),
          content: z.string(),
          displayOrder: z.number(),
        })
      ),
      selectedOptionId: z.string().nullable(),
    })
  ),
});

export type AttemptSessionView = z.infer<typeof AttemptSessionViewSchema>;

export const AttemptSummarySchema = z.object({
  attemptId: z.string(),
  examSessionId: z.string(),
  examTitle: z.string(),
  status: z.string(),
  score: z.number(),
  totalScore: z.number(),
  isPassed: z.boolean(),
  startedAtUtc: z.string(),
  submittedAtUtc: z.string().nullable(),
  verificationToken: z.string().nullable(),
});

export type AttemptSummary = z.infer<typeof AttemptSummarySchema>;

export const AttemptDetailResultSchema = z.object({
  attemptId: z.string(),
  examTitle: z.string(),
  status: z.string(),
  score: z.number(),
  totalScore: z.number(),
  isPassed: z.boolean(),
  startedAtUtc: z.string(),
  submittedAtUtc: z.string().nullable(),
  verificationToken: z.string().nullable(),
  items: z.array(
    z.object({
      questionId: z.string(),
      hanziPrompt: z.string(),
      pinyin: z.string(),
      explanation: z.string(),
      selectedOptionId: z.string().nullable(),
      correctOptionId: z.string(),
      isCorrect: z.boolean(),
    })
  ),
});

export type AttemptDetailResult = z.infer<typeof AttemptDetailResultSchema>;

export const PublicVerificationSchema = z.object({
  maskedStudentName: z.string(),
  examTitle: z.string(),
  hskLevelName: z.string(),
  score: z.number(),
  totalScore: z.number(),
  isPassed: z.boolean(),
  submittedAtUtc: z.string(),
  verificationToken: z.string(),
});

export type PublicVerification = z.infer<typeof PublicVerificationSchema>;
