using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Src.Controllers;

[ApiController]
[Authorize]
[Route("api/settings")]
public class SettingsController(AppDbContext db) : ControllerBase
{
    [HttpPut]
    public async Task<IActionResult> Update(SettingsRequest request, CancellationToken ct)
    {
        var me = User.Id();
        var settings = await db.UserSettings.FirstOrDefaultAsync(s => s.UserId == me, ct);
        if (settings is null)
        {
            settings = new UserSettings { UserId = me };
            db.UserSettings.Add(settings);
        }
        settings.Theme = Enum.Parse<Theme>(request.Theme, ignoreCase: true);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }
}
