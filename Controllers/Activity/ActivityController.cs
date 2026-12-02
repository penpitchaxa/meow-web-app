namespace WebApp_Meow_MeetNewFriends.Data;

using WebApp_Meow_MeetNewFriends.Models.ViewModels;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using WebApp_Meow_MeetNewFriends.Models;

public class ActivityController : Controller
{

    private readonly ApplicationDbContext _context;
    public ActivityController(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<IActionResult> Detail(int id)
    {
        var activity = await _context.Activities
            .Include(a => a.Creator)
            .Include(a=> a.Participants)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (activity == null) return NotFound();

        var commentsQuery = _context.Comments
            .Where(c => c.ActivityId == id)
            .OrderByDescending(c => c.CreatedAt)
            .Include(c => c.User);

        var topComments = await commentsQuery
            .Take(2)
            .Select(c => new CommentViewModel
            {
                Id = c.Id,
                Content = c.Content,
                CreatedAt = c.CreatedAt,
                UserName = c.User.UserName!,
                UserId = c.UserId,
                ProfilePicture = c.User.ProfilePicture,
                ReplyCount = c.Replies.Count()
            })
            .ToListAsync();

        var totalCommentCount = await commentsQuery.CountAsync();

        ApplicationUser? currentUser = null;
        Participant? currentParticipation = null;

        if (User.Identity != null && User.Identity.IsAuthenticated)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            currentUser = await _context.Users
                .FirstOrDefaultAsync(u => u.Id == userId);

            currentParticipation = await _context.Participants
                .FirstOrDefaultAsync(p =>
                    p.ActivityId == id &&
                    p.UserId == userId);
        }

        var vm = new ActivityDetailViewModel
        {
            Activity = activity,
            CurrentUserParticipation = currentParticipation,
            TopComments = topComments,
            ExtraCommentCount = totalCommentCount - topComments.Count,
            CurrentUserName = currentUser?.UserName,
            CurrentUserId = currentUser?.Id,
            CurrentUserProfilePicture = currentUser?.ProfilePicture
        };

        return View(vm);
    }

    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Join(int activityId)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var currentUserName = User.Identity?.Name;
        
        var activity = await _context.Activities
            .Include(a => a.Creator)
            .FirstOrDefaultAsync(a => a.Id == activityId);
            
        var currentUser = await _context.Users.FindAsync(currentUserId);

        if (activity == null || currentUser == null) return NotFound();

        var alreadyJoined = await _context.Participants
            .AnyAsync(p => p.ActivityId == activityId && p.UserId == currentUserId);

        if (alreadyJoined)
        {
            TempData["ErrorMessage"] = "You have already joined this activity.";
            return RedirectToAction("Detail", new { id = activityId });
        }

        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var age = today.Year - currentUser.BirthDay.Year;
        
        if (currentUser.BirthDay > today.AddYears(-age)) 
        {
            age--;
        }

        if (age < activity.MinAge)
        {
            TempData["ErrorMessage"] = $"You must be at least {activity.MinAge} years old to join this activity.";
            return RedirectToAction("Detail", new { id = activityId });
        }

        bool hasQuestions = activity.Question != null && activity.Question.Any();
        if (hasQuestions)
        {
            return RedirectToAction("AnswerQuestion", "Activity", new { id = activityId });
        }

        await ProcessJoinActivityAsync(activity, currentUserId, currentUserName, null);

        return RedirectToAction("Detail", new { id = activityId });
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> AnswerQuestion(int id)
    {
        var activity = await _context.Activities
            .Include(a => a.Creator)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (activity == null || activity.Question == null || !activity.Question.Any()) 
            return RedirectToAction("Detail", new { id = id });

        var vm = new ActivityDetailViewModel
        {
            Activity = activity,
        };
        return View(vm);
    }

    [HttpPost]
    [Authorize]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> SubmitAnswer(int activityId, List<string> answers)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var currentUserName = User.Identity?.Name;

        var activity = await _context.Activities.FindAsync(activityId);
        if (activity == null) return NotFound();

        await ProcessJoinActivityAsync(activity, currentUserId, currentUserName, answers);

        return RedirectToAction("Detail", new { id = activityId });
    }

    private async Task ProcessJoinActivityAsync(Activity activity, string userId, string userName, List<string> answers)
    {
        string participantStatus = activity.optionCloseByMax ? "Approved" : "Pending";

        var newParticipant = new Participant
        {
            ActivityId = activity.Id,
            Activity = activity,
            UserId = userId,
            Answers = answers,
            JoinedAt = DateTime.UtcNow,
            Status = participantStatus
        };
        _context.Participants.Add(newParticipant);

        string actionText = (answers != null && answers.Any()) ? "submitted answers for" : "joined";
        var notificationCreator = new Notification
        {
            Content = $"{userName} {actionText} '{activity.Name}'",
            ActivityId = activity.Id,
            Activity = activity,
            ApplicationUserId = activity.CreatorId,
            StatusRead = false,
            Timestamp = DateTime.UtcNow
        };
        _context.Notifications.Add(notificationCreator);

        if (participantStatus == "Approved")
        {
            var notificationParticipant = new Notification
            {
                Content = "Approved",
                ActivityId = activity.Id,
                Activity = activity,
                ApplicationUserId = userId,
                StatusRead = false,
                Timestamp = DateTime.UtcNow
            };
            _context.Notifications.Add(notificationParticipant);
        }

        await _context.SaveChangesAsync();

        if (activity.optionCloseByMax)
        {
            var currentCount = await _context.Participants.CountAsync(p => p.ActivityId == activity.Id);
            
            if (currentCount >= activity.MaxParticipants && activity.Status != "Closed")
            {
                activity.Status = "Closed";

                var notificationFull = new Notification
                {
                    Content = $"'{activity.Name}' is full now",
                    ActivityId = activity.Id,
                    Activity = activity,
                    ApplicationUserId = activity.CreatorId,
                    StatusRead = false,
                    Timestamp = DateTime.UtcNow
                };
                _context.Notifications.Add(notificationFull);

                await _context.SaveChangesAsync();
            }
        }
    }

    [HttpPost]
    [Authorize]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Leave(int activityId)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var currentUserName = User.Identity?.Name;

        var activity = await _context.Activities
            .FirstOrDefaultAsync(m => m.Id == activityId);

        var participant = await _context.Participants
            .FirstOrDefaultAsync(p => p.ActivityId == activityId && p.UserId == currentUserId);

        _context.Participants.Remove(participant);

        var notification = new Notification
        {
            Content = $"{currentUserName} left '{activity.Name}'",
            ActivityId = activityId,
            Activity = activity,
            ApplicationUserId = activity.CreatorId,
            StatusRead = false,
            Timestamp = DateTime.UtcNow
        };
        _context.Notifications.Add(notification);

        await _context.SaveChangesAsync();

        return RedirectToAction("Detail", new { id = activityId });
    }

    [HttpPost]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> CloseSignUp(int ActivityId)
    {
        var activity = await _context.Activities.FindAsync(ActivityId);

        if (activity == null)
        {
            return NotFound();
        }

        activity.Status = "Closed";
        await _context.SaveChangesAsync();

        return RedirectToAction("Detail", new { id = ActivityId });
    }
}
