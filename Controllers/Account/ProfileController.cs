using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using WebApp_Meow_MeetNewFriends.Models;
using WebApp_Meow_MeetNewFriends.Data;
using Microsoft.EntityFrameworkCore;

namespace WebApp_Meow_MeetNewFriends.Controllers;

public class ProfileController : Controller
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly ApplicationDbContext _context;

    public ProfileController(
    UserManager<ApplicationUser> userManager, ApplicationDbContext context)
    {
        _userManager = userManager;
        _context = context;
    }


    [Authorize]
    public async Task<IActionResult> Index(string? username)
    {
        var currentUser = await _userManager.GetUserAsync(User);

        if (string.IsNullOrEmpty(username))
        {
            username = currentUser?.UserName;
        }

        var user = await _userManager.FindByNameAsync(username);

        if (user == null) return NotFound();

        bool iscurrentOwner = (user.Id == currentUser?.Id);
        var query = _context.Activities
            .AsNoTracking()
            .Include(a => a.Creator)
            .Include(a => a.Participants)
            .AsSplitQuery()
            .Where(a => a.Participants.Any(p => p.UserId == user.Id)
                     || a.CreatorId == user.Id)
            .AsQueryable();
        var activities = await query
            .OrderByDescending(a => a.Status == "Open" ? 1 : 0)
            .ThenByDescending(a => a.Timestamp)
            .ToListAsync();

        var viewModel = new ViewProfileActivity
        {
            User = user,
            MyActivityCardProfile = activities.Select(a => new MyActivityCardProfile
            {
                Creator = a.Creator,
                Activity = a,
                Participant = a.Participants?.FirstOrDefault(p => p.UserId == user.Id)
            }).ToList(),
            Isowner = iscurrentOwner
        };

        return View(viewModel);
    }
    [Authorize]
    public async Task<IActionResult> LoadActivities(string type = "Myactivity", string? username = null)
    {
        var activities = await FilteredActivities(type, username);
        return PartialView("_ProfileActivityFilter", activities);
    }

    [Authorize]
    public async Task<ViewProfileActivity> FilteredActivities(string type, string? username = null)
    {
        ApplicationUser? user = username == null
            ? await _userManager.GetUserAsync(User)
            : await _userManager.FindByNameAsync(username);

        if (user == null)
            throw new ArgumentException("User not found.");

        var currentUser = await _userManager.GetUserAsync(User);
        bool isOwner = user.Id == currentUser?.Id;

        var query = _context.Activities
            .AsNoTracking()
            .AsQueryable();

        if (type == "Othersactivity")
            if (isOwner)
            {
                query = query
                .Include(a => a.Creator)
                .Include(a => a.Participants)
                    .ThenInclude(p => p.User)
                .Where(a => a.Participants.Any(p => p.UserId == user.Id))
                .OrderByDescending(a => a.Participants.Any(p => p.UserId == user.Id && p.Status == "Approved") ? 1 : 0)
                        .ThenByDescending(a => a.ActivityDate)
                .AsSplitQuery();

            }
            else
            {
                query = query
                .Include(a => a.Creator)
                .Include(a => a.Participants)
                    .ThenInclude(p => p.User)
                .AsSplitQuery()
                .Where(a => a.Participants.Any(p => p.UserId == user.Id && p.Status == "Approved"))
                .OrderByDescending(a => a.ActivityDate);
            }
        else
            query = query
                .Include(a => a.Creator)
                .Include(a => a.Participants)
                .OrderByDescending(a => a.Status == "Open" ? 1 : 0)
                    .ThenByDescending(a => a.Timestamp)
                .AsSplitQuery()
                .Where(a => a.CreatorId == user.Id);

        var activities = await query
            .ToListAsync();

        var viewModel = new ViewProfileActivity
        {
            User = user,
            MyActivityCardProfile = activities.Select(a => new MyActivityCardProfile
            {
                Creator = a.Creator,
                Activity = a,
                Participant = a.Participants?.FirstOrDefault(p => p.UserId == user.Id)
            }).ToList(),
            Isowner = isOwner
        };

        return viewModel;
    }

    [HttpGet]
    public async Task<IActionResult> EditProfile()
    {
        var user = await _userManager.GetUserAsync(User);
        if (user == null)
            return RedirectToAction("Login", "Account");

        var model = new EditProfileViewModel
        {
            Username = user.UserName,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Gender = user.Gender,
            BirthDay = user.BirthDay,
            PhoneNumber = user.PhoneNumber,
            Email = user.Email,
            SelectedInterests = user.Interests?.ToList()
        };

        return View(model);
    }

    [HttpPost]
    public async Task<IActionResult> EditProfile(EditProfileViewModel model)
    {
        if (!ModelState.IsValid)
            return View(model);

        var user = await _userManager.GetUserAsync(User);
        if (user == null)
            return RedirectToAction("Login", "Account");
        if (user.UserName != model.Username)
        {
            var existingUser = await _userManager.FindByNameAsync(model.Username);
            if (existingUser != null)
            {
                ModelState.AddModelError("Username", "Username is already taken.");
                return View(model);
            }
        }

        if (user.Email != model.Email)
        {
            var existingEmail = await _userManager.FindByEmailAsync(model.Email);
            if (existingEmail != null)
            {
                ModelState.AddModelError("Email", "Email is already in use.");
                return View(model);
            }
        }

        user.UserName = model.Username;
        user.FirstName = model.FirstName;
        user.LastName = model.LastName;
        user.Gender = model.Gender;
        user.BirthDay = model.BirthDay;
        user.PhoneNumber = model.PhoneNumber;
        user.Email = model.Email;
        user.Interests = model.SelectedInterests?.ToArray();

        var result = await _userManager.UpdateAsync(user);

        if (result.Succeeded)
            return RedirectToAction("Index", "Profile");

        foreach (var error in result.Errors)
            ModelState.AddModelError("", error.Description);

        return View(model);
    }
}