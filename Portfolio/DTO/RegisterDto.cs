namespace Portfolio.DTO;

public class RegisterDto
{
    public required string Email { get; set; }
    public required string Password { get; set; }
    public string? Firstname { get; set; }
}