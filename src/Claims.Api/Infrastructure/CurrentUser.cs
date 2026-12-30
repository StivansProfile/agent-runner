using Claims.Api.Models;

namespace Claims.Api.Infrastructure;

/// <summary>The signed-in user. Sign-in is not wired up yet.</summary>
public interface ICurrentUser
{
    string Id { get; }
    UserRole Role { get; }
}

/// <summary>
/// Placeholder until sign-in exists: everyone is the same development driver.
/// Replace with an implementation backed by the authenticated principal.
/// </summary>
public sealed class DevelopmentCurrentUser : ICurrentUser
{
    public string Id => "dev-driver";
    public UserRole Role => UserRole.Driver;
}
