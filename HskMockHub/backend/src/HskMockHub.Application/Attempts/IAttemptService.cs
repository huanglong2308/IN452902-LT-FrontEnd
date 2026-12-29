namespace HskMockHub.Application.Attempts;

public interface IAttemptService
{
    Task<AttemptSessionViewDto> JoinAsync(JoinAttemptRequest request, Guid studentId, CancellationToken cancellationToken = default);
    Task<AttemptSessionViewDto> GetActiveViewAsync(Guid attemptId, Guid studentId, CancellationToken cancellationToken = default);
    Task SaveAnswerAsync(Guid attemptId, SaveAnswerRequest request, Guid studentId, CancellationToken cancellationToken = default);
    Task<AttemptDetailResultDto> SubmitAsync(Guid attemptId, Guid studentId, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<AttemptSummaryDto>> GetMyAttemptsAsync(Guid studentId, CancellationToken cancellationToken = default);
    Task<AttemptDetailResultDto> GetResultAsync(Guid attemptId, Guid requesterId, bool isPrivileged, CancellationToken cancellationToken = default);
    Task<byte[]> GetResultQrPngAsync(Guid attemptId, Guid requesterId, bool isPrivileged, string publicBaseUrl, CancellationToken cancellationToken = default);
    Task<PublicResultVerificationDto> VerifyByTokenAsync(string token, CancellationToken cancellationToken = default);
}
