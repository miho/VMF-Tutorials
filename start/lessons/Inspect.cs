using Radio;

static partial class Lessons
{
    public static void Inspect()
    {
        var type = ModelSnapshot.TypeCatalog.Find(typeof(Track))!;
        foreach (var name in type.Properties.Select(p => p.Name).Order())
            Console.WriteLine(name);
    }
}
