using System.Globalization;
using System.Text.Json;

public static class DbSeeder
{
    private const string DemoEmail = "demo@zguba.invalid";

    private static readonly (string Slug, string Name, string? LegacyName)[] Categories =
    [
        ("zwierzeta", "Zwierzęta domowe", "Zwierzęta"),
        ("zwierze", "Inne zwierzęta", null),
        ("telefon", "Telefony i smartfony", "Telefony"),
        ("torebka", "Torebki i plecaki", null),
        ("plecak", "Plecaki i walizki", null),
        ("portfel", "Portfele i portmonetki", "Portfele i dokumenty"),
        ("rower", "Rowery i hulajnogi", null),
        ("auto", "Pojazdy", null),
        ("epapieros", "Papierosy elektroniczne", null),
        ("rolki", "Rolki i łyżwy", null),
        ("klucze", "Klucze", null),
        ("dokument", "Dokumenty", null),
        ("komputer", "Elektronika", null),
        ("biuteria", "Biżuteria", null),
        ("okulary", "Okulary", null),
        ("ubrania", "Ubrania i obuwie", null),
        ("akcesoria", "Akcesoria mody", null),
        ("ksiazki", "Książki i czasopisma", null),
        ("sport", "Artykuły sportowe", null),
        ("instrument", "Instrument muzyczny", null),
        ("inne", "Inne przedmioty", null),
    ];

    private sealed record Sample(
        int Id, string Type, string Category, string Title, string Description,
        double Latitude, double Longitude, string City, string? Voivodeship, string Date);

    public static void Seed(AppDbContext db, string sampleFile)
    {
        SeedCategories(db);

        // Stare konta przykładowe mają sztuczne skróty - nie da się na nie zalogować.
        foreach (var user in db.Users.Where(u => u.PasswordHash.StartsWith("fake-hash")))
            user.PasswordHash = "";
        db.SaveChanges();

        SeedSamples(db, sampleFile);
    }

    private static void SeedCategories(AppDbContext db)
    {
        var existing = db.Categories.ToList();
        foreach (var (slug, name, legacy) in Categories)
        {
            var category = existing.FirstOrDefault(c => c.Slug == slug)
                ?? existing.FirstOrDefault(c => c.Slug == null && (c.Name == name || c.Name == legacy));
            if (category is null)
            {
                category = new Category();
                db.Categories.Add(category);
            }
            category.Slug = slug;
            category.Name = name;
        }
        db.SaveChanges();
    }

    private static void SeedSamples(AppDbContext db, string sampleFile)
    {
        if (db.Users.Any(u => u.Email == DemoEmail) || !File.Exists(sampleFile)) return;

        var samples = JsonSerializer.Deserialize<List<Sample>>(
            File.ReadAllText(sampleFile), JsonSerializerOptions.Web) ?? [];
        var categories = db.Categories.Where(c => c.Slug != null).ToDictionary(c => c.Slug!);
        var demo = new User { Email = DemoEmail, FirstName = "Przykład" };

        foreach (var sample in samples)
        {
            demo.Listings.Add(new Listing
            {
                Category = categories.GetValueOrDefault(sample.Category) ?? categories["inne"],
                Title = sample.Title,
                Description = sample.Description,
                Type = sample.Type == "znalezione" ? ListingType.Found : ListingType.Lost,
                Latitude = sample.Latitude,
                Longitude = sample.Longitude,
                EventCity = sample.City,
                Voivodeship = sample.Voivodeship,
                EventDate = DateTime.Parse(sample.Date, CultureInfo.InvariantCulture),
                ExpiresAt = DateTime.UtcNow.AddDays(30),
                ImportKey = $"demo:{sample.Id}",
            });
        }

        db.Users.Add(demo);
        db.SaveChanges();
    }
}
