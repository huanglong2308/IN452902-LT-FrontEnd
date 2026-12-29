using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Domain.Entities;
using HskMockHub.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace HskMockHub.Infrastructure.Persistence;

public class UserRepository(AppDbContext db) : IUserRepository
{
    public Task<User?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => db.Users.FirstOrDefaultAsync(u => u.Id == id, cancellationToken);

    public Task<User?> GetByEmailAsync(string normalizedEmail, CancellationToken cancellationToken = default)
        => db.Users.FirstOrDefaultAsync(u => u.Email == normalizedEmail, cancellationToken);

    public Task<bool> EmailExistsAsync(string normalizedEmail, CancellationToken cancellationToken = default)
        => db.Users.AnyAsync(u => u.Email == normalizedEmail, cancellationToken);

    public async Task AddAsync(User user, CancellationToken cancellationToken = default)
        => await db.Users.AddAsync(user, cancellationToken);
}

public class RefreshTokenRepository(AppDbContext db) : IRefreshTokenRepository
{
    public Task<RefreshToken?> GetByHashWithUserAsync(string tokenHash, CancellationToken cancellationToken = default)
        => db.RefreshTokens.Include(r => r.User).FirstOrDefaultAsync(r => r.TokenHash == tokenHash, cancellationToken);

    public async Task AddAsync(RefreshToken refreshToken, CancellationToken cancellationToken = default)
        => await db.RefreshTokens.AddAsync(refreshToken, cancellationToken);
}

public class HskLevelRepository(AppDbContext db) : IHskLevelRepository
{
    public async Task<IReadOnlyList<HskLevel>> GetAllAsync(CancellationToken cancellationToken = default)
        => await db.HskLevels.AsNoTracking().OrderBy(l => l.LevelNumber).ToListAsync(cancellationToken);

    public Task<HskLevel?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => db.HskLevels.FirstOrDefaultAsync(l => l.Id == id, cancellationToken);
}

public class QuestionRepository(AppDbContext db) : IQuestionRepository
{
    public Task<Question?> GetByIdWithOptionsAsync(Guid id, CancellationToken cancellationToken = default)
        => db.Questions.Include(q => q.Options).FirstOrDefaultAsync(q => q.Id == id, cancellationToken);

    public async Task<IReadOnlyList<Question>> GetByIdsWithOptionsAsync(IEnumerable<Guid> ids, CancellationToken cancellationToken = default)
    {
        var idList = ids.Distinct().ToList();
        return await db.Questions.Include(q => q.Options)
            .Where(q => idList.Contains(q.Id))
            .ToListAsync(cancellationToken);
    }

    public async Task<(IReadOnlyList<Question> Items, int TotalCount)> GetPagedAsync(
        Guid? hskLevelId,
        QuestionSkill? skill,
        string? search,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = db.Questions.AsNoTracking().Include(q => q.Options).Where(q => q.IsActive);

        if (hskLevelId.HasValue)
            query = query.Where(q => q.HskLevelId == hskLevelId.Value);

        if (skill.HasValue)
            query = query.Where(q => q.Skill == skill.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(q =>
                q.HanziPrompt.ToLower().Contains(term) ||
                q.Pinyin.ToLower().Contains(term) ||
                q.Explanation.ToLower().Contains(term));
        }

        var total = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderByDescending(q => q.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, total);
    }

    public async Task<IReadOnlyList<Question>> GetPracticeAsync(
        Guid? hskLevelId,
        QuestionSkill? skill,
        int limit,
        CancellationToken cancellationToken = default)
    {
        var query = db.Questions.AsNoTracking().Include(q => q.Options).Where(q => q.IsActive);

        if (hskLevelId.HasValue)
            query = query.Where(q => q.HskLevelId == hskLevelId.Value);

        if (skill.HasValue)
            query = query.Where(q => q.Skill == skill.Value);

        var candidates = await query.ToListAsync(cancellationToken);
        return candidates
            .OrderBy(_ => Random.Shared.Next())
            .Take(limit)
            .ToList();
    }

