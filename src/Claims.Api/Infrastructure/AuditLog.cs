using Claims.Api.Models;

namespace Claims.Api.Infrastructure;

/// <summary>The action history. Entries can be added, never edited or removed.</summary>
public interface IAuditLog
{
    AuditEntry Append(Guid claimId, string action, ActorType actorType, string actorId, string? detail = null);
    IReadOnlyList<AuditEntry> ForClaim(Guid claimId);
}

public sealed class InMemoryAuditLog(TimeProvider clock) : IAuditLog
{
    private readonly List<AuditEntry> _entries = [];
    private readonly Lock _gate = new();

    public AuditEntry Append(Guid claimId, string action, ActorType actorType, string actorId, string? detail = null)
    {
        lock (_gate)
        {
            var entry = new AuditEntry(_entries.Count + 1, claimId, action, actorType, actorId, detail, clock.GetUtcNow());
            _entries.Add(entry);
            return entry;
        }
    }

    public IReadOnlyList<AuditEntry> ForClaim(Guid claimId)
    {
        lock (_gate)
        {
            return [.. _entries.Where(e => e.ClaimId == claimId)];
        }
    }
}
