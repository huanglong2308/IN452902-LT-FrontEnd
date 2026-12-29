using System.Globalization;
using System.Text;
using System.Text.Json;
using HskMockHub.Application.Common.Models;
using HskMockHub.Application.Vocabulary;

namespace HskMockHub.Infrastructure.Services;

public class VocabularyService : IVocabularyService
{
    private readonly IReadOnlyList<VocabularyEntryDto> _entries;
    private readonly IReadOnlyList<string> _searchIndex;
    private readonly IReadOnlyDictionary<string, VocabularyEntryDto> _byHanzi;
    private readonly IReadOnlyList<RadicalDto> _radicals;
    private readonly VocabularyStatsDto _stats;

    public VocabularyService()
    {
        var baseDir = AppContext.BaseDirectory;
        var dictPath = ResolveDataPath(baseDir, "hsk-dictionary.json");
        var radPath = ResolveDataPath(baseDir, "hsk-radicals.json");

        var jsonOptions = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

        _entries = dictPath is not null
            ? JsonSerializer.Deserialize<List<VocabularyEntryDto>>(File.ReadAllText(dictPath), jsonOptions) ?? []
            : [];

        _radicals = radPath is not null
            ? JsonSerializer.Deserialize<List<RadicalDto>>(File.ReadAllText(radPath), jsonOptions) ?? []
            : [];

        var byHanzi = new Dictionary<string, VocabularyEntryDto>(StringComparer.Ordinal);
        var searchIndex = new List<string>(_entries.Count);
        var counts = new Dictionary<int, int>();
        var viCount = 0;

        foreach (var e in _entries)
        {
            if (!byHanzi.ContainsKey(e.Simplified))
                byHanzi[e.Simplified] = e;
            if (!string.IsNullOrEmpty(e.Traditional) && !byHanzi.ContainsKey(e.Traditional))
                byHanzi[e.Traditional] = e;

            if (!string.IsNullOrWhiteSpace(e.MeaningVi))
                viCount++;

            counts[e.Level] = counts.TryGetValue(e.Level, out var c) ? c + 1 : 1;

            var normalized = string.Join(' ',
                e.Simplified,
                e.Traditional,
                e.Pinyin,
                StripDiacritics(e.Pinyin),
                e.PinyinNumeric,
                e.HanViet,
                StripDiacritics(e.HanViet),
                e.MeaningVi,
                StripDiacritics(e.MeaningVi),
                e.MeaningEn,
                e.Radical).ToLowerInvariant();
            searchIndex.Add(normalized);
        }

        _byHanzi = byHanzi;
        _searchIndex = searchIndex;
        _stats = new VocabularyStatsDto(_entries.Count, _radicals.Count, viCount, counts);
    }

    public PagedResult<VocabularyEntryDto> Search(int? level, string? search, int page = 1, int pageSize = 24)
    {
        var safePage = page < 1 ? 1 : page;
        var safeSize = pageSize is < 1 or > 60 ? 24 : pageSize;
        var term = string.IsNullOrWhiteSpace(search) ? null : StripDiacritics(search.Trim()).ToLowerInvariant();

        var matches = new List<(VocabularyEntryDto Entry, int Rank)>();
        for (var i = 0; i < _entries.Count; i++)
        {
            var e = _entries[i];
            if (level.HasValue && e.Level != level.Value)
                continue;

            if (term is null)
            {
                matches.Add((e, 0));
                continue;
            }

            if (!_searchIndex[i].Contains(term, StringComparison.Ordinal))
                continue;

            var normPinyin = StripDiacritics(e.Pinyin).ToLowerInvariant();
            var normHanViet = StripDiacritics(e.HanViet).ToLowerInvariant();
            var normPinyinNoSpace = normPinyin.Replace(" ", "");
            var termNoSpace = term.Replace(" ", "");

            var rank =
                e.Simplified == term || e.Traditional == term ? 0 :
                normPinyin == term || normPinyinNoSpace == termNoSpace || normHanViet == term ? 1 :
                e.Simplified.StartsWith(term, StringComparison.Ordinal) || normPinyin.StartsWith(term, StringComparison.Ordinal) ? 2 :
                3;

            matches.Add((e, rank));
        }

        var pageItems = matches
            .OrderBy(m => m.Rank)
            .ThenBy(m => m.Entry.Level)
            .ThenBy(m => m.Entry.Frequency)
            .Skip((safePage - 1) * safeSize)
            .Take(safeSize)
            .Select(m => m.Entry)
            .ToList();

        return new PagedResult<VocabularyEntryDto>(pageItems, matches.Count, safePage, safeSize);
    }

    public VocabularyEntryDto? GetByHanzi(string hanzi)
    {
        if (string.IsNullOrWhiteSpace(hanzi))
            return null;

        return _byHanzi.TryGetValue(hanzi.Trim(), out var entry) ? entry : null;
    }

    public VocabularyStatsDto GetStats() => _stats;

    public IReadOnlyList<RadicalDto> GetRadicals() => _radicals;

    private static string? ResolveDataPath(string baseDir, string fileName)
    {
        var candidates = new[]
        {
            Path.Combine(baseDir, "Data", fileName),
            Path.Combine(Directory.GetCurrentDirectory(), "Data", fileName),
            Path.Combine(baseDir, "..", "..", "..", "..", "..", "data", fileName)
        };

        return candidates.Select(Path.GetFullPath).FirstOrDefault(File.Exists);
    }

    private static string StripDiacritics(string input)
    {
        if (string.IsNullOrEmpty(input))
            return string.Empty;

        var normalized = input.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder(normalized.Length);
        foreach (var ch in normalized)
        {
            var category = CharUnicodeInfo.GetUnicodeCategory(ch);
            if (category != UnicodeCategory.NonSpacingMark)
                sb.Append(ch == 'đ' || ch == 'Đ' ? 'd' : ch);
        }

        return sb.ToString().Normalize(NormalizationForm.FormC);
    }
}
