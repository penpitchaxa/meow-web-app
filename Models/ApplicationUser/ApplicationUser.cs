using Microsoft.AspNetCore.Identity;

public class ApplicationUser : IdentityUser
{
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public required DateOnly BirthDay { get; set; }
    public string? Gender { get; set; }
    public string? ProfilePicture { get; set; }
    public ICollection<string>? Interests { get; set; }
    public ICollection<Activity>? CreatedActivities { get; set; } // created activities
    public ICollection<Activity>? ParticipationActivities  { get; set; } // activities joined
    public ICollection<Notification>? Notifications { get; set; } 
}