using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.EntityFrameworkCore;

public class PortfolioWebApplicationFactory
    : WebApplicationFactory<Program>
{
    private static readonly string TestConnectionString =
    Environment.GetEnvironmentVariable("TEST_CONNECTION_STRING")
    ?? "Server=JaydenSmink\\SQLEXPRESS02;Database=PortfolioTestDb;Trusted_Connection=True;TrustServerCertificate=True;";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<DbContextOptions<PortfolioDbContext>>();

            services.AddDbContext<PortfolioDbContext>(options =>
                options.UseSqlServer(TestConnectionString));
        });
    }

    public async Task ResetDatabaseAsync()
    {
        using var scope = Services.CreateScope();

        var dbContext = scope.ServiceProvider
            .GetRequiredService<PortfolioDbContext>();

        var databaseName = dbContext.Database
            .GetDbConnection().Database;

        Console.WriteLine($"TESTDATABASE: {databaseName}");

        if (databaseName != "PortfolioTestDb")
        {
            throw new InvalidOperationException(
                $"Verkeerde database: {databaseName}. Reset afgebroken.");
        }

        await dbContext.Database.EnsureDeletedAsync();
        await dbContext.Database.MigrateAsync();

        await RoleSetup.CreateRoles(scope.ServiceProvider);
    }
}