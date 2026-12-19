using Radio;

static partial class Lessons
{
    public static void Build()
    {
        var dusk = Track.NewBuilder().WithId("t2").WithTitle("Dusk").Build();
        Console.WriteLine($"{dusk.Id} plays {dusk.Title}");
    }
}
