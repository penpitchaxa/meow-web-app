using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using WebApp_Meow_MeetNewFriends.Models;
using WebApp_Meow_MeetNewFriends.Data;
namespace WebApp_Meow_MeetNewFriends.Controllers;

using System.Runtime.CompilerServices;
using Microsoft.EntityFrameworkCore;


public class FeedController : Controller
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;

    public FeedController(UserManager<ApplicationUser> userManager, ApplicationDbContext context)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<IActionResult> Index()
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var user = await _userManager.GetUserAsync(HttpContext.User);


        var query = _context.Activities
            .AsNoTracking()
            .Where(a => a.CloseDate >= today && a.Status != "Closed")
            .Include(a => a.Creator)
            .Include(a => a.Participants)
            .AsQueryable();

        
        if (user != null)
        {
            var age = today.Year - user.BirthDay.Year;

                if (user.BirthDay > today.AddYears(-age))
                    age--;
                query = query.Where(a => a.MinAge <= age);
        }
        var activities = await query
            .OrderByDescending(a => a.Status == "Open" ? 1 : 0)
            .ThenByDescending(a => a.Timestamp)
            .ToListAsync();
        if (user != null)
        {
            if (user.Interests != null && user.Interests.Any())
            {
                activities = activities
            .OrderByDescending(a => user.Interests.Contains(a.Category) ? 1 : 0)
            .ThenByDescending(a => a.Timestamp)
            .ToList();
            }
        }
        
        var model = activities.Select(a => new ActivityCardModel
        {
            Creator = a.Creator,
            Activity = a,

        }).ToList();

        var ViewModel = new ViewUserModelActivity
        {
            User = user,
            ActivityCardModel = model
        };

        return View(ViewModel);
    }

    public async Task<IActionResult> Filter(List<string> category, string sort)
    {
        var user = await _userManager.GetUserAsync(HttpContext.User);
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var query = _context.Activities
            .AsNoTracking()
            .Where(a => a.CloseDate >= today && a.Status != "Closed")
            .Include(a => a.Creator)
            .Include(a => a.Participants)
            .AsQueryable();
        if (user != null)
        {
            var age = today.Year - user.BirthDay.Year;
                if (user.BirthDay > today.AddYears(-age))
                    age--;
                query = query.Where(a => a.MinAge <= age);
        }

        if (category != null && category.Count > 0 && !category.Contains("All"))
        {
            query = query.Where(a => category.Contains(a.Category));
        }

        query = sort switch
        {
            "ActivityDate" => query.OrderByDescending(a => a.ActivityDate),
            "CloseDate" => query.OrderByDescending(a => a.CloseDate),
            _ => query.OrderByDescending(a => a.Timestamp)
        };
        var activities = await query.ToListAsync();
        var model = activities.Select(a => new ActivityCardModel
        {
            Creator = a.Creator,
            Activity = a
        }).ToList();


        return PartialView("_ActivityFilter", new ViewUserModelActivity
        {
            User = user,
            ActivityCardModel = model
        });


    }
    public async Task<IActionResult> Search(string search_input)
    {
        var user = await _userManager.GetUserAsync(HttpContext.User);

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var query = _context.Activities
            .AsNoTracking()
            .Where(a => a.CloseDate >= today && a.Status != "Closed")
            .Include(a => a.Creator)
            .Include(a => a.Participants)
            .AsSplitQuery()
            .AsQueryable();
        if (user != null)
        {
            var age = today.Year - user.BirthDay.Year;
                if (user.BirthDay> today.AddYears(-age))
                    age--;
                query = query.Where(a => a.MinAge <= age);
        }

        if (!string.IsNullOrEmpty(search_input))
        {
            var words = search_input.ToLower().Trim().Split(' ', StringSplitOptions.RemoveEmptyEntries);
            query = query.Where(a =>
        words.Any(w => a.Name.ToLower().Contains(w)) ||
        words.Any(w => a.Description != null && a.Description.ToLower().Contains(w))
    );
        }

        var activities = await query.ToListAsync();

        var model = activities.Select(a => new ActivityCardModel
        {
            Creator = a.Creator,
            Activity = a
        }).ToList();

        return PartialView("_ActivityFilter", new ViewUserModelActivity
        {
            User = user,
            ActivityCardModel = model
        });
    }
}