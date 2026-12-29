using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace Src.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(AppDbContext db, IPasswordHasher<User> hasher) : ControllerBase
{
    [HttpPost("register")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<UserResponse>> Register(CredentialsRequest request, CancellationToken ct)
    {
        var email = Normalize(request.Email);
        if (await db.Users.AnyAsync(u => u.Email == email, ct))
            return Problem("Konto z tym adresem już istnieje.", statusCode: StatusCodes.Status409Conflict);

        var user = new User { Email = email, Settings = new UserSettings { Theme = Theme.Light } };
        user.PasswordHash = hasher.HashPassword(user, request.Password);
        db.Users.Add(user);
        await db.SaveChangesAsync(ct);

        await SignInAsync(user);
        return StatusCode(StatusCodes.Status201Created, ToResponse(user));
    }

    [HttpPost("login")]
    [EnableRateLimiting("auth")]
    public async Task<ActionResult<UserResponse>> Login(CredentialsRequest request, CancellationToken ct)
    {
        var email = Normalize(request.Email);
        var user = await db.Users.Include(u => u.Settings).FirstOrDefaultAsync(u => u.Email == email, ct);
        if (user is null || user.PasswordHash.Length == 0 ||
            hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password) == PasswordVerificationResult.Failed)
        {
            return Problem("Nieprawidłowy e-mail lub hasło.", statusCode: StatusCodes.Status401Unauthorized);
        }

        await SignInAsync(user);
        return ToResponse(user);
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);
        return NoContent();
    }

    [HttpGet("me")]
    public async Task<ActionResult<UserResponse>> Me(CancellationToken ct)
    {
        var id = User.FindId();
        var user = id is null
            ? null
            : await db.Users.Include(u => u.Settings).FirstOrDefaultAsync(u => u.Id == id, ct);
        return user is null ? NoContent() : ToResponse(user);
    }

    private static string Normalize(string email) => email.Trim().ToLowerInvariant();

    private static UserResponse ToResponse(User user) =>
        new(user.Id, user.Email, (user.Settings?.Theme ?? Theme.Light).ToString().ToLowerInvariant());

    private Task SignInAsync(User user)
    {
        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, user.Id.ToString())],
            CookieAuthenticationDefaults.AuthenticationScheme);
        return HttpContext.SignInAsync(
            CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(identity),
            new AuthenticationProperties { IsPersistent = true });
    }
}
