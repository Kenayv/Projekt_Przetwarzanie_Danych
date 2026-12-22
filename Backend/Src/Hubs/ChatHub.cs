using Microsoft.AspNetCore.SignalR;

public class ChatHub(AppDbContext context) : Hub
{
    public async Task JoinListingChat(int listingId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"listing-{listingId}");
    }

    public async Task LeaveListingChat(int listingId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"listing-{listingId}");
    }

    public async Task SendMessage(int listingId, int senderId, int receiverId, string content)
    {
        var message = new Message
        {
            ListingId = listingId,
            SenderId = senderId,
            ReceiverId = receiverId,
            Content = content.Trim(),
            SentAt = DateTime.UtcNow
        };

        context.Messages.Add(message);
        await context.SaveChangesAsync();

        var dto = new
        {
            message.Id,
            message.ListingId,
            message.SenderId,
            message.ReceiverId,
            message.Content,
            message.SentAt
        };

        await Clients.Group($"listing-{listingId}").SendAsync("ReceiveMessage", dto);
    }
}