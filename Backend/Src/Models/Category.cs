using System.ComponentModel.DataAnnotations;

public class Category
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = "";

    [MaxLength(500)]
    public string? Description { get; set; }

    [MaxLength(50)]
    public string? IconName { get; set; }

    public List<Listing> Listings { get; set; } = new();
}

public static class PredefinedCategories
{
    public static readonly Category[] Default = new[]
    {
        new Category { Id = 1, Name = "Zwierzęta domowe", Description = "Psy, koty, świnki morskie i inne zwierzęta domowe", IconName = "pies.png" },
        new Category { Id = 2, Name = "Telefony i smartfony", Description = "Telefony, smartfony, tablety i akcesoria elektroniczne", IconName = "telefon.png" },
        new Category { Id = 3, Name = "Torebki i plecaki", Description = "Torebki damskie, plecaki, tornistry i inne torby", IconName = "torebka.png" },
        new Category { Id = 4, Name = "Plecaki i walizki", Description = "Plecaki turystyczne, walizki, torby podróżne", IconName = "plecak.png" },
        new Category { Id = 5, Name = "Portfele i portmonetki", Description = "Portfele, portmonetki, saszetki i etui na dokumenty", IconName = "portfel.png" },
        new Category { Id = 6, Name = "Rowery i hulajnogi", Description = "Rowery, hulajnogi elektryczne, narty, deskorolki", IconName = "rower.png" },
        new Category { Id = 7, Name = "Pojazdy", Description = "Samochody, motocykle, skutery, hulajnogi", IconName = "auto.png" },
        new Category { Id = 8, Name = "Papierosy elektroniczne", Description = "Papierosy elektroniczne, waporyzatory, e-papierosy", IconName = "epapieros.png" },
        new Category { Id = 9, Name = "Rolki i łyżwy", Description = "Rolki łyżwowe, łyżwy, łyżwy figurowe", IconName = "rolki.png" },
        new Category { Id = 10, Name = "Biżuteria", Description = "Pierścionki, naszyjniki, bransoletki, kolczyki" },
        new Category { Id = 11, Name = "Okulary", Description = "Okulary przeciwsłoneczne, okulary korekcyjne, szkła" },
        new Category { Id = 12, Name = "Klucze", Description = "Klucze do domu, samochodu, biura" },
        new Category { Id = 13, Name = "Dokumenty", Description = "Dowód osobisty, paszport, prawo jazdy, legitymacja" },
        new Category { Id = 14, Name = "Elektronika", Description = "Kamery, drony, laptopy, słuchawki, karty pamięci" },
        new Category { Id = 15, Name = "Ubrania i obuwie", Description = "Kurtki, spodnie, koszulki, buty, czapki" },
        new Category { Id = 16, Name = "Akcesoria mody", Description = "Szaliki, rękawiczki, paski, kapelusz" },
        new Category { Id = 17, Name = "Książki i czasopisma", Description = "Książki, książki szkolne, czasopisma, komiksy" },
        new Category { Id = 18, Name = "Artykuły sportowe", Description = "Rakiety, buty sportowe, kaski, sprzęt treningowy" },
        new Category { Id = 19, Name = "Instrument muzyczne", Description = "Gitary, klawiszyki, perkusja, instrumenty dęte" },
        new Category { Id = 20, Name = "Inne przedmioty", Description = "Pozostałe przedmioty i rzeczy osobiste" }
    };
}