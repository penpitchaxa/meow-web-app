using System.Collections.Generic;
using WebApp_Meow_MeetNewFriends.Models;
namespace WebApp_Meow_MeetNewFriends.Models.ViewModels;

public class ActivityDetailViewModel
{
    public Activity Activity { get; set; } = null!;
    public Participant? CurrentUserParticipation { get; set; }
    public List<CommentViewModel> TopComments { get; set; } = new();
    public int ExtraCommentCount { get; set; }
    public string? CurrentUserName { get; set; }
    public string? CurrentUserId { get; set; }
    public string? CurrentUserProfilePicture { get; set; }
}
