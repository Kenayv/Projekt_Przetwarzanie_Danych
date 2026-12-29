using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Src.Controllers;

[ApiController]
[Route("api/listings")]
public class ListingsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IReadOnlyList<ListingResponse>> Get(CancellationToken ct)
    {
        var me = User.FindId();
        var listings = await db.Listings.AsNoTracking()
            .Include(l => l.Category).Include(l => l.User)
            .Where(l => l.Status == ListingStatus.Active)
            .OrderByDescending(l => l.CreatedAt).ThenBy(l => l.Id)
            .ToListAsync(ct);
        return listings.Select(l => ToResponse(l, me)).ToList();
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<ListingResponse>> Create(ListingRequest request, CancellationToken ct)
    {
        var category = await db.Categories.FirstOrDefaultAsync(c => c.Slug == request.Category, ct);
        if (category is null) return Problem("Nieznana kategoria.", statusCode: StatusCodes.Status400BadRequest);

        var user = await db.Users.FindAsync([User.Id()], ct);
        if (user is null) return Unauthorized();

        var listing = new Listing { User = user, ExpiresAt = DateTime.UtcNow.AddDays(30) };
        Apply(listing, request, category);
        db.Listings.Add(listing);
        await db.SaveChangesAsync(ct);
        return StatusCode(StatusCodes.Status201Created, ToResponse(listing, user.Id));
    }

    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<ActionResult<ListingResponse>> Update(int id, ListingRequest request, CancellationToken ct)
    {
        var listing = await FindOwnAsync(id, ct);
        if (listing is null) return NotFound();
        var category = await db.Categories.FirstOrDefaultAsync(c => c.Slug == request.Category, ct);
        if (category is null) return Problem("Nieznana kategoria.", statusCode: StatusCodes.Status400BadRequest);

        Apply(listing, request, category);
        await db.SaveChangesAsync(ct);
        return ToResponse(listing, listing.UserId);
    }

    // Zgłoszenie jest zamykane, a nie kasowane, żeby rozmowy o nim nie znikały drugiej osobie.
    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var listing = await FindOwnAsync(id, ct);
        if (listing is null) return NotFound();
        listing.Status = ListingStatus.Closed;
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private Task<Listing?> FindOwnAsync(int id, CancellationToken ct)
    {
        var me = User.Id();
        return db.Listings.Include(l => l.User)
            .FirstOrDefaultAsync(l => l.Id == id && l.UserId == me && l.Status == ListingStatus.Active, ct);
    }

    private static void Apply(Listing listing, ListingRequest request, Category category)
    {
        var city = request.City.Trim();
        // Województwo pochodzi z danych przykładowych i przestaje pasować po zmianie miasta.
        if (listing.EventCity != city) listing.Voivodeship = null;
        listing.Type = request.Type == "znalezione" ? ListingType.Found : ListingType.Lost;
        listing.Category = category;
        listing.Title = request.Title.Trim();
        listing.Description = request.Description.Trim();
        listing.EventDate = request.Date!.Value;
        listing.EventCity = city;
        listing.Latitude = request.Latitude!.Value;
        listing.Longitude = request.Longitude!.Value;
    }

    private static ListingResponse ToResponse(Listing l, int? me) => new(
        l.Id,
        l.Type == ListingType.Found ? "znalezione" : "zgubione",
        l.Category.Slug ?? "inne",
        l.Category.Name,
        l.Title,
        l.Description,
        l.EventDate.ToString(
            l.EventDate.TimeOfDay == TimeSpan.Zero ? "yyyy-MM-dd" : "yyyy-MM-dd'T'HH:mm",
            CultureInfo.InvariantCulture),
        l.EventCity ?? "",
        l.Voivodeship,
        l.Latitude,
        l.Longitude,
        l.UserId,
        l.User.DisplayName(),
        l.UserId == me,
        l.UserId != me && l.User.PasswordHash.Length > 0);
}