    public async Task AddAsync(Question question, CancellationToken cancellationToken = default)
        => await db.Questions.AddAsync(question, cancellationToken);
}

public class ExamRepository(AppDbContext db) : IExamRepository
{
    public Task<Exam?> GetByIdWithQuestionsAsync(Guid id, CancellationToken cancellationToken = default)
        => db.Exams.Include(e => e.Questions).FirstOrDefaultAsync(e => e.Id == id, cancellationToken);

    public async Task<(IReadOnlyList<Exam> Items, int TotalCount)> GetPagedAsync(
        Guid? hskLevelId,
        int page,
        int pageSize,
        CancellationToken cancellationToken = default)
    {
        var query = db.Exams.AsNoTracking().Include(e => e.Questions).AsQueryable();

        if (hskLevelId.HasValue)
            query = query.Where(e => e.HskLevelId == hskLevelId.Value);

        var total = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderByDescending(e => e.CreatedAtUtc)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, total);
    }

    public async Task AddAsync(Exam exam, CancellationToken cancellationToken = default)
        => await db.Exams.AddAsync(exam, cancellationToken);
}

public class ExamSessionRepository(AppDbContext db) : IExamSessionRepository
{
    public Task<ExamSession?> GetByIdWithExamAsync(Guid id, CancellationToken cancellationToken = default)
        => db.ExamSessions.Include(s => s.Exam).FirstOrDefaultAsync(s => s.Id == id, cancellationToken);

    public Task<ExamSession?> GetByAccessCodeWithExamAsync(string accessCode, CancellationToken cancellationToken = default)
        => db.ExamSessions.Include(s => s.Exam).FirstOrDefaultAsync(s => s.AccessCode == accessCode, cancellationToken);

    public async Task<IReadOnlyList<ExamSession>> GetAllWithExamAsync(CancellationToken cancellationToken = default)
        => await db.ExamSessions.AsNoTracking().Include(s => s.Exam).ToListAsync(cancellationToken);

    public Task<bool> AccessCodeExistsAsync(string accessCode, CancellationToken cancellationToken = default)
        => db.ExamSessions.AnyAsync(s => s.AccessCode == accessCode, cancellationToken);

    public async Task AddAsync(ExamSession session, CancellationToken cancellationToken = default)
        => await db.ExamSessions.AddAsync(session, cancellationToken);
}

public class AttemptRepository(AppDbContext db) : IAttemptRepository
{
    public Task<Attempt?> GetByIdWithAnswersAsync(Guid id, CancellationToken cancellationToken = default)
        => db.Attempts.Include(a => a.Answers).FirstOrDefaultAsync(a => a.Id == id, cancellationToken);

    public Task<Attempt?> GetByVerificationTokenAsync(string token, CancellationToken cancellationToken = default)
        => db.Attempts.Include(a => a.Answers).FirstOrDefaultAsync(a => a.VerificationToken == token, cancellationToken);

    public Task<int> CountBySessionAndStudentAsync(Guid sessionId, Guid studentId, CancellationToken cancellationToken = default)
        => db.Attempts.CountAsync(a => a.ExamSessionId == sessionId && a.StudentId == studentId, cancellationToken);

    public async Task<IReadOnlyList<Attempt>> GetByStudentAsync(Guid studentId, CancellationToken cancellationToken = default)
        => await db.Attempts.AsNoTracking().Where(a => a.StudentId == studentId).ToListAsync(cancellationToken);

    public async Task AddAsync(Attempt attempt, CancellationToken cancellationToken = default)
        => await db.Attempts.AddAsync(attempt, cancellationToken);

    public async Task AddAnswerAsync(AttemptAnswer answer, CancellationToken cancellationToken = default)
        => await db.AttemptAnswers.AddAsync(answer, cancellationToken);
}
