using Mihosoft.Vmf.Sync;
using Eu.Mihosoft.Vmf.Tutorial21;

static partial class Lessons
{
    public static void Conflict()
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
        entry.Label = "Preface";
        var conflict = session.Flush();
        if (conflict.Ok || conflict.Writes != 0) throw new InvalidOperationException("Expected a conflict");
        Console.WriteLine($"Conflict: {heading.Title} / {entry.Label} ({conflict.Writes} writes)");

        heading.Title = "Draft";
        if (!session.Flush().Ok) throw new InvalidOperationException("Retry failed");
        Console.WriteLine("Retry: " + heading.Title);
    }
}
