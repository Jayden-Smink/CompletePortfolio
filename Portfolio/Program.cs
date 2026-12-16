using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.HttpOverrides;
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

// Inlogcookie beveiligen
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    options.Cookie.SameSite = SameSiteMode.Strict;

    // API: geen redirect naar een loginpagina, maar een statuscode
    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

// CSRF-bescherming: token wordt verwacht in de header X-CSRF-TOKEN
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;   // AANGEPAST (was Always)
    options.Cookie.SameSite = SameSiteMode.Strict;
});

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});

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

app.UseForwardedHeaders();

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

// Frontend haalt hier een CSRF-token op voor schrijfacties
app.MapGet("/api/security/csrf", (IAntiforgery antiforgery, HttpContext context) =>
{
    var tokens = antiforgery.GetAndStoreTokens(context);
    return Results.Ok(new { token = tokens.RequestToken });
});

// Applicatie starten
app.Run();


public partial class Program { }