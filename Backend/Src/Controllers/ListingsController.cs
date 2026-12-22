using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Src.Controllers;

[ApiController]
[Route("[controller]")]
public class ListingsController(AppDbContext context) : ControllerBase
{
    [HttpGet("all", Name = "GetListings")]
    public async Task<ActionResult<IEnumerable<Listing>>> Get()
    {
        var listings = await context.Listings.ToListAsync();
        return Ok(listings);
    }

    [HttpGet("{id:int}", Name = "GetListingById")]
    public async Task<ActionResult<Listing>> GetById(int id)
    {
        var listing = await context.Listings.FindAsync(id);

        if (listing is null)
        {
            return NotFound();
        }

        return Ok(listing);
    }
}
