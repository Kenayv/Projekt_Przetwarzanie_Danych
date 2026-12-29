using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using System.Text.Json.Serialization;

namespace Src.Controllers;

/// <summary>Dane logowania i rejestracji.</summary>
public sealed record CredentialsRequest
{
    [Required, EmailAddress, MaxLength(255)]
    public required string Email { get; init; }

    [Required, MinLength(8), MaxLength(128)]
    public required string Password { get; init; }
}

/// <summary>Zalogowany użytkownik.</summary>
public sealed record UserResponse(int Id, string Email, string Theme);

/// <summary>Ustawienia użytkownika.</summary>
public sealed record SettingsRequest
{
    [Required, RegularExpression("system|light|dark")]
    public required string Theme { get; init; }
}

/// <summary>Treść zgłoszenia.</summary>
public sealed record ListingRequest
{
    [Required, RegularExpression("zgubione|znalezione")]
    public required string Type { get; init; }

    [Required, MaxLength(50)]
    public required string Category { get; init; }

    [Required, MaxLength(200)]
    public required string Title { get; init; }

    [Required, MaxLength(2000)]
    public required string Description { get; init; }

    [Required]
    public required DateTime? Date { get; init; }

    [Required, MaxLength(100)]
    public required string City { get; init; }

    [Required, Range(-90d, 90d)]
    public required double? Latitude { get; init; }

    [Required, Range(-180d, 180d)]
    public required double? Longitude { get; init; }
}

/// <summary>Zgłoszenie widoczne na mapie.</summary>
public sealed record ListingResponse(
    int Id,
    string Type,
    string Category,
    [property: JsonPropertyName("category_name")] string CategoryName,
    string Title,
    string Description,
    string Date,
    string City,
    string? Voivodeship,
    double Latitude,
    double Longitude,
    int OwnerId,
    string OwnerName,
    bool Mine,
    bool CanMessage);

/// <summary>Nowa wiadomość.</summary>
public sealed record MessageRequest
{
    [Required, MaxLength(2000)]
    public required string Content { get; init; }
}

/// <summary>Wiadomość w rozmowie.</summary>
public sealed record MessageResponse(int Id, bool Mine, string Text, DateTimeOffset SentAt);

/// <summary>Rozmowa o zgłoszeniu z jednym użytkownikiem.</summary>
public sealed record ConversationResponse(
    int ListingId, int UserId, string Title, string Name, bool Unread, DateTimeOffset LastAt);

/// <summary>Wiadomość z zaimportowanego archiwum.</summary>
public sealed record ArchivedMessage
{
    public bool Mine { get; init; }
    public string Text { get; init; } = "";
}

/// <summary>Zaimportowana rozmowa tylko do odczytu.</summary>
public sealed record ArchiveResponse(int Id, string Title, IReadOnlyList<ArchivedMessage> Messages);

/// <summary>Zgłoszenie przenoszone z przeglądarki.</summary>
public sealed record ImportListing
{
    public string? Key { get; init; }
    public string? Type { get; init; }
    public string? Category { get; init; }
    public string? Title { get; init; }
    public string? Description { get; init; }
    public string? Date { get; init; }
    public string? City { get; init; }
    public double? Latitude { get; init; }
    public double? Longitude { get; init; }
}

/// <summary>Rozmowa przenoszona z przeglądarki.</summary>
public sealed record ImportChat
{
    public string? Key { get; init; }
    public string? Title { get; init; }
    public List<ArchivedMessage>? Messages { get; init; }
}

/// <summary>Stare dane z przeglądarki.</summary>
public sealed record ImportRequest
{
    [MaxLength(500)]
    public List<ImportListing> Listings { get; init; } = [];

    [MaxLength(200)]
    public List<ImportChat> Chats { get; init; } = [];
}

/// <summary>Wynik importu.</summary>
public sealed record ImportResponse(int Listings, int Chats, int Skipped);

internal static class UserExtensions
{
    public static int? FindId(this ClaimsPrincipal user) =>
        int.TryParse(user.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : null;

    public static int Id(this ClaimsPrincipal user) =>
        user.FindId() ?? throw new InvalidOperationException("Brak identyfikatora użytkownika.");

    public static string DisplayName(this User user) =>
        string.IsNullOrWhiteSpace(user.FirstName) ? user.Email.Split('@')[0] : user.FirstName;
}
