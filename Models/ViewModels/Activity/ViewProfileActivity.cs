namespace WebApp_Meow_MeetNewFriends.Models;

public class ViewProfileActivity
{
    public ApplicationUser? User { get; set; }
    public List<MyActivityCardProfile>? MyActivityCardProfile { get; set;}

    public bool Isowner { get; set; } = false; 
}