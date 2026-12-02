using System.ComponentModel.DataAnnotations;
namespace WebApp_Meow_MeetNewFriends.Models;

public class EditProfileViewModel
{
    [Required]
    public string Username { get; set; }

    [Required]
    public string FirstName { get; set; }

    [Required]
    public string LastName { get; set; }

    public string? Gender { get; set; }

    [Required]
    public DateOnly BirthDay { get; set; }
    [StringLength(10, MinimumLength = 10, ErrorMessage = "Phone number must be exactly 10 digits.")]
    [RegularExpression(@"^\d{10}$", ErrorMessage = "Phone number must be exactly 10 digits.")]
    public string? PhoneNumber { get; set; }

    [Required]
    [EmailAddress]
    public string Email { get; set; }

    public List<string>? SelectedInterests { get; set; }
}