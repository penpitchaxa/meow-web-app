public class CommentViewModel
{
    public int Id { get; set; }
    public string Content { get; set; } = null!;
    public DateTime CreatedAt { get; set; }
    public string UserName { get; set; } = null!;
    public string UserId { get; set; } = null!;
    public string? ProfilePicture { get; set; }
    public int ReplyCount { get; set; }
}