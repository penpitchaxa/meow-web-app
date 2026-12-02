using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Hosting;
using WebApp_Meow_MeetNewFriends.Data;
using WebApp_Meow_MeetNewFriends.Models;
using WebApp_Meow_MeetNewFriends.Models.ViewModels;
using System.IO;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization; 
using Microsoft.AspNetCore.Identity;

namespace WebApp_Meow_MeetNewFriends.Controllers
{
    [Authorize] 
    public class ActivityController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _webHostEnvironment;
        private readonly S3Service _s3Service;
        private readonly UserManager<ApplicationUser> _userManager; 

        public ActivityController(
            ApplicationDbContext context, 
            IWebHostEnvironment webHostEnvironment,
            S3Service s3Service,
            UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _webHostEnvironment = webHostEnvironment;
            _s3Service = s3Service;
            _userManager = userManager;
        }

       
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateActivityViewModel model)
        {
            

            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values.SelectMany(v => v.Errors).Select(e => e.ErrorMessage);
             
                return View(model);
            }
            
            var user = await _userManager.GetUserAsync(User);
            if (user == null) return Unauthorized(); 

            var newActivity = new Activity
            {
                Name = model.Name,
                Category = model.Category,
                ActivityDate = model.ActivityDate,
                MaxParticipants = model.MaxParticipants,
                Place = model.Place,
                MinAge = model.MinAge,
                optionCloseByMax = model.optionCloseByMax,
                CloseDate = model.CloseDate,
                Description = model.Description,
                Status ="Open",
                Question = (model.QuestionTexts != null && model.QuestionTexts.Any()) 
                           ? model.QuestionTexts.Where(q => !string.IsNullOrWhiteSpace(q)).ToList() 
                           : null,
                CreatorId = user.Id, 
                Creator = user,
                TimeStart = model.StartTime,
                TimeEnd = model.EndTime
            };

            _context.Activities.Add(newActivity);
            await _context.SaveChangesAsync(); 

            return RedirectToAction("UploadPicture", new { id = newActivity.Id });
        }

        [HttpGet]
        public async Task<IActionResult> Edit(int id)
        {
            var activity = await _context.Activities.FindAsync(id);
            if (activity == null) return NotFound();

           
            var user = await _userManager.GetUserAsync(User);
            if (user == null || activity.CreatorId != user.Id)
            {
                return Redirect("/Feed"); 
            }

            var model = new EditActivityViewModel
            {
                Id = activity.Id,
                Name = activity.Name,
                Category = activity.Category,
                ActivityDate = activity.ActivityDate,
                MaxParticipants = activity.MaxParticipants,
                Place = activity.Place,
                MinAge = activity.MinAge,
                StartTime = activity.TimeStart,
                EndTime = activity.TimeEnd,
                optionCloseByMax = activity.optionCloseByMax,
                CloseDate = activity.CloseDate,
                Description = activity.Description ?? "", 
                QuestionTexts = activity.Question != null ? activity.Question.ToList() : new List<string>()
            };

            return View(model);
        }

        [HttpPost]
        public async Task<IActionResult> Edit(EditActivityViewModel model)
        {
            if (!ModelState.IsValid)
            {
                return View(model); 
            }

            var activity = await _context.Activities.FindAsync(model.Id);
            if (activity == null) return NotFound();

        
            var user = await _userManager.GetUserAsync(User);
            if (user == null || activity.CreatorId != user.Id)
            {
                 return Redirect("/Feed"); 
            }

            activity.Name = model.Name;
            activity.Category = model.Category;
            activity.ActivityDate = model.ActivityDate;
            activity.MaxParticipants = model.MaxParticipants;
            activity.Place = model.Place;
            activity.MinAge = model.MinAge;
            activity.TimeStart = model.StartTime;
            activity.TimeEnd = model.EndTime;
            activity.optionCloseByMax = model.optionCloseByMax;
            activity.CloseDate = model.CloseDate;
            activity.Description = model.Description;
            
            activity.Question = (model.QuestionTexts != null && model.QuestionTexts.Any()) 
                               ? model.QuestionTexts.Where(q => !string.IsNullOrWhiteSpace(q)).ToList() 
                               : null;

            await _context.SaveChangesAsync(); 

            return RedirectToAction("Detail","Activity", new { id = model.Id });
        }


        [HttpGet]
        public async Task<IActionResult> UploadPicture(int id)
        {
            var activity = await _context.Activities.FindAsync(id);
            if (activity == null) return NotFound();

            
            var user = await _userManager.GetUserAsync(User);
            if (user == null || activity.CreatorId != user.Id)
            {
                return Redirect("/Feed"); 
            }

            ViewBag.ActivityId = id;
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> UploadPicture(int id, IFormFile CoverImage)
        {
            var activity = await _context.Activities.FindAsync(id);
            if (activity == null) return NotFound();

          
            var user = await _userManager.GetUserAsync(User);
            if (user == null || activity.CreatorId != user.Id)
            {
                return Redirect("/Feed"); 
            }

            if (CoverImage != null)
            {
                var imageUrl = await _s3Service.UploadFileAsync(CoverImage, "activity-images");
                activity.CoverImageUrl = imageUrl;
                await _context.SaveChangesAsync();
            }
    
            return RedirectToAction("Detail","Activity", new { id = id });
        }
    }
}