using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;



// Dodaj tu swój namespace z DbContextem i modelem Listing, np.:
// using Src.Data;
// using Src.Models;

namespace Src.Controllers;

[ApiController]
[Route("[controller]")]
public class ListingController(AppDbContext context) : ControllerBase
{
    [HttpGet(Name = "GetListings")]
    public async Task<ActionResult<IEnumerable<Listing>>> Get()
    {
        var listings = await context.Listings.ToListAsync();
        return Ok(listings);
    }

    [HttpPost(Name = "CreateListing")]
    public async Task<ActionResult<Listing>> Post([FromBody] CreateListingRequest request)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var listing = new Listing
        {
            Type = request.Type,
            Category = request.Category,
            Title = request.Title,
            Description = request.Description,
            Date = request.Date,
            City = request.City,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            CreatedAt = DateTime.UtcNow
        };

        context.Listings.Add(listing);
        await context.SaveChangesAsync();

        return CreatedAtAction(nameof(Get), new { id = listing.Id }, listing);
    }

    [HttpDelete("clear", Name = "ClearAllListings")]
    public async Task<ActionResult> DeleteAll()
    {
        try
        {
            // Usuń wszystkie ogłoszenia
            await context.Listings.ExecuteDeleteAsync();
            return Ok(new { message = "Wszystkie ogłoszenia zostały usunięte" });
        }
        catch (Exception ex)
        {
            return BadRequest(new { error = ex.Message });
        }
    }

    [HttpDelete("{id}", Name = "DeleteListing")]
    public async Task<ActionResult> Delete(int id)
    {
        var listing = await context.Listings.FindAsync(id);
        if (listing == null)
        {
            return NotFound();
        }

        context.Listings.Remove(listing);
        await context.SaveChangesAsync();

        return Ok(new { message = $"Ogłoszenie {id} zostało usunięte" });
    }
}

public class CreateListingRequest
{
    public string Type { get; set; } = "";
    public string Category { get; set; } = "";
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public string Date { get; set; } = "";
    public string City { get; set; } = "";
    public double Latitude { get; set; }
    public double Longitude { get; set; }
}