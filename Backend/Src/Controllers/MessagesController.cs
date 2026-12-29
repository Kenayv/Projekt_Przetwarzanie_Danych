using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Src.Controllers;

[ApiController]
[Authorize]
[Route("api/messages")]
public class MessagesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IReadOnlyList<ConversationResponse>> Conversations(CancellationToken ct)
    {
        var me = User.Id();
        var messages = await db.Messages.AsNoTracking()
            .Include(m => m.Listing).Include(m => m.Sender).Include(m => m.Receiver)
            .Where(m => (m.SenderId == me && !m.HiddenBySender) || (m.ReceiverId == me && !m.HiddenByReceiver))
            .ToListAsync(ct);

        return messages
            .GroupBy(m => (m.ListingId, UserId: m.SenderId == me ? m.ReceiverId : m.SenderId))
            .Select(group =>
            {
                var last = group.MaxBy(m => m.Id)!;
                var other = last.SenderId == me ? last.Receiver : last.Sender;
                return new ConversationResponse(
                    group.Key.ListingId,
                    group.Key.UserId,
                    last.Listing.Title,
                    other.DisplayName(),
                    group.Any(m => m.ReceiverId == me && m.ReadAt == null),
                    AsUtc(last.SentAt));
            })
            .OrderByDescending(c => c.LastAt)
            .ToList();
    }

    [HttpGet("{listingId:int}/{userId:int}")]
    public async Task<IReadOnlyList<MessageResponse>> Thread(int listingId, int userId, CancellationToken ct)
    {
        var me = User.Id();
        var messages = await Between(listingId, me, userId).AsNoTracking().OrderBy(m => m.Id).ToListAsync(ct);
        return messages
            .Where(m => m.SenderId == me ? !m.HiddenBySender : !m.HiddenByReceiver)
            .Select(m => new MessageResponse(m.Id, m.SenderId == me, m.Content, AsUtc(m.SentAt)))
            .ToList();
    }

    [HttpPost("{listingId:int}/{userId:int}")]
    public async Task<ActionResult<MessageResponse>> Send(
        int listingId, int userId, MessageRequest request, CancellationToken ct)
    {
        var me = User.Id();
        var content = request.Content.Trim();
        var listing = await db.Listings.FindAsync([listingId], ct);
        var receiver = await db.Users.FindAsync([userId], ct);
        if (listing is null || receiver is null) return NotFound();
        if (content.Length == 0 || userId == me || receiver.PasswordHash.Length == 0)
            return Problem("Nie można wysłać tej wiadomości.", statusCode: StatusCodes.Status400BadRequest);

        // Nową rozmowę można zacząć tylko z autorem aktywnego zgłoszenia.
        var startsWithAuthor = listing.UserId == userId && listing.Status == ListingStatus.Active;
        if (!startsWithAuthor && !await Between(listingId, me, userId).AnyAsync(ct))
            return Problem("Nie możesz rozpocząć tej rozmowy.", statusCode: StatusCodes.Status403Forbidden);

        var message = new Message { SenderId = me, ReceiverId = userId, ListingId = listingId, Content = content };
        db.Messages.Add(message);
        await db.SaveChangesAsync(ct);
        return StatusCode(StatusCodes.Status201Created,
            new MessageResponse(message.Id, true, message.Content, AsUtc(message.SentAt)));
    }

    [HttpPost("{listingId:int}/{userId:int}/read")]
    public async Task<IActionResult> Read(int listingId, int userId, CancellationToken ct)
    {
        var me = User.Id();
        await Between(listingId, me, userId)
            .Where(m => m.ReceiverId == me && m.ReadAt == null)
            .ExecuteUpdateAsync(s => s.SetProperty(m => m.ReadAt, DateTime.UtcNow), ct);
        return NoContent();
    }

    // Ukrywa rozmowę tylko usuwającemu.
    [HttpDelete("{listingId:int}/{userId:int}")]
    public async Task<IActionResult> Delete(int listingId, int userId, CancellationToken ct)
    {
        var me = User.Id();
        var messages = await Between(listingId, me, userId).ToListAsync(ct);
        if (messages.Count == 0) return NotFound();
        foreach (var message in messages)
        {
            if (message.SenderId == me) message.HiddenBySender = true;
            else
            {
                message.HiddenByReceiver = true;
                message.ReadAt ??= DateTime.UtcNow;
            }
        }
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private IQueryable<Message> Between(int listingId, int me, int other) =>
        db.Messages.Where(m => m.ListingId == listingId &&
            ((m.SenderId == me && m.ReceiverId == other) || (m.SenderId == other && m.ReceiverId == me)));

    private static DateTimeOffset AsUtc(DateTime value) => new(DateTime.SpecifyKind(value, DateTimeKind.Utc));
}
