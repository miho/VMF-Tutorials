using Mihosoft.Vmf.Sync;
using Eu.Mihosoft.Vmf.Tutorial21;

static partial class Lessons
{
    public static void Sync()
    {
        var heading = new Heading { Id = "h1", Title = "Draft" };
        var entry = new Entry { Id = "h1", Label = "Draft" };
        var doc = new Document { Headings = { heading } };
        var outline = new Outline { Entries = { entry } };

        var mapping = new SyncMapping<Heading, Entry>(
            doc, doc.Headings, Heading.Properties.Id, id => new Heading { Id = id },
            outline, outline.Entries, Entry.Properties.Id, id => new Entry { Id = id });
        mapping.Field("title", Heading.Properties.Title, Entry.Properties.Label);

        using var session = mapping.Open(Propagation.Both, Deletion.Reject);
        heading.Title = "Introduction";
        Console.WriteLine("Before flush: " + entry.Label);
        var result = session.Flush();
        if (!result.Ok) throw new InvalidOperationException(result.Issues[0].Code);
        Console.WriteLine("Outline: " + entry.Label);

        entry.Label = "Preface";
        var reverse = session.Flush();
        if (!reverse.Ok) throw new InvalidOperationException(reverse.Issues[0].Code);
        Console.WriteLine("Document: " + heading.Title);
    }
}
