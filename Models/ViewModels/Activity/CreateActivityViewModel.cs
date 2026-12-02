using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic; 
using System.ComponentModel.DataAnnotations;

namespace WebApp_Meow_MeetNewFriends.Models.ViewModels
{
    public class CreateActivityViewModel
    {
        [Required]
        public string Name { get; set; } = null!;

        [Required]
        public string Category { get; set; } = null!;

        [Required]
        public TimeOnly StartTime { get; set; }

        [Required]
        public TimeOnly EndTime { get; set; }

        [Required]
        public DateOnly ActivityDate { get; set; }

        [Required]
        public int MaxParticipants { get; set; }

        [Required]
        public string Place { get; set; } = null!;

        [Required]
        public DateOnly CloseDate { get; set; }

        // public required string Status { get;set;}
        
        public string? Description { get; set; }
        public int MinAge { get; set; }
        public bool optionCloseByMax { get; set; }
        public List<string>? QuestionTexts { get; set; }

        public IFormFile? CoverImage { get; set; }
    
       

    }
}