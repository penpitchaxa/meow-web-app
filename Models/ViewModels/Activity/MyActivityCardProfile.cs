namespace WebApp_Meow_MeetNewFriends.Models;

public class MyActivityCardProfile
{
    public ApplicationUser? Creator { get; set; }
    public Activity? Activity { get; set; }
    public Participant? Participant { get; set; }
}