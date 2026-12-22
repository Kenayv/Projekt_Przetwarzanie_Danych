using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Src.Controllers;

[ApiController]
[Route("[controller]")]
public class MessagesController(AppDbContext context) : ControllerBase
{
    [HttpGet("{listingId:int}", Name = "GetMessagesByListingId")]
    public async Task<IActionResult> GetByListingId(int listingId)
    {
        var messages = await context
            .Messages.Where(m => m.ListingId == listingId)
            .OrderBy(m => m.SentAt)
            .Select(m => new
            {
                m.Id,
                m.ListingId,
                m.SenderId,
                m.ReceiverId,
                m.Content,
                m.SentAt,
            })
            .ToListAsync();

        return Ok(messages);
    }
}
