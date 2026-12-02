namespace WebApp_Meow_MeetNewFriends.Models;

public class NotifycardModel
{   
    public ApplicationUser? ApplicationUser { get; set; }
    public ApplicationUser? Creator { get; set; }
    public Activity? Activity { get; set;}

    public Participant? Participants { get; set; }

}