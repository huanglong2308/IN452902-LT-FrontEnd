using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace HskMockHub.Infrastructure.Persistence;

public class AppDbContext : DbContext, IUnitOfWork
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();
    public DbSet<HskLevel> HskLevels => Set<HskLevel>();
    public DbSet<Question> Questions => Set<Question>();
    public DbSet<QuestionOption> QuestionOptions => Set<QuestionOption>();
    public DbSet<Exam> Exams => Set<Exam>();
    public DbSet<ExamQuestion> ExamQuestions => Set<ExamQuestion>();
    public DbSet<ExamSession> ExamSessions => Set<ExamSession>();
    public DbSet<Attempt> Attempts => Set<Attempt>();
    public DbSet<AttemptAnswer> AttemptAnswers => Set<AttemptAnswer>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("users");
            entity.HasKey(u => u.Id);
            entity.Property(u => u.FullName).HasMaxLength(150).IsRequired();
            entity.Property(u => u.Email).HasMaxLength(200).IsRequired();
            entity.Property(u => u.PasswordHash).HasMaxLength(500).IsRequired();
            entity.Property(u => u.Role).HasConversion<string>().HasMaxLength(32).IsRequired();
            entity.HasIndex(u => u.Email).IsUnique();
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.ToTable("refresh_tokens");
            entity.HasKey(r => r.Id);
            entity.Property(r => r.TokenHash).HasMaxLength(128).IsRequired();
            entity.HasIndex(r => r.TokenHash).IsUnique();
            entity.HasOne(r => r.User)
                .WithMany()
                .HasForeignKey(r => r.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<HskLevel>(entity =>
        {
            entity.ToTable("hsk_levels");
            entity.HasKey(h => h.Id);
            entity.Property(h => h.Name).HasMaxLength(50).IsRequired();
            entity.Property(h => h.Description).HasMaxLength(300);
            entity.HasIndex(h => h.LevelNumber).IsUnique();
        });

        modelBuilder.Entity<Question>(entity =>
        {
            entity.ToTable("questions");
            entity.HasKey(q => q.Id);
            entity.Property(q => q.Skill).HasConversion<string>().HasMaxLength(32).IsRequired();
            entity.Property(q => q.HanziPrompt).HasMaxLength(1000).IsRequired();
            entity.Property(q => q.Pinyin).HasMaxLength(1000);
            entity.Property(q => q.Explanation).HasMaxLength(2000);
            entity.HasMany(q => q.Options)
                .WithOne()
                .HasForeignKey(o => o.QuestionId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.Navigation(q => q.Options).UsePropertyAccessMode(PropertyAccessMode.Field);
        });

        modelBuilder.Entity<QuestionOption>(entity =>
        {
            entity.ToTable("question_options");
            entity.HasKey(o => o.Id);
            entity.Property(o => o.Content).HasMaxLength(500).IsRequired();
        });

        modelBuilder.Entity<Exam>(entity =>
        {
            entity.ToTable("exams");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).HasMaxLength(200).IsRequired();
            entity.Property(e => e.Status).HasConversion<string>().HasMaxLength(32).IsRequired();
            entity.Ignore(e => e.TotalScore);
            entity.HasMany(e => e.Questions)
                .WithOne()
                .HasForeignKey(eq => eq.ExamId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.Navigation(e => e.Questions).UsePropertyAccessMode(PropertyAccessMode.Field);
        });

        modelBuilder.Entity<ExamQuestion>(entity =>
        {
            entity.ToTable("exam_questions");
            entity.HasKey(eq => new { eq.ExamId, eq.QuestionId });
            entity.HasOne(eq => eq.Question)
                .WithMany()
                .HasForeignKey(eq => eq.QuestionId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ExamSession>(entity =>
        {
            entity.ToTable("exam_sessions");
            entity.HasKey(s => s.Id);
            entity.Property(s => s.AccessCode).HasMaxLength(64).IsRequired();
            entity.HasIndex(s => s.AccessCode).IsUnique();
            entity.HasOne(s => s.Exam)
                .WithMany()
                .HasForeignKey(s => s.ExamId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Attempt>(entity =>
        {
            entity.ToTable("attempts");
            entity.HasKey(a => a.Id);
            entity.Property(a => a.Status).HasConversion<string>().HasMaxLength(32).IsRequired();
            entity.Property(a => a.VerificationToken).HasMaxLength(64);
            entity.HasIndex(a => a.VerificationToken).IsUnique();
            entity.HasMany(a => a.Answers)
                .WithOne()
                .HasForeignKey(ans => ans.AttemptId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.Navigation(a => a.Answers).UsePropertyAccessMode(PropertyAccessMode.Field);
        });

        modelBuilder.Entity<AttemptAnswer>(entity =>
        {
            entity.ToTable("attempt_answers");
            entity.HasKey(a => a.Id);
            entity.HasIndex(a => new { a.AttemptId, a.QuestionId }).IsUnique();
        });
    }
}
