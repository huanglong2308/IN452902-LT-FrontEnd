using HskMockHub.Application.Exams;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HskMockHub.Api.Controllers;

[ApiController]
[Route("api/exam-sessions")]
public class ExamSessionsController(IExamService examService) : ControllerBase
{
    [HttpGet("open")]
    [AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<ExamSessionDto>>> GetOpenSessions(CancellationToken cancellationToken)
    {
        var sessions = await examService.GetSessionsAsync(cancellationToken);
        return Ok(sessions.Where(s => s.IsOpenNow).OrderBy(s => s.AccessCode).ToList());
    }

    [HttpGet]
    [Authorize(Roles = "Teacher,Admin")]
    public async Task<ActionResult<IReadOnlyList<ExamSessionDto>>> GetAll(CancellationToken cancellationToken)
    {
        var sessions = await examService.GetSessionsAsync(cancellationToken);
        return Ok(sessions);
    }

    [HttpPost]
    [Authorize(Roles = "Teacher,Admin")]
    public async Task<ActionResult<ExamSessionDto>> Create([FromBody] CreateExamSessionRequest request, CancellationToken cancellationToken)
    {
        var created = await examService.CreateSessionAsync(request, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, created);
    }
}
