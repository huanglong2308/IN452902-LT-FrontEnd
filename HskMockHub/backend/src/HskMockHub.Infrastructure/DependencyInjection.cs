using HskMockHub.Application.Auth;
using HskMockHub.Application.Attempts;
using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Application.Exams;
using HskMockHub.Application.Questions;
using HskMockHub.Application.Vocabulary;
using HskMockHub.Infrastructure.Persistence;
using HskMockHub.Infrastructure.Security;
using HskMockHub.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace HskMockHub.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var provider = configuration["Database:Provider"] ?? "Sqlite";
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? (provider.Equals("Postgres", StringComparison.OrdinalIgnoreCase)
                ? "Host=localhost;Port=5432;Database=hskmockhub;Username=postgres;Password=postgres"
                : "Data Source=hskmockhub.db");

        services.AddDbContext<AppDbContext>(options =>
        {
            if (provider.Equals("Postgres", StringComparison.OrdinalIgnoreCase))
                options.UseNpgsql(connectionString);
            else
                options.UseSqlite(connectionString);
        });

        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<AppDbContext>());
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
        services.AddScoped<IHskLevelRepository, HskLevelRepository>();
        services.AddScoped<IQuestionRepository, QuestionRepository>();
        services.AddScoped<IExamRepository, ExamRepository>();
        services.AddScoped<IExamSessionRepository, ExamSessionRepository>();
        services.AddScoped<IAttemptRepository, AttemptRepository>();

        // Security & Services
        var jwtSection = configuration.GetSection(JwtOptions.SectionName);
        var jwtOptions = new JwtOptions
        {
            Issuer = jwtSection["Issuer"] ?? "HskMockHub.Api",
            Audience = jwtSection["Audience"] ?? "HskMockHub.Web",
            SecretKey = jwtSection["SecretKey"] ?? "HskMockHub-Dev-Only-Super-Secret-Key-Change-In-Production-2026!",
            AccessTokenMinutes = int.TryParse(jwtSection["AccessTokenMinutes"], out var atm) ? atm : 30,
            RefreshTokenDays = int.TryParse(jwtSection["RefreshTokenDays"], out var rtd) ? rtd : 7
        };
        services.AddSingleton(Options.Create(jwtOptions));
        services.AddSingleton<IPasswordHasher, Argon2PasswordHasher>();
        services.AddSingleton<IJwtTokenGenerator, JwtTokenGenerator>();
        services.AddSingleton<IDateTimeProvider, SystemDateTimeProvider>();
        services.AddSingleton<IQrCodeGenerator, QrCodeGenerator>();
        services.AddSingleton<IVocabularyService, VocabularyService>();

        // Cache: use Redis when configured (Docker/IN4533), otherwise distributed memory cache for local dev
        var redisConnection = configuration["Redis:ConnectionString"];
        if (!string.IsNullOrWhiteSpace(redisConnection))
        {
            services.AddStackExchangeRedisCache(options =>
            {
                options.Configuration = redisConnection;
                options.InstanceName = "HskMockHub:";
            });
        }
        else
        {
            services.AddDistributedMemoryCache();
        }
        services.AddSingleton<ICacheService, DistributedCacheService>();

        // Application Services
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IQuestionService, QuestionService>();
        services.AddScoped<IExamService, ExamService>();
        services.AddScoped<IAttemptService, AttemptService>();

        return services;
    }
}
