namespace Boilerplate.Domain.Common;

/// <summary>
/// Tüm entity'lerin ortak alanlarını taşıyan temel sınıf.
/// </summary>
public abstract class BaseEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAtUtc { get; set; }
}
