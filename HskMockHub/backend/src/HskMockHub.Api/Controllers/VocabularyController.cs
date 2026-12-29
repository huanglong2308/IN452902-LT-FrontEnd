using HskMockHub.Application.Common.Interfaces;
using HskMockHub.Application.Common.Models;
using HskMockHub.Application.Vocabulary;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HskMockHub.Api.Controllers;

[ApiController]
[Route("api/vocabulary")]
public class VocabularyController(IVocabularyService vocabulary, ICacheService cache) : ControllerBase
{
    private const string StatsCacheKey = "vocabulary:stats";

    [HttpGet]
    [AllowAnonymous]
    public ActionResult<PagedResult<VocabularyEntryDto>> Search(
        [FromQuery] int? level,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 24)
    {
        return Ok(vocabulary.Search(level, search, page, pageSize));
    }

    [HttpGet("stats")]
    [AllowAnonymous]
    public async Task<ActionResult<VocabularyStatsDto>> GetStats(CancellationToken cancellationToken)
    {
        var cached = await cache.GetAsync<VocabularyStatsDto>(StatsCacheKey, cancellationToken);
        if (cached is not null)
        {
            Response.Headers["X-Cache"] = "HIT";
            return Ok(cached);
        }

        var stats = vocabulary.GetStats();
        await cache.SetAsync(StatsCacheKey, stats, TimeSpan.FromMinutes(30), cancellationToken);
        Response.Headers["X-Cache"] = "MISS";
        return Ok(stats);
    }

    [HttpGet("radicals")]
    [AllowAnonymous]
    public ActionResult<IReadOnlyList<RadicalDto>> GetRadicals()
    {
        return Ok(vocabulary.GetRadicals());
    }

    [HttpGet("{hanzi}")]
    [AllowAnonymous]
    public ActionResult<VocabularyEntryDto> GetByHanzi(string hanzi)
    {
        var entry = vocabulary.GetByHanzi(Uri.UnescapeDataString(hanzi));
        if (entry is null)
            return NotFound(new { code = "VOCAB_NOT_FOUND", detail = $"Word '{hanzi}' not found in HSK 1–6 dictionary." });

        return Ok(entry);
    }
}
