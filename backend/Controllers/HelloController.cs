using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace MsalApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class HelloController : ControllerBase
    {
        private readonly ILogger<HelloController> _logger;

        public HelloController(ILogger<HelloController> logger)
        {
            _logger = logger;
        }

        /// <summary>
        /// GET api/hello
        /// Simple hello endpoint that validates the token
        /// </summary>
        [HttpGet]
        public IActionResult Get()
        {
            try
            {
                // Get user information from the token claims
                var userName = User.Identity?.Name ?? "Unknown User";
                var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value 
                            ?? User.FindFirst("oid")?.Value 
                            ?? "Unknown ID";
                var email = User.FindFirst(ClaimTypes.Email)?.Value 
                           ?? User.FindFirst("preferred_username")?.Value 
                           ?? "No email";

                _logger.LogInformation("Hello endpoint called by user: {UserName}", userName);

                var response = new
                {
                    Message = "Hello from .NET Core API!",
                    AuthenticatedUser = userName,
                    UserId = userId,
                    Email = email,
                    Timestamp = DateTime.UtcNow,
                    TokenValidated = true
                };

                return Ok(response);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing hello request");
                return StatusCode(500, new { Message = "Internal server error", Error = ex.Message });
            }
        }

        /// <summary>
        /// GET api/hello/claims
        /// Returns all claims from the token
        /// </summary>
        [HttpGet("claims")]
        public IActionResult GetClaims()
        {
            try
            {
                var claims = User.Claims.Select(c => new
                {
                    Type = c.Type,
                    Value = c.Value
                }).ToList();

                _logger.LogInformation("Claims endpoint called, returning {ClaimCount} claims", claims.Count);

                return Ok(new
                {
                    Message = "Token claims retrieved successfully",
                    TotalClaims = claims.Count,
                    Claims = claims
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving claims");
                return StatusCode(500, new { Message = "Internal server error", Error = ex.Message });
            }
        }
    }
}
