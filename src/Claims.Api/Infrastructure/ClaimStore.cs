using System.Collections.Concurrent;
using Claims.Api.Models;

namespace Claims.Api.Infrastructure;

/// <summary>Where claims are kept. In memory for now; swap for a database later (T2).</summary>
public interface IClaimStore
{
    void Add(Claim claim);
    Claim? Find(string claimNumber);
    IReadOnlyList<Claim> List(Func<Claim, bool> filter);

    /// <summary>Runs a change against one claim while holding its lock.</summary>
    T Update<T>(Claim claim, Func<Claim, T> change);
}

public sealed class InMemoryClaimStore : IClaimStore
{
    private readonly ConcurrentDictionary<string, Claim> _claims = new(StringComparer.OrdinalIgnoreCase);

    public void Add(Claim claim)
    {
        if (!_claims.TryAdd(claim.ClaimNumber, claim))
        {
            throw new InvalidOperationException($"Claim {claim.ClaimNumber} already exists.");
        }
    }

    public Claim? Find(string claimNumber) => _claims.GetValueOrDefault(claimNumber);

    public IReadOnlyList<Claim> List(Func<Claim, bool> filter) =>
        [.. _claims.Values.Where(filter).OrderByDescending(c => c.CreatedAt)];

    public T Update<T>(Claim claim, Func<Claim, T> change)
    {
        lock (claim)
        {
            return change(claim);
        }
    }
}
