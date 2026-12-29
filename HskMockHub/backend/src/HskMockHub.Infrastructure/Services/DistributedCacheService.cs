using System.Text.Json;
using HskMockHub.Application.Common.Interfaces;
using Microsoft.Extensions.Caching.Distributed;

namespace HskMockHub.Infrastructure.Services;

public class DistributedCacheService(IDistributedCache cache) : ICacheService
{
    public async Task<T?> GetAsync<T>(string key, CancellationToken cancellationToken = default)
    {
        var raw = await cache.GetStringAsync(key, cancellationToken);
        return string.IsNullOrEmpty(raw) ? default : JsonSerializer.Deserialize<T>(raw);
    }

    public async Task SetAsync<T>(string key, T value, TimeSpan ttl, CancellationToken cancellationToken = default)
    {
        var raw = JsonSerializer.Serialize(value);
        await cache.SetStringAsync(
            key,
            raw,
            new DistributedCacheEntryOptions { AbsoluteExpirationRelativeToNow = ttl },
            cancellationToken);
    }

    public Task RemoveAsync(string key, CancellationToken cancellationToken = default)
        => cache.RemoveAsync(key, cancellationToken);
}
