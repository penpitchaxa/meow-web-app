using WebApp_Meow_MeetNewFriends.Models;

public class EventModel
{
    // ===== Identity =====
    public int Id { get; set; }

    // ===== Creator =====
    public string CreatorUsername { get; set; } = "";

    // ===== Basic Info =====
    public string Name { get; set; } = "";
    public string Category { get; set; } = "";

    public string Description { get; set; } = "";
    public string Picture { get; set; } = "";

    // ===== Date =====
    public DateTime EventDate { get; set; }
    public DateTime? ClosedDate { get; set; }

    // ===== Location =====
    public string Place { get; set; } = "";

    // ===== Participant =====
    public int MaxParticipant { get; set; }
    public int CurrentParticipant { get; set; }

    // ===== Question (for join) =====
    public List<string> Questions { get; set; } = new();

    // ===== Status =====
    public EventStatus Status { get; set; } = EventStatus.Open;

    // ===== Audit =====
    public DateTime CreatedAt { get; set; } = DateTime.Now;
}

public enum EventStatus
{
    Open,
    Pending_Approval,
    Closed
}

public enum Category
{
    Sport,
    Study,
    Travel,
    Food,
    Music,
    Art,
    Game,
    Other
}
