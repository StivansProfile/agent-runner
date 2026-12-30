using System.ComponentModel.DataAnnotations;

namespace Claims.Api.Options;

/// <summary>Step, time and cost limits for one investigation (T6).</summary>
public sealed class InvestigatorOptions
{
    public const string Section = "Investigator";

    [Range(1, 100)]
    public int MaxSteps { get; init; } = 15;

    [Range(1, 3600)]
    public int MaxDurationSeconds { get; init; } = 120;

    [Range(0, 10_000)]
    public int MaxCostPence { get; init; } = 5;
}
