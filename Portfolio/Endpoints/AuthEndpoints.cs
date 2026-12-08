using Microsoft.AspNetCore.Identity;
using Portfolio.DTO;
using Portfolio.Models;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {

        app.MapPost("/register", async (
            RegisterDto registerDto,
            UserManager<ApplicationUser> userManager) =>
        {
            var user = new ApplicationUser
            {
                UserName = registerDto.Email,
                Email = registerDto.Email,
                Firstname = registerDto.Firstname
            };

            var result = await userManager.CreateAsync(user, registerDto.Password);

            if (!result.Succeeded)
            {
                return Results.BadRequest(result.Errors);
            }

            var roleResult = await userManager.AddToRoleAsync(user, "Gast");

            if (!roleResult.Succeeded)
            {
                return Results.Problem("Gebruiker aangemaakt, maar rol toekennen is mislukt.");
            }

            return Results.Ok("Account succesvol aangemaakt.");
        });

        app.MapPost("/login", async (
    LoginDto loginDto,
    SignInManager<ApplicationUser> signInManager,
    UserManager<ApplicationUser> userManager) =>
{
    var result = await signInManager.PasswordSignInAsync(
        loginDto.Email,
        loginDto.Password,
        isPersistent: false,
        lockoutOnFailure: false);

    if (!result.Succeeded)
    {
        return Results.Unauthorized();
    }

    var user = await userManager.FindByEmailAsync(loginDto.Email);

    if (user == null)
    {
        return Results.Unauthorized();
    }

    var roles = await userManager.GetRolesAsync(user);

    Console.WriteLine($"Gebruiker: {user.Email}");
    Console.WriteLine($"Rollen: {string.Join(", ", roles)}");

    return Results.Ok(new
    {
        Email = user.Email,
        Roles = roles
    });
});

    }
}

