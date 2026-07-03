using Boilerplate.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Boilerplate.Application.Common;

/// <summary>
/// Application katmanının Infrastructure'a doğrudan bağımlı olmadan
/// veritabanına erişmesini sağlayan soyutlama.
/// </summary>
public interface IAppDbContext
{
    DbSet<Product> Products { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
