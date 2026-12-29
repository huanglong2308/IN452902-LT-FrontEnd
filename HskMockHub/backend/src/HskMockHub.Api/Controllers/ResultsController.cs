using HskMockHub.Api.Extensions;
using HskMockHub.Application.Attempts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HskMockHub.Api.Controllers;

[ApiController]
[Route("api/results")]
public class ResultsController(IAttemptService attemptService, IConfiguration configuration) : ControllerBase
{
    [HttpGet("{attemptId:guid}")]
    [Authorize]
    public async Task<ActionResult<AttemptDetailResultDto>> GetResult(Guid attemptId, CancellationToken cancellationToken)
    {
        var result = await attemptService.GetResultAsync(attemptId, User.GetUserId(), User.IsPrivileged(), cancellationToken);
        return Ok(result);
    }

    [HttpGet("{attemptId:guid}/qr")]
    [Authorize]
    public async Task<IActionResult> GetQrPng(Guid attemptId, CancellationToken cancellationToken)
    {
        var publicBaseUrl = configuration["App:PublicBaseUrl"]
            ?? $"{Request.Scheme}://{Request.Host}";

        var png = await attemptService.GetResultQrPngAsync(
            attemptId,
            User.GetUserId(),
            User.IsPrivileged(),
            publicBaseUrl,
            cancellationToken);

        return File(png, "image/png");
    }

    [HttpGet("verify/{token}")]
    [AllowAnonymous]
    public async Task<ActionResult<PublicResultVerificationDto>> Verify(string token, CancellationToken cancellationToken)
    {
        var verified = await attemptService.VerifyByTokenAsync(token, cancellationToken);
        return Ok(verified);
    }
}
