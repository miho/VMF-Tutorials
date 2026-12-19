using Radio;

static partial class Lessons
{
    public static void Reflect()
    {
        var type = ModelSnapshot.TypeCatalog.Find(typeof(Track))!;
        var builder = type.NewBuilder();
        var track = (Track)builder.With("title", "Dusk").Build();
        Console.WriteLine(track.Title);
    }
}
