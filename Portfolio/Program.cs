
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Portfolio.Models;

var builder = WebApplication.CreateBuilder(args);

// Database verbinden
var connectionString = builder.Configuration
    .GetConnectionString("PortfolioDatabase")
    ?? throw new InvalidOperationException(
        "Connection string ontbreekt.");

builder.Services.AddDbContext<PortfolioDbContext>(options =>
    options.UseSqlServer(connectionString));

builder.Services.AddIdentity<ApplicationUser, IdentityRole>()
.AddEntityFrameworkStores<PortfolioDbContext>()
.AddDefaultTokenProviders();

builder.Services.AddAuthorization();

// Swagger instellen
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Services toevoegen
builder.Services.AddScoped<ProjectService>();
builder.Services.AddScoped<BlogpostService>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider
        .GetRequiredService<PortfolioDbContext>();

    await dbContext.Database.MigrateAsync();

    await RoleSetup.CreateRoles(scope.ServiceProvider);
}

//Authenticatie en Autorisatie
app.UseAuthentication();
app.UseAuthorization();

// Swagger aanzetten
app.UseSwagger();
app.UseSwaggerUI();

// Routes toevoegen
app.MapProjectEndpoints();
app.MapBlogpostEndpoints();
app.MapAuthEndpoints();

// Applicatie starten
app.Run();


public partial class Program { }
