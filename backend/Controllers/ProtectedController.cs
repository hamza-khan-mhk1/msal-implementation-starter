using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MsalApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProtectedController : ControllerBase
    {
        private readonly ILogger<ProtectedController> _logger;

        public ProtectedController(ILogger<ProtectedController> logger)
        {
            _logger = logger;
        }

        /// <summary>
        /// GET api/protected
        /// A protected endpoint that requires valid authentication
        /// </summary>
        [HttpGet]
        public IActionResult GetProtectedData()
        {
            try
            {
                var userName = User.Identity?.Name ?? "Unknown User";
                
                _logger.LogInformation("Protected endpoint accessed by user: {UserName}", userName);

                var sensitiveData = new
                {
                    Message = "This is protected data from the API",
                    Data = new[]
                    {
                        new { Id = 1, Value = "Confidential Item 1" },
                        new { Id = 2, Value = "Confidential Item 2" },
                        new { Id = 3, Value = "Confidential Item 3" }
                    },
                    AccessedBy = userName,
                    AccessTime = DateTime.UtcNow
                };

                return Ok(sensitiveData);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error accessing protected endpoint");
                return StatusCode(500, new { Message = "Internal server error", Error = ex.Message });
            }
        }

        /// <summary>
        /// GET api/protected/status
        /// Returns the authentication status
        /// </summary>
        [HttpGet("status")]
        public IActionResult GetStatus()
        {
            return Ok(new
            {
                Message = "You are authenticated!",
                IsAuthenticated = User.Identity?.IsAuthenticated ?? false,
                AuthenticationType = User.Identity?.AuthenticationType ?? "None",
                User = User.Identity?.Name ?? "Unknown"
            });
        }
    }
}
