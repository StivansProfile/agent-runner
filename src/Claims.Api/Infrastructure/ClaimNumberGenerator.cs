using System.Security.Cryptography;

namespace Claims.Api.Infrastructure;

public static class ClaimNumberGenerator
{
    private const string Alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    /// <summary>For example CLM-20261230-7KQ4M2.</summary>
    public static string Next(DateTimeOffset now) =>
        $"CLM-{now:yyyyMMdd}-{RandomNumberGenerator.GetString(Alphabet, 6)}";
}
