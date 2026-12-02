public class Notification
{
    public int Id { get; set; }
    public string Content { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    public bool StatusRead { get; set; }
    public required int ActivityId { get; set; }
    public required Activity Activity { get; set; }
    public required string ApplicationUserId { get; set; }
    public ApplicationUser? ApplicationUser { get; set; }
}