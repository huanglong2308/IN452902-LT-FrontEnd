using HskMockHub.Application.Common.Interfaces;

namespace HskMockHub.Infrastructure.Services;

public class SystemDateTimeProvider : IDateTimeProvider
{
    public DateTime UtcNow => DateTime.UtcNow;
}
