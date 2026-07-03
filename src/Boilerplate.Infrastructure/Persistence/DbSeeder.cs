using Boilerplate.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Boilerplate.Infrastructure.Persistence;

/// <summary>
/// Uygulama açılışında migration'ları uygular ve örnek veriyi ekler (yalnızca Development'ta çağrılır).
/// </summary>
public static class DbSeeder
{
    public static async Task MigrateAndSeedAsync(AppDbContext db, ILogger logger, CancellationToken ct = default)
    {
        await db.Database.MigrateAsync(ct);

        if (await db.Products.AnyAsync(ct))
        {
            return;
        }

        logger.LogInformation("Seeding sample products...");

        db.Products.AddRange(
            new Product { Name = "Sample Machine Part A", Description = "Örnek kayıt", Price = 149.90m, StockQuantity = 25 },
            new Product { Name = "Sample Machine Part B", Description = "Örnek kayıt", Price = 89.50m, StockQuantity = 120 },
            new Product { Name = "Sample Sensor Unit", Description = "Örnek kayıt", Price = 1250.00m, StockQuantity = 8 });

        await db.SaveChangesAsync(ct);
    }
}
