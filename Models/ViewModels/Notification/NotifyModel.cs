namespace WebApp_Meow_MeetNewFriends.Models;

public class NotifyModel
{
    public ApplicationUser? User { get; set; }
    public IEnumerable<Notification>? CardNotifications { get; set; }
}