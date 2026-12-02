public class Participant
{
    public int Id { get; set; }

    public int ActivityId { get; set; }
    public required Activity Activity { get; set; }

    public required string UserId { get; set; }
    public ApplicationUser? User { get; set; }
    public List<string>? Answers { get; set; }
    public DateTime JoinedAt { get; set; } = DateTime.UtcNow;
    public required string Status { get; set; } // Pending / Approved /rejected
}