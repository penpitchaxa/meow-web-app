using Humanizer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using WebApp_Meow_MeetNewFriends.Data;
using WebApp_Meow_MeetNewFriends.Models;
public class ActivityNotificationService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;

    public ActivityNotificationService(IServiceScopeFactory scopeFactory)
    {
        _scopeFactory = scopeFactory;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            await CheckActivitiesAsync();
            await Task.Delay(TimeSpan.FromMinutes(10), stoppingToken);
        }
    }
    [Authorize]
    private async Task CheckActivitiesAsync()
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
        var utcNow = DateTime.UtcNow;
        var gmt7 = TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time");
        var now = TimeZoneInfo.ConvertTimeFromUtc(utcNow, gmt7);
        var today = DateOnly.FromDateTime(now);

        var activities = await db.Activities
            .Include(a => a.Creator)
            .Include(a => a.Participants)
            .AsSplitQuery()
            .ToListAsync();

        Console.WriteLine($"[{DateTime.UtcNow}] CheckActivitiesAsync started");
        Console.WriteLine($"Activities found: {activities.Count}");
        foreach (var activity in activities.Where(p => (p.CloseDate == today.AddDays(-1) && p.Status != "Closed") || (p.CloseDate == today.AddDays(-2) && p.Status == "Closed") || (p.ActivityDate == today && p.Participants.Any(a => a.Status == "Approved"))))
        {
            if (activity.CloseDate == today.AddDays(-1))
            {

                bool exists = await db.Notifications.AnyAsync(n =>
                    n.ActivityId == activity.Id &&
                    n.Content.Contains("sign-up is closed"));

                if (!exists)
                {
                    Console.WriteLine($"Closing: {activity.Name}");
                    await db.Notifications.AddAsync(new Notification
                    {
                        Content = $"{activity.Name} sign-up is closed, Don't forget to Approve participants!",
                        ActivityId = activity.Id,
                        Activity = activity,
                        ApplicationUserId = activity.CreatorId,
                        StatusRead = false,
                        Timestamp = DateTime.UtcNow
                    });

                    activity.Status = "Closed";
                }
            }
            else if (activity.CloseDate == today.AddDays(-2))
            {
                if (!activity.Participants.Any(a => a.Status == "Approved"))
                {
                    bool exists = await db.Notifications.AnyAsync(n =>
                     n.ActivityId == activity.Id &&
                     n.Content.Contains("cancelled"));

                    if (!exists)
                    {
                        Console.WriteLine($"Cancelling: {activity.Name}");
                        await db.Notifications.AddAsync(new Notification
                        {
                            Content = $"{activity.Name} has been cancelled due to not being approved in time.",
                            ActivityId = activity.Id,
                            Activity = activity,
                            ApplicationUserId = activity.CreatorId,
                            StatusRead = false,
                            Timestamp = DateTime.UtcNow
                        });
                    }
                }
                if (activity.Participants != null)
                {
                    foreach (var pending in activity.Participants)
                    {
                        if (pending.Status == "Pending")
                        {
                            pending.Status = "Rejected";
                            bool exists = await db.Notifications.AnyAsync(n =>
                                          n.ActivityId == activity.Id &&
                                          n.Content.Contains("Rejected") &&
                                          n.ApplicationUserId == pending.UserId);
                            if (!exists)
                            {
                                await db.Notifications.AddAsync(new Notification
                                {
                                    Content = $"Rejected",
                                    ActivityId = activity.Id,
                                    Activity = activity,
                                    ApplicationUserId = pending.UserId,
                                    StatusRead = false,
                                    Timestamp = DateTime.UtcNow
                                });
                            }

                        }

                    }
                }
            }
            else if (activity.ActivityDate == today && activity.Participants.Any(a => a.Status == "Approved"))
            {
                foreach (var participant in activity.Participants.Where(p => p.Status == "Approved"))
                {
                    bool exists = await db.Notifications.AnyAsync(n =>
                        n.ActivityId == activity.Id &&
                        n.ApplicationUserId == participant.UserId &&
                        n.Content.Contains("will be on"));

                    if (!exists)
                    {
                        Console.WriteLine($"notice will on: {activity.Name}");
                        await db.Notifications.AddAsync(new Notification
                        {
                            Content = $"{activity.Name} will be on {activity.ActivityDate.ToString("dd/MM/yyyy")}",
                            ActivityId = activity.Id,
                            Activity = activity,
                            ApplicationUserId = participant.UserId,
                            StatusRead = false,
                            Timestamp = DateTime.UtcNow
                        });
                    }
                }
            }


        }
        await db.SaveChangesAsync();
    }

}