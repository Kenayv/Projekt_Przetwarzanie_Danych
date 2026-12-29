using System.Globalization;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Src.Controllers;

[ApiController]
[Authorize]
[Route("api")]
public class ImportController(AppDbContext db) : ControllerBase
{
    [HttpPost("import")]
    public async Task<ActionResult<ImportResponse>> Import(ImportRequest request, CancellationToken ct)
    {
        var me = User.Id();
        var categories = await db.Categories.Where(c => c.Slug != null).ToDictionaryAsync(c => c.Slug!, ct);
        var listingKeys = (await db.Listings.Where(l => l.UserId == me && l.ImportKey != null)
            .Select(l => l.ImportKey!).ToListAsync(ct)).ToHashSet();
        var chatKeys = (await db.ArchivedChats.Where(a => a.UserId == me)
            .Select(a => a.ImportKey).ToListAsync(ct)).ToHashSet();
        int listings = 0, chats = 0, skipped = 0;

        foreach (var item in request.Listings)
        {
            if (!Fits(item.Key, 200) || !Fits(item.Title, 200) || !Fits(item.Description, 2000) ||
                item.City?.Length > 100 || item.Latitude is not (>= -90 and <= 90) ||
                item.Longitude is not (>= -180 and <= 180) ||
                !DateTime.TryParse(item.Date, CultureInfo.InvariantCulture, DateTimeStyles.None, out var date) ||
                !listingKeys.Add(item.Key!))
            {
                skipped++;
                continue;
            }

            db.Listings.Add(new Listing
            {
                UserId = me,
                Category = categories.GetValueOrDefault(item.Category ?? "") ?? categories["inne"],
                Title = item.Title!,
                Description = item.Description!,
                Type = item.Type == "znalezione" ? ListingType.Found : ListingType.Lost,
                Latitude = item.Latitude.Value,
                Longitude = item.Longitude.Value,
                EventCity = item.City,
                EventDate = date,
                ExpiresAt = DateTime.UtcNow.AddDays(30),
                ImportKey = item.Key,
            });
            listings++;
        }

        foreach (var chat in request.Chats)
        {
            var messages = chat.Messages?.Where(m => Fits(m.Text, 2000)).Take(1000).ToList();
            if (!Fits(chat.Key, 200) || messages is not { Count: > 0 } || !chatKeys.Add(chat.Key!))
            {
                skipped++;
                continue;
            }

            var title = string.IsNullOrWhiteSpace(chat.Title) ? "Rozmowa" : chat.Title;
            db.ArchivedChats.Add(new ArchivedChat
            {
                UserId = me,
                ImportKey = chat.Key!,
                Title = title.Length > 200 ? title[..200] : title,
                MessagesJson = JsonSerializer.Serialize(messages),
            });
            chats++;
        }

        await db.SaveChangesAsync(ct);
        return new ImportResponse(listings, chats, skipped);
    }

    [HttpGet("archive")]
    public async Task<IReadOnlyList<ArchiveResponse>> Archive(CancellationToken ct)
    {
        var me = User.Id();
        var chats = await db.ArchivedChats.AsNoTracking().Where(a => a.UserId == me).ToListAsync(ct);
        return chats.Select(a => new ArchiveResponse(
            a.Id, a.Title, JsonSerializer.Deserialize<List<ArchivedMessage>>(a.MessagesJson) ?? [])).ToList();
    }

    [HttpDelete("archive/{id:int}")]
    public async Task<IActionResult> DeleteArchive(int id, CancellationToken ct)
    {
        var me = User.Id();
        var deleted = await db.ArchivedChats.Where(a => a.Id == id && a.UserId == me).ExecuteDeleteAsync(ct);
        return deleted == 0 ? NotFound() : NoContent();
    }

    private static bool Fits(string? text, int max) => !string.IsNullOrWhiteSpace(text) && text.Length <= max;
}
