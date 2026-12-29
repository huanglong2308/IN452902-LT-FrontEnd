using HskMockHub.Application.Common.Models;

namespace HskMockHub.Application.Vocabulary;

public sealed record VocabularyEntryDto(
    string Simplified,
    string Traditional,
    string Pinyin,
    string PinyinNumeric,
    string Radical,
    int Level,
    int? Hsk3Level,
    string HanViet,
    string MeaningVi,
    string MeaningEn,
    string Pos,
    string Classifier,
    int Frequency);

public sealed record RadicalDto(
    int No,
    string Radical,
    IReadOnlyList<string> Variants,
    int Strokes,
    string Name,
    string Meaning,
    string Pinyin,
    int Count);

public sealed record VocabularyStatsDto(
    int TotalWords,
    int TotalRadicals,
    int WordsWithVietnamese,
    IReadOnlyDictionary<int, int> CountByLevel);

public interface IVocabularyService
{
    PagedResult<VocabularyEntryDto> Search(int? level, string? search, int page = 1, int pageSize = 24);
    VocabularyEntryDto? GetByHanzi(string hanzi);
    VocabularyStatsDto GetStats();
    IReadOnlyList<RadicalDto> GetRadicals();
}
