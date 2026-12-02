public class Comment
{
    public int Id { get; set; }
    public required string Content { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int ActivityId { get; set; }
    public required Activity Activity { get; set; }
    public ICollection<Reply>? Replies { get; set; }
    public required string UserId { get; set; }
    public required ApplicationUser User { get; set; }
}

