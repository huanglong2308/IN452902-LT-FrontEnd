using HskMockHub.Api.Extensions;
using HskMockHub.Application.Attempts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HskMockHub.Api.Controllers;

[ApiController]
[Route("api/attempts")]
[Authorize(Roles = "Student,Teacher,Admin")]
public class AttemptsController(IAttemptService attemptService) : ControllerBase
{
    [HttpPost("join")]
    public async Task<ActionResult<AttemptSessionViewDto>> Join([FromBody] JoinAttemptRequest request, CancellationToken cancellationToken)
    {
        var view = await attemptService.JoinAsync(request, User.GetUserId(), cancellationToken);
        return StatusCode(StatusCodes.Status201Created, view);
    }

    [HttpGet("me")]
    public async Task<ActionResult<IReadOnlyList<AttemptSummaryDto>>> GetMyAttempts(CancellationToken cancellationToken)
    {
        var items = await attemptService.GetMyAttemptsAsync(User.GetUserId(), cancellationToken);
        return Ok(items);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<AttemptSessionViewDto>> GetActiveView(Guid id, CancellationToken cancellationToken)
    {
        var view = await attemptService.GetActiveViewAsync(id, User.GetUserId(), cancellationToken);
        return Ok(view);
    }

    [HttpPut("{id:guid}/answers")]
    public async Task<IActionResult> SaveAnswer(Guid id, [FromBody] SaveAnswerRequest request, CancellationToken cancellationToken)
    {
        await attemptService.SaveAnswerAsync(id, request, User.GetUserId(), cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:guid}/submit")]
    public async Task<ActionResult<AttemptDetailResultDto>> Submit(Guid id, CancellationToken cancellationToken)
    {
        var result = await attemptService.SubmitAsync(id, User.GetUserId(), cancellationToken);
        return Ok(result);
    }
}
