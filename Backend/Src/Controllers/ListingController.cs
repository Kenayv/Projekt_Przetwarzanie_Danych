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
}