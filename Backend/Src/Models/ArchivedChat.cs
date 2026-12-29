using System.ComponentModel.DataAnnotations;

// Rozmowa zaimportowana z przeglądarki - prywatne archiwum tylko do odczytu.
public class ArchivedChat
{
    public int Id { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    [Required]
    [MaxLength(200)]
    public string ImportKey { get; set; } = "";

    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = "";

    public string MessagesJson { get; set; } = "[]";
}
