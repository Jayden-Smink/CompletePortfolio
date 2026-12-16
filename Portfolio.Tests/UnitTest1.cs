using System.Net;
using Xunit;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Portfolio.Models;
using Microsoft.AspNetCore.Mvc.Testing;

public class ApiTests : IClassFixture<PortfolioWebApplicationFactory>
{
    private readonly PortfolioWebApplicationFactory _factory;
    private readonly HttpClient _client;

    public ApiTests(PortfolioWebApplicationFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost")
        });
    }

    // Haalt een CSRF-token op (na het inloggen) en stuurt het daarna
    // automatisch mee bij elk verzoek, net als de React-frontend doet.
    private async Task AddCsrfTokenAsync()
    {
        var response = await _client.GetFromJsonAsync<CsrfResponse>("/api/security/csrf");

        _client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
        _client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", response!.Token);
    }

    private record CsrfResponse(string Token);

    [Fact]
    public async Task GetProjects_ReturnsOk()
    {
        // Arrange
        await _factory.ResetDatabaseAsync();

        // Act
        var response = await _client.GetAsync("/api/projects");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task GetBlogposts_ReturnsOk()
    {
        // Arrange
        await _factory.ResetDatabaseAsync();

        // Act
        var response = await _client.GetAsync("/api/blogposts");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task CreateProject_WithoutLogin_ReturnsUnauthorized()
    {
        await _factory.ResetDatabaseAsync();

        var response = await _client.PostAsync(
            "/api/projects",
            new StringContent(
                "{}",
                System.Text.Encoding.UTF8,
                "application/json"));

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Gast_CanReadProjects_ButCannotCreateProject()
    {
        await _factory.ResetDatabaseAsync();

        // Gast registreren
        var registerResponse = await _client.PostAsJsonAsync(
            "/api/auth/register",
            new
            {
                Email = "gast@test.nl",
                Password = "Test123!",
                Firstname = "TestGast"
            });

        Assert.Equal(HttpStatusCode.OK, registerResponse.StatusCode);

        // Controleren welke rol de nieuwe gebruiker heeft
        using var scope = _factory.Services.CreateScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var registeredUser = await userManager.FindByEmailAsync("gast@test.nl");

        Assert.NotNull(registeredUser);

        var roles = await userManager.GetRolesAsync(registeredUser);

        Assert.Contains("Gast", roles);
        Assert.DoesNotContain("Editor", roles);
        Assert.DoesNotContain("Admin", roles);

        // Gast inloggen
        var loginResponse = await _client.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                Email = "gast@test.nl",
                Password = "Test123!"
            });

        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);
        await AddCsrfTokenAsync();

        // Gast mag projecten bekijken
        var getResponse = await _client.GetAsync("/api/projects");

        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

        // Gast mag geen projecten toevoegen
        var postResponse = await _client.PostAsJsonAsync(
            "/api/projects",
            new { });

        Assert.Equal(HttpStatusCode.Forbidden, postResponse.StatusCode);
    }

    [Fact]
    public async Task Editor_CanCreateUpdateAndDeleteProject()
    {
        await _factory.ResetDatabaseAsync();

        using var scope = _factory.Services.CreateScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var user = new ApplicationUser
        {
            UserName = "editor@test.nl",
            Email = "editor@test.nl"
        };

        var result = await userManager.CreateAsync(user, "Test123!");
        Assert.True(result.Succeeded);

        var roleResult = await userManager.AddToRoleAsync(user, "Editor");
        Assert.True(roleResult.Succeeded);

        // Inloggen als Editor
        var loginResponse = await _client.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                Email = "editor@test.nl",
                Password = "Test123!"
            });

        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);
        await AddCsrfTokenAsync();

        // Project aanmaken
        var project = new
        {
            Titel = "Testproject",
            Beschrijving = "Een project voor integratietests",
            Categorie = "School",
            GitHubUrl = "https://github.com/test/project",
            Datum = new DateOnly(2026, 11, 29)
        };

        var postResponse = await _client.PostAsJsonAsync(
            "/api/projects", project);

        Assert.Equal(HttpStatusCode.Created, postResponse.StatusCode);

        var createdProject = await postResponse.Content
    .ReadFromJsonAsync<ProjectResponse>();

        Assert.NotNull(createdProject);
        Assert.True(createdProject.Id > 0);
        Assert.Equal("Testproject", createdProject.Titel);
        Assert.Equal("Een project voor integratietests", createdProject.Beschrijving);

        // Project ophalen via ID
        var getResponse = await _client.GetAsync(
            $"/api/projects/{createdProject.Id}");

        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

        var retrievedProject = await getResponse.Content
            .ReadFromJsonAsync<ProjectResponse>();

        Assert.NotNull(retrievedProject);
        Assert.Equal("Testproject", retrievedProject.Titel);

        // Project aanpassen
        var updatedProject = new
        {
            Titel = "Aangepast testproject",
            Beschrijving = "De beschrijving is aangepast",
            Categorie = "School",
            GitHubUrl = "https://github.com/test/project",
            Datum = new DateOnly(2026, 11, 29)
        };

        var putResponse = await _client.PutAsJsonAsync(
            $"/api/projects/{createdProject.Id}", updatedProject);

        Assert.Equal(HttpStatusCode.OK, putResponse.StatusCode);

        var updatedProjectResult = await putResponse.Content
    .ReadFromJsonAsync<ProjectResponse>();

        Assert.NotNull(updatedProjectResult);
        Assert.Equal("Aangepast testproject", updatedProjectResult.Titel);
        Assert.Equal("De beschrijving is aangepast", updatedProjectResult.Beschrijving);

        // Project verwijderen
        var deleteResponse = await _client.DeleteAsync(
            $"/api/projects/{createdProject.Id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);

        // Controleren dat het project daadwerkelijk verwijderd is
        var getDeletedResponse = await _client.GetAsync(
            $"/api/projects/{createdProject.Id}");

        Assert.Equal(HttpStatusCode.NotFound, getDeletedResponse.StatusCode);
    }

    [Fact]
    public async Task Admin_CanCreateProject()
    {
        // Arrange
        await _factory.ResetDatabaseAsync();

        using var scope = _factory.Services.CreateScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var user = new ApplicationUser
        {
            UserName = "admin@test.nl",
            Email = "admin@test.nl"
        };

        var result = await userManager.CreateAsync(user, "Test123!");
        Assert.True(result.Succeeded);

        var roleResult = await userManager.AddToRoleAsync(user, "Admin");
        Assert.True(roleResult.Succeeded);

        // Inloggen als Admin
        var loginResponse = await _client.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                Email = "admin@test.nl",
                Password = "Test123!"
            });

        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);
        await AddCsrfTokenAsync();

        // Act
        var response = await _client.PostAsJsonAsync(
            "/api/projects",
            new
            {
                Titel = "Admin testproject",
                Beschrijving = "Aangemaakt door een Admin",
                Categorie = "Test",
                GitHubUrl = "https://github.com/test/admin",
                Datum = new DateOnly(2026, 11, 30)
            });

        // Assert
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    public async Task GetProject_WithUnknownId_ReturnsNotFound()
    {
        // Arrange
        await _factory.ResetDatabaseAsync();

        // Act
        var response = await _client.GetAsync("/api/projects/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task CreateProject_WithInvalidJson_ReturnsBadRequest()
    {
        // Arrange
        await _factory.ResetDatabaseAsync();

        // Eerst inloggen als Editor
        using var scope = _factory.Services.CreateScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var user = new ApplicationUser
        {
            UserName = "invalidproject@test.nl",
            Email = "invalidproject@test.nl"
        };

        var result = await userManager.CreateAsync(user, "Test123!");
        Assert.True(result.Succeeded);

        var roleResult = await userManager.AddToRoleAsync(user, "Editor");
        Assert.True(roleResult.Succeeded);

        var loginResponse = await _client.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                Email = "invalidproject@test.nl",
                Password = "Test123!"
            });

        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);
        await AddCsrfTokenAsync();

        // Act: ongeldige JSON versturen
        var response = await _client.PostAsync(
            "/api/projects",
            new StringContent(
                "{ ongeldige json }",
                System.Text.Encoding.UTF8,
                "application/json"));

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Editor_CanCreateUpdateAndDeleteBlogpost()
    {
        await _factory.ResetDatabaseAsync();

        using var scope = _factory.Services.CreateScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var user = new ApplicationUser
        {
            UserName = "editorblog@test.nl",
            Email = "editorblog@test.nl"
        };

        var result = await userManager.CreateAsync(user, "Test123!");
        Assert.True(result.Succeeded);

        var roleResult = await userManager.AddToRoleAsync(user, "Editor");
        Assert.True(roleResult.Succeeded);

        // Inloggen als Editor
        var loginResponse = await _client.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                Email = "editorblog@test.nl",
                Password = "Test123!"
            });

        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);
        await AddCsrfTokenAsync();

        // Blogpost aanmaken
        var blogpost = new
        {
            Titel = "Mijn eerste testblog",
            Inhoud = "Dit is een testblog voor de integratietests.",
            Publicatiedatum = new DateOnly(2026, 11, 29)
        };

        var postResponse = await _client.PostAsJsonAsync(
            "/api/blogposts", blogpost);

        Assert.Equal(HttpStatusCode.Created, postResponse.StatusCode);

        var createdBlogpost = await postResponse.Content
    .ReadFromJsonAsync<BlogpostResponse>();

        Assert.NotNull(createdBlogpost);
        Assert.True(createdBlogpost.Id > 0);
        Assert.Equal("Mijn eerste testblog", createdBlogpost.Titel);
        Assert.Equal("Dit is een testblog voor de integratietests.", createdBlogpost.Inhoud);

        // Blogpost ophalen via ID
        var getResponse = await _client.GetAsync(
            $"/api/blogposts/{createdBlogpost.Id}");

        Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

        var retrievedBlogpost = await getResponse.Content
            .ReadFromJsonAsync<BlogpostResponse>();

        Assert.NotNull(retrievedBlogpost);
        Assert.Equal("Mijn eerste testblog", retrievedBlogpost.Titel);

        // Blogpost aanpassen
        var updatedBlogpost = new
        {
            Titel = "Aangepaste testblog",
            Inhoud = "De inhoud is aangepast.",
            Publicatiedatum = new DateOnly(2026, 11, 29)
        };

        var putResponse = await _client.PutAsJsonAsync(
            $"/api/blogposts/{createdBlogpost.Id}", updatedBlogpost);

        Assert.Equal(HttpStatusCode.OK, putResponse.StatusCode);

        var updatedBlogpostResult = await putResponse.Content
    .ReadFromJsonAsync<BlogpostResponse>();

        Assert.NotNull(updatedBlogpostResult);
        Assert.Equal("Aangepaste testblog", updatedBlogpostResult.Titel);
        Assert.Equal("De inhoud is aangepast.", updatedBlogpostResult.Inhoud);

        // Blogpost verwijderen
        var deleteResponse = await _client.DeleteAsync(
            $"/api/blogposts/{createdBlogpost.Id}");

        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);

        // Controleren dat de blogpost daadwerkelijk verwijderd is
        var getDeletedResponse = await _client.GetAsync(
            $"/api/blogposts/{createdBlogpost.Id}");

        Assert.Equal(HttpStatusCode.NotFound, getDeletedResponse.StatusCode);
    }

    [Fact]
    public async Task GetBlogpost_WithUnknownId_ReturnsNotFound()
    {
        // Arrange
        await _factory.ResetDatabaseAsync();

        // Act
        var response = await _client.GetAsync("/api/blogposts/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task UpdateAndDelete_WithUnknownIds_ReturnNotFound()
    {
        // Arrange
        await _factory.ResetDatabaseAsync();

        using var scope = _factory.Services.CreateScope();

        var userManager = scope.ServiceProvider
            .GetRequiredService<UserManager<ApplicationUser>>();

        var user = new ApplicationUser
        {
            UserName = "unknownid@test.nl",
            Email = "unknownid@test.nl"
        };

        var result = await userManager.CreateAsync(user, "Test123!");
        Assert.True(result.Succeeded);

        var roleResult = await userManager.AddToRoleAsync(user, "Editor");
        Assert.True(roleResult.Succeeded);

        var loginResponse = await _client.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                Email = "unknownid@test.nl",
                Password = "Test123!"
            });

        Assert.Equal(HttpStatusCode.OK, loginResponse.StatusCode);
        await AddCsrfTokenAsync();

        // Act & Assert: onbekend project aanpassen
        var updateProjectResponse = await _client.PutAsJsonAsync(
            "/api/projects/99999",
            new
            {
                Titel = "Test",
                Beschrijving = "Test",
                Categorie = "Test",
                GitHubUrl = "https://github.com/test",
                Datum = new DateOnly(2026, 11, 30)
            });

        Assert.Equal(
            HttpStatusCode.NotFound,
            updateProjectResponse.StatusCode);

        // Act & Assert: onbekend project verwijderen
        var deleteProjectResponse = await _client.DeleteAsync(
            "/api/projects/99999");

        Assert.Equal(
            HttpStatusCode.NotFound,
            deleteProjectResponse.StatusCode);

        // Act & Assert: onbekende blogpost aanpassen
        var updateBlogpostResponse = await _client.PutAsJsonAsync(
            "/api/blogposts/99999",
            new
            {
                Titel = "Test",
                Inhoud = "Test",
                Publicatiedatum = new DateOnly(2026, 11, 30)
            });

        Assert.Equal(
            HttpStatusCode.NotFound,
            updateBlogpostResponse.StatusCode);

        // Act & Assert: onbekende blogpost verwijderen
        var deleteBlogpostResponse = await _client.DeleteAsync(
            "/api/blogposts/99999");

        Assert.Equal(
            HttpStatusCode.NotFound,
            deleteBlogpostResponse.StatusCode);
    }
}

public class ProjectResponse
{
    public int Id { get; set; }
    public string Titel { get; set; } = "";
    public string Beschrijving { get; set; } = "";
    public string Categorie { get; set; } = "";
    public string GitHubUrl { get; set; } = "";
    public DateOnly Datum { get; set; }
}

public class BlogpostResponse
{
    public int Id { get; set; }
    public string Titel { get; set; } = "";
    public string Inhoud { get; set; } = "";
    public DateOnly Publicatiedatum { get; set; }
}