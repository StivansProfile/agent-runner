using System.ComponentModel.DataAnnotations;

namespace Claims.Api.Options;

/// <summary>Shared settings for calls to outside services (MOT, AI).</summary>
public sealed class OutsideServicesOptions
{
    public const string Section = "OutsideServices";

    /// <summary>Every outside call has a time limit.</summary>
    [Range(1, 120)]
    public int TimeoutSeconds { get; init; } = 10;

    /// <summary>Swap MOT and AI calls for fakes (tests, local runs).</summary>
    public bool UseFakes { get; init; } = true;
}

public sealed class MotOptions
{
    public const string Section = "Mot";

    [Required, Url]
    public string BaseUrl { get; init; } = string.Empty;

    /// <summary>Set through user secrets or environment variables, never in code.</summary>
    public string? ApiKey { get; init; }
}

public sealed class AiOptions
{
    public const string Section = "Ai";

    [Required]
    public string Model { get; init; } = string.Empty;

    /// <summary>Set through user secrets or environment variables, never in code.</summary>
    public string? ApiKey { get; init; }
}
