public class Reply
{
    public int Id { get; set; }

    public required string Content { get; set; }

    public int CommentId { get; set; }
    public required Comment Comment { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public required string UserId { get; set; }
    public required ApplicationUser User { get; set; }
}
