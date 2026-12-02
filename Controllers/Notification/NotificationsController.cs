using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using WebApp_Meow_MeetNewFriends.Models;
using WebApp_Meow_MeetNewFriends.Data;
using Microsoft.EntityFrameworkCore;
namespace WebApp_Meow_MeetNewFriends.Controllers;

using Microsoft.EntityFrameworkCore;
using SQLitePCL;

public class NotificationsController : Controller
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    public NotificationsController(UserManager<ApplicationUser> userManager, ApplicationDbContext context)
    {
        _context = context;
        _userManager = userManager;
    }
    [Authorize]
    public async Task<IActionResult> Index()
    {
        var user = await _userManager.GetUserAsync(HttpContext.User);

        var notifications = await _context.Notifications
            .Include(n => n.Activity)
                .ThenInclude(a => a.Creator)
        .Where(n => n.ApplicationUser.Id == user.Id)
            .ToListAsync();
        var model = new NotifyModel { };

        if (notifications.Any())
        {
            model = new NotifyModel
            {
                User = user,
                CardNotifications = notifications
            .OrderBy(n => n.StatusRead)
        .ThenByDescending(n => n.Timestamp),

            };
        }
        else
        {
            return View("blank");
        }

        return View(model);
    }

    public async Task<IActionResult> Read(int id)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == id);

        if (notification == null) return NotFound();

        notification.StatusRead = true;
        await _context.SaveChangesAsync();

        return Ok();
    }

    public async Task<IActionResult> ReadAll()
    {
        var user = await _userManager.GetUserAsync(HttpContext.User);

        if (user == null) return Unauthorized();

        var notifications = await _context.Notifications
            .Where(n => n.ApplicationUser.Id == user.Id && !n.StatusRead)
            .ToListAsync();

        foreach (var notification in notifications)
        {
            notification.StatusRead = true;
        }

        await _context.SaveChangesAsync();

        return Ok();
    }

    public async Task<IActionResult> UnreadCount()
    {
        var user = await _userManager.GetUserAsync(HttpContext.User);
        if (user == null) return Unauthorized();

        var count = await _context.Notifications
            .CountAsync(n => n.ApplicationUser.Id == user.Id && !n.StatusRead);

        return Ok(new { count });
    }



}