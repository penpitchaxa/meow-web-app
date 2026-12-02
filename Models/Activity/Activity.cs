public class Activity
{
    public int Id { get; set; }
    public required string Name { get; set; } = null!;
    public required string CreatorId { get; set; }  = null!;
    public required ApplicationUser Creator { get; set; }  = null!;
    public required string Category { get; set; }
    public required TimeOnly TimeStart {get;set;}
    public required TimeOnly TimeEnd {get;set;}
    public DateOnly ActivityDate { get; set; }
    public required int MaxParticipants { get; set; }
    public required string Place { get; set; }
    public DateOnly CloseDate { get; set; }
    public int MinAge { get; set; }
    public List<string>? Question { get; set; }
    public string? Description { get; set; }
    public string? Status { get; set; } 
    public string? CoverImageUrl  { get; set; }
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public Boolean optionCloseByMax {get;set; }
    public ICollection<Participant>? Participants { get; set; }
    public ICollection<Comment>? Comments { get; set; }

}