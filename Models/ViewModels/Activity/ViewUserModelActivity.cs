namespace WebApp_Meow_MeetNewFriends.Models;

public class ViewUserModelActivity
{
    public ApplicationUser? User { get; set; }
    public List<ActivityCardModel>? ActivityCardModel { get; set;}

    public bool Isowner { get; set; } = false; 
}