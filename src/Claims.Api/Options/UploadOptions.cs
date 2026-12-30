using System.ComponentModel.DataAnnotations;

namespace Claims.Api.Options;

/// <summary>Limits on photo uploads (T8).</summary>
public sealed class UploadOptions
{
    public const string Section = "Uploads";

    [Range(1, 50 * 1024 * 1024)]
    public long MaxFileSizeBytes { get; init; } = 10 * 1024 * 1024;

    [Range(1, 50)]
    public int MaxFilesPerRequest { get; init; } = 10;

    [MinLength(1)]
    public string[] AllowedContentTypes { get; init; } = [];
}
